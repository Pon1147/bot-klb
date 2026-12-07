/**
 * Claim API handler — atomic consume + encrypt + persist.
 *
 * Security boundary: validate code → atomic consume → encrypt credential → persist binding → notify Discord.
 * Không gọi DfTools business API.
 * Never log full credential. Never return credential trong response.
 */

import Database from 'better-sqlite3';
import { Client } from 'discord.js';
import { atomicConsumeClaim, releaseClaim } from '../database/df-claim.db.js';
import {
  upsertAccountBinding,
  getActiveBinding,
  getActiveBindingByOpenid,
} from '../database/df-binding.db.js';
import { upsertAccountBindingToMongo, isMongoConnected } from '../database/mongo/index.js';
import { encryptCredential } from './df-crypto.js';
import { validateToken } from './deltaforce.api.js';
import { createLogger } from '../utils/logger.js';
import { INVALID_CLAIM_MESSAGE, INVALID_TOKEN_MESSAGE } from '../config/app.constants.js';

const logger = createLogger('ClaimHandler');

/** Request body từ extension/SW */
export interface ClaimRequestBody {
  code: string;
  openid: string;
  token: string;
  ts?: string;
  s?: string;
  u?: string;
}

/** Response về cho extension/SW */
export interface ClaimResponseBody {
  ok: boolean;
  error?: string;
}

/** Kết quả xử lý claim */
export interface ClaimResult {
  status: number;
  body: ClaimResponseBody;
}

/**
 * Validate request body.
 */
function validateBody(body: unknown): ClaimRequestBody | null {
  if (!body || typeof body !== 'object') {
    return null;
  }

  const obj = body as Record<string, unknown>;
  const code = obj.code;
  const openid = obj.openid;
  const token = obj.token;

  if (!code || !openid || !token) {
    return null;
  }

  return {
    code: String(code),
    openid: String(openid),
    token: String(token),
    ts: typeof obj.ts === 'string' ? obj.ts : undefined,
    s: typeof obj.s === 'string' ? obj.s : undefined,
    u: typeof obj.u === 'string' ? obj.u : undefined,
  };
}

/**
 * Gửi DM thông báo linked thành công.
 */
async function sendLinkedDm(client: Client, userId: string, _openid: string): Promise<void> {
  try {
    const user = await client.users.fetch(userId).catch(() => null);
    if (!user) return;

    const dm = await user.createDM().catch(() => null);
    if (!dm) return;

    await dm.send({
      content:
        `**Chúc mừng bạn đã liên kết thành công account đến Delta Force HQ!**\n\n` +
        `Bây giờ bạn có thể dùng các lệnh \`/df daily\`, \`/df stats\`, \`/df history\` mà không cần mở HQ.`,
    });
  } catch (error) {
    logger.warn(
      'Không gửi được DM cho user ' +
        userId +
        ': ' +
        (error instanceof Error ? error.message : String(error)),
    );
  }
}

/**
 * Handler chính cho POST /api/df/claim.
 *
 * Flow:
 * 1. Validate body
 * 2. Atomic consume claim code
 * 3. Encrypt credential (AES-256-GCM)
 * 4. Persistent Store First (MongoDB) -> SQLite Cache
 * 5. Send DM notification
 * 6. Return { ok: true }
 */
export async function handleClaim(
  body: unknown,
  database: Database.Database,
  client: Client,
): Promise<ClaimResult> {
  // 1. Validate body
  const parsed = validateBody(body);
  if (!parsed) {
    logger.warn('Invalid claim body — missing code/openid/token');
    return {
      status: 400,
      body: { ok: false, error: 'invalid_body' },
    };
  }

  const { code, openid, token } = parsed;
  const maskedOpenid = openid.slice(0, 4) + '***';

  logger.info('Claim received: code=' + code + ', openid=' + maskedOpenid);

  // 2. Atomic consume (lock + update trong 1 SQL)
  const claimRow = database
    .prepare('SELECT status, expires_at, discord_user_id FROM df_claim_sessions WHERE code = ?')
    .get(code) as { status: string; expires_at: string; discord_user_id: string } | undefined;

  if (!claimRow) {
    logger.warn('Claim code not found: code=' + code);
    return {
      status: 401,
      body: { ok: false, error: INVALID_CLAIM_MESSAGE },
    };
  }

  // BUG-01 Fix: Kiểm tra trước xem Garena account đã bị liên kết bởi Discord user KHÁC chưa
  // Nếu là chính chủ re-link (existingByOpenid.discord_user_id === claimRow.discord_user_id) thì cho phép.
  // Nếu bị chiếm bởi user khác, trả về 409 NGAY LẬP TỨC và KHÔNG consume mã (không đốt code của user).
  const existingByOpenid = getActiveBindingByOpenid(database, openid);
  if (existingByOpenid && existingByOpenid.discord_user_id !== claimRow.discord_user_id) {
    logger.warn(
      'Garena account already linked to another Discord user: openid=' +
        maskedOpenid +
        ' requestingDiscordId=' +
        claimRow.discord_user_id +
        ' existingDiscordId=' +
        existingByOpenid.discord_user_id,
    );
    return {
      status: 409,
      body: { ok: false, error: 'account_linked_to_other_discord' },
    };
  }

  // SEC: xác minh token với Garena TRƯỚC khi consume mã và ghi binding.
  // Chặn việc gắn openid của người khác bằng token giả (chiếm trước tài khoản).
  // Chỉ gọi khi mã còn pending để mã sai/đã dùng không biến endpoint thành proxy gọi Garena.
  if (
    claimRow.status === 'pending' &&
    !(await validateToken({ openid, token, ts: parsed.ts, s: parsed.s, u: parsed.u }, openid))
  ) {
    logger.warn('Claim token không hợp lệ với Garena: openid=' + maskedOpenid);
    return {
      status: 401,
      body: { ok: false, error: INVALID_TOKEN_MESSAGE },
    };
  }

  const discordId = atomicConsumeClaim(database, code);
  if (!discordId) {
    if (claimRow.status === 'consumed') {
      // Code đã dùng rồi → check binding + validate token
      const binding = getActiveBinding(database, claimRow.discord_user_id);
      if (binding) {
        const isValid = await validateToken(
          { openid, token, ts: parsed.ts, s: parsed.s, u: parsed.u },
          openid,
        );
        if (isValid) {
          logger.info('Claim already consumed, user already linked (token valid): code=' + code);
          return {
            status: 409,
            body: { ok: false, error: 'already_linked' },
          };
        }
        logger.info('Claim already consumed, binding exists but token expired: code=' + code);
      }
      logger.warn('Claim already consumed, no binding found: code=' + code);
    } else if (claimRow.status === 'expired') {
      logger.warn('Claim expired: code=' + code + ' expires_at=' + claimRow.expires_at);
    } else {
      logger.warn('Claim consume failed: code=' + code + ' status=' + claimRow.status);
    }
    return {
      status: 401,
      body: { ok: false, error: INVALID_CLAIM_MESSAGE },
    };
  }

  // 3. Encrypt credential (AES-256-GCM)
  const credBlob = JSON.stringify({ token, ts: parsed.ts, s: parsed.s, u: parsed.u });
  let encrypted;
  try {
    encrypted = encryptCredential(credBlob, discordId, openid);
  } catch (error) {
    logger.error('Encrypt failed: ' + (error instanceof Error ? error.message : String(error)));
    releaseClaim(database, code); // Lưu thất bại → trả mã về pending để user thử lại
    return {
      status: 500,
      body: { ok: false, error: 'server_error' },
    };
  }

  // 5. Upsert AccountBinding: Persistent Store First (MongoDB) nếu Mongo đang kết nối
  if (isMongoConnected()) {
    const mongoSuccess = await upsertAccountBindingToMongo({
      discord_user_id: discordId,
      openid,
      cred_nonce: encrypted.nonce,
      cred_ciphertext: encrypted.ciphertext,
      cred_tag: encrypted.tag,
      key_version: 'v1',
    });
    if (!mongoSuccess) {
      logger.error('Lỗi khi ghi binding lên MongoDB persistent store');
      releaseClaim(database, code);
      return {
        status: 503,
        body: { ok: false, error: 'database_unavailable' },
      };
    }
  }

  // Ghi vào SQLite runtime cache
  try {
    const sqliteOk = upsertAccountBinding(
      database,
      discordId,
      openid,
      encrypted.nonce,
      encrypted.ciphertext,
      encrypted.tag,
      'v1',
      false, // Bỏ qua sync MongoDB vì đã ghi thành công ở trên
    );
    if (!sqliteOk) {
      logger.error('Ghi SQLite runtime cache thất bại (changes === 0)');
      releaseClaim(database, code);
      return {
        status: 500,
        body: { ok: false, error: 'server_error' },
      };
    }
  } catch (error) {
    logger.error('DB write failed: ' + (error instanceof Error ? error.message : String(error)));
    releaseClaim(database, code);
    return {
      status: 500,
      body: { ok: false, error: 'server_error' },
    };
  }

  // 6. Send DM
  void sendLinkedDm(client, discordId, openid);

  // 7. Return success
  logger.info('Claim success: user=' + discordId);
  return {
    status: 200,
    body: { ok: true },
  };
}
