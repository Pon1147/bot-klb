/**
 * Handler link tài khoản Delta Force HQ.
 *
 * Subcommands:
 * - start: Tạo claim code, reply ephemeral trực quan gọn gàng, hỗ trợ nút tải extension on-demand
 * - status: Kiểm tra trạng thái link (mask identifier, last_ok_at)
 */

import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonInteraction,
  ButtonStyle,
  ChatInputCommandInteraction,
  MessageFlags,
} from 'discord.js';
import Database from 'better-sqlite3';
import { buildInfoContainer } from '../../utils/container.utils.js';
import { requireGuild } from '../../utils/df-guards.js';
import { generateCode } from '../../services/df-claim-store.js';
import { getActiveBinding } from '../../database/df-binding.db.js';
import { getDfToken } from '../../database/df.token.db.js';
import { resolveUserDfToken } from '../../utils/df-token.utils.js';
import { validateToken } from '../../services/deltaforce.api.js';
import { sendReply } from '../../utils/reply.utils.js';
import { maskString } from '../../utils/string.utils.js';
import { resolveUserLocale, SupportedLocale } from '../../infrastructure/i18n/locale-resolver.js';
import { TTLStore } from '../../utils/ttl-store.js';
import { SUPPORT_DISCORD_INVITE } from '../../config/branding.config.js';

/** Cooldown store: giới hạn bấm làm mới mã tối thiểu 5s/lần để chống spam Discord API */
const refreshCooldownStore = new TTLStore<string, { expiresAt: number }>({
  ttlMs: 5_000,
  cleanupIntervalMs: 60_000,
  name: 'LinkRefreshCooldown',
});

/**
 * Entry point thực thi /df link.
 * Tự động phân nhánh:
 * - Nếu đã liên kết: Hiển thị thông tin binding hiện tại + hướng dẫn gỡ bằng /df unlink.
 * - Nếu chưa liên kết: Tự động sinh claim code + hiển thị hướng dẫn 2 bước kèm 3 nút tiện ích.
 */
export async function execute(
  interaction: ChatInputCommandInteraction,
  database: Database.Database,
): Promise<void> {
  if (await requireGuild(interaction)) return;

  // Lấy credential đã giải mã (binding mới hoặc legacy). null = chưa link hoặc binding hỏng
  const token = resolveUserDfToken(database, interaction.user.id);
  if (!token) {
    return handleStart(interaction, database);
  }

  // Có bản ghi link → phải kiểm tra token còn sống thật (gọi API Garena, có thể > 3s nên defer trước)
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  if (await validateToken(token, token.openid)) {
    return handleStatus(interaction, database);
  }

  // Token hết hạn → không báo "đã liên kết" nữa, đưa user vào luồng liên kết lại
  // (claim mới sẽ ghi đè binding cũ qua upsertAccountBinding)
  return handleStart(interaction, database, true);
}

/**
 * Tạo màn hình Bước 1/2 (Gate bắt buộc): nhắc người dùng tự đăng nhập Garena
 * trước khi hiển thị nút tải tiện ích và mã liên kết.
 */
export function buildLoginGatePayload(userId: string, locale: SupportedLocale, expired = false) {
  const isEn = locale === 'en';

  // Cảnh báo hiện đầu màn hình khi token cũ đã hết hạn
  const expiredNotice = expired
    ? isEn
      ? '⚠️ **Your previous link has expired.** Please link again below.\n\n'
      : '⚠️ **Liên kết trước đó đã hết hạn.** Vui lòng liên kết lại bên dưới.\n\n'
    : '';

  const textContent = isEn
    ? [
        expiredNotice + '## 🔗 Step 1/2: Log in to Garena before downloading the extension',
        'Open the official Delta Force page below and **finish logging in to your Garena account first**.',
        '',
        '> 🔒 **Why do this first?**',
        '> Because you log in before downloading or installing the extension, DF Toolbox is not even on your browser while you type your password or verification code.',
        '',
        'Once you are logged in on Garena, click **✅ I’ve logged in** below to unlock your link code and extension download.',
      ].join('\n')
    : [
        expiredNotice + '## 🔗 Bước 1/2: Đăng nhập Garena trước khi tải tiện ích',
        'Hãy mở trang Delta Force bên dưới và **đăng nhập tài khoản Garena xong xuôi trước**.',
        '',
        '> 🔒 **Vì sao phải đăng nhập trước?**',
        '> Khi bạn đăng nhập xong rồi mới tải và cài tiện ích, tiện ích chưa hề có trên trình duyệt lúc bạn nhập mật khẩu hay mã xác nhận — nên không thể thấy thông tin đăng nhập của bạn.',
        '',
        'Đăng nhập xong trên trang Garena, bấm **✅ Tôi đã đăng nhập xong** bên dưới để nhận mã liên kết và nút tải tiện ích.',
      ].join('\n');

  const info = buildInfoContainer(textContent);

  const mainRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setStyle(ButtonStyle.Link)
      .setLabel(isEn ? '🌐 1. Open Garena & Log In' : '🌐 1. Mở Cổng Garena & Đăng Nhập')
      .setURL('https://www.playdeltaforce.com/events/hq/vi/index.html'),
    new ButtonBuilder()
      .setStyle(ButtonStyle.Success)
      .setCustomId(`df_link:logged_in:${userId}:${locale}`)
      .setLabel(isEn ? '✅ I’ve logged in' : '✅ Tôi đã đăng nhập xong'),
  );

  const subRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setStyle(ButtonStyle.Secondary)
      .setCustomId(`df_link:safety:${userId}:${locale}`)
      .setLabel(isEn ? '🛡️ Is It Safe?' : '🛡️ Có An Toàn Không?'),
    new ButtonBuilder()
      .setStyle(ButtonStyle.Link)
      .setLabel(isEn ? '💬 Support' : '💬 Hỗ Trợ')
      .setURL(SUPPORT_DISCORD_INVITE),
  );

  return [...info.toJSON(), mainRow.toJSON(), subRow.toJSON()];
}

/**
 * Tạo payload trực quan, ngắn gọn cho quy trình liên kết Delta Force.
 * Gồm 1 Container (3 bước siêu gọn) + 2 ActionRows (Thao tác chính & Trợ giúp/Bảo mật).
 */
export function buildLinkPayload(code: string, userId: string, locale: SupportedLocale) {
  const isEn = locale === 'en';

  const textContent = isEn
    ? [
        '## 🔗 Delta Force Account Linking',
        `🔑 Your code: **\`${code}\`** *(long-press code to copy • valid for 10 minutes)*`,
        '',
        '1️⃣ **Log in to Garena first:** Open the Garena page and finish logging in before installing the extension',
        '2️⃣ **Install DF Toolbox** *(installed after login so it never touches your password or OTP)*',
        '3️⃣ **Confirm link:** Go back to the Delta Force page, press **F5 (refresh)** so the DF Toolbox panel appears at the bottom-right, click **Start Authorization**, paste the code, and confirm',
        '',
        '> 🔒 *Because you log in before installing the extension, neither the bot nor the extension can see your password or OTP. Unlink anytime via `/df unlink`.*',
      ].join('\n')
    : [
        '## 🔗 Liên kết tài khoản Delta Force',
        `🔑 Mã của bạn: **\`${code}\`** *(nhấn giữ mã để sao chép • hiệu lực 10 phút)*`,
        '',
        '1️⃣ **Đăng nhập Garena trước:** Mở cổng Garena, đăng nhập xong xuôi rồi mới làm bước 2',
        '2️⃣ **Cài tiện ích DF Toolbox** *(cài sau khi đã đăng nhập để tiện ích không bao giờ chạm tới mật khẩu/OTP)*',
        '3️⃣ **Xác nhận liên kết:** Quay lại trang Delta Force, bấm **F5 (tải lại trang)** để khung DF Toolbox hiện ở góc dưới bên phải, rồi bấm **Bắt đầu Ủy quyền**, dán mã trên và xác nhận',
        '',
        '> 🔒 *Bạn tự đăng nhập trước khi cài tiện ích, nên bot và tiện ích không thể thấy mật khẩu hay OTP của bạn. Có thể hủy bất kỳ lúc nào bằng `/df unlink` (hoặc `/df hủy-liên-kết`).*',
      ].join('\n');

  const info = buildInfoContainer(textContent);

  // Row 1: Thao tác chính
  const mainRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setStyle(ButtonStyle.Link)
      .setLabel(isEn ? '🌐 1. Open Garena Page' : '🌐 1. Mở Cổng Garena')
      .setURL('https://www.playdeltaforce.com/events/hq/vi/index.html'),
    new ButtonBuilder()
      .setStyle(ButtonStyle.Secondary)
      .setCustomId(`df_help:dl:${userId}:${locale}`)
      .setLabel(isEn ? '📥 2. Download Extension' : '📥 2. Tải Tiện Ích'),
    new ButtonBuilder()
      .setStyle(ButtonStyle.Primary)
      .setCustomId(`df_link:refresh:${userId}:${locale}`)
      .setLabel(isEn ? '🔄 Get New Code' : '🔄 Lấy Mã Mới'),
  );

  // Row 2: Hỗ trợ & Giải thích an toàn
  const subRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setStyle(ButtonStyle.Secondary)
      .setCustomId(`df_link:mobile:${userId}:${locale}`)
      .setLabel(isEn ? '📱 Mobile Guide' : '📱 Hướng Dẫn Điện Thoại'),
    new ButtonBuilder()
      .setStyle(ButtonStyle.Secondary)
      .setCustomId(`df_link:safety:${userId}:${locale}`)
      .setLabel(isEn ? '🛡️ Is It Safe?' : '🛡️ Có An Toàn Không?'),
    new ButtonBuilder()
      .setStyle(ButtonStyle.Link)
      .setLabel(isEn ? '💬 Support' : '💬 Hỗ Trợ')
      .setURL(SUPPORT_DISCORD_INVITE),
  );

  return [...info.toJSON(), mainRow.toJSON(), subRow.toJSON()];
}

/** Subcommand `start` — hiện Bước 1/2 bắt buộc đăng nhập Garena trước khi cấp mã và nút tải */
async function handleStart(
  interaction: ChatInputCommandInteraction,
  _database: Database.Database,
  expired = false,
): Promise<void> {
  if (await requireGuild(interaction)) return;

  const locale = resolveUserLocale({ locale: interaction.locale });
  const components = buildLoginGatePayload(interaction.user.id, locale, expired);

  // sendReply tự chọn reply() hoặc editReply() tùy interaction đã defer hay chưa
  await sendReply(interaction, { components } as any);
}

/**
 * Xử lý các button interactions của hệ thống link tài khoản (`df_link:*`).
 */
export async function handleLinkButton(
  interaction: ButtonInteraction,
  database: Database.Database,
): Promise<{ handled: boolean }> {
  const customId = interaction.customId;
  if (!customId.startsWith('df_link:')) {
    return { handled: false };
  }

  const parts = customId.split(':');
  const action = parts[1];
  const callerUserId = parts[2];
  const locale = (parts[3] as SupportedLocale) || resolveUserLocale({ locale: interaction.locale });
  const isEn = locale === 'en';

  // User Isolation Guard: Chỉ người gọi lệnh mới thao tác được
  if (callerUserId && interaction.user.id !== callerUserId) {
    await interaction.reply({
      content: isEn
        ? 'You cannot interact with another user’s linking session.'
        : 'Bạn không thể thao tác trên bảng liên kết của người khác.',
      flags: MessageFlags.Ephemeral,
    });
    return { handled: true };
  }

  // 0. Nút xác nhận đã đăng nhập Garena -> mở khóa Bước 2 (cấp mã liên kết + nút tải tiện ích)
  if (action === 'logged_in') {
    const newCode = generateCode(database, interaction.user.id);
    const components = buildLinkPayload(newCode, interaction.user.id, locale);
    await interaction.update({
      components,
    } as any);
    return { handled: true };
  }

  // 1. Nút lấy mã mới: kiểm tra cooldown 5s và cập nhật ngay trên message hiện tại
  if (action === 'refresh') {
    const cooldown = refreshCooldownStore.get(interaction.user.id);
    if (cooldown) {
      const remainingSec = Math.max(1, Math.ceil((cooldown.expiresAt - Date.now()) / 1000));
      await interaction.reply({
        content: isEn
          ? `⏳ Please wait ${remainingSec}s before generating a new code.`
          : `⏳ Vui lòng đợi ${remainingSec} giây trước khi lấy mã mới.`,
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    refreshCooldownStore.set(interaction.user.id, {
      expiresAt: Date.now() + 5_000,
    });

    const newCode = generateCode(database, interaction.user.id);
    const components = buildLinkPayload(newCode, interaction.user.id, locale);
    await interaction.update({
      components,
    } as any);
    return { handled: true };
  }

  // 2. Nút hướng dẫn điện thoại: giải thích ngắn gọn cách cài trên Orion / Kiwi
  if (action === 'mobile') {
    const mobileText = isEn
      ? [
          '### 📱 Mobile Setup Guide (Orion / Kiwi Browser)',
          '• **iPhone / iPad:** Use **Orion Browser** (supports Chrome extensions via App Store).',
          '• **Android:** Use **Kiwi Browser** (supports Chrome extensions via Google Play).',
          '',
          '1️⃣ Tap **"2. Download Extension"** on the menu to get `DF-Extension.zip`.',
          '2️⃣ Open Extension Manager (`chrome://extensions` or browser menu) ➔ Enable **Developer mode** ➔ Load the zip file.',
          '3️⃣ Open Garena event page in that browser, log in and link normally.',
        ].join('\n')
      : [
          '### 📱 Hướng Dẫn Cài Đặt Trên Điện Thoại (Orion / Kiwi Browser)',
          '• **iPhone / iPad:** Dùng trình duyệt **Orion Browser** (hỗ trợ tiện ích Chrome trên App Store).',
          '• **Android:** Dùng trình duyệt **Kiwi Browser** (hỗ trợ tiện ích Chrome trên Google Play).',
          '',
          '1️⃣ Bấm nút **"2. Tải Tiện Ích"** ở menu để tải tệp `DF-Extension.zip`.',
          '2️⃣ Mở trang quản lý Tiện ích (`chrome://extensions` hoặc menu trình duyệt) ➔ Bật **Developer mode** ➔ Nạp tệp zip.',
          '3️⃣ Vào cổng sự kiện Garena bằng trình duyệt đó, đăng nhập và liên kết như bình thường.',
        ].join('\n');

    await interaction.reply({
      content: mobileText,
      flags: MessageFlags.Ephemeral,
    });
    return { handled: true };
  }

  // 3. Nút giải thích bảo mật: trung thực, dễ hiểu, không thuật ngữ đe dọa
  if (action === 'safety') {
    const safetyText = isEn
      ? [
          '### 🛡️ Is DF Toolbox Safe?',
          '• **Log in before installing:** When you log in to Garena first, the extension is not even installed or running while you type your password or OTP.',
          '• **Limited scope:** It only runs on Delta Force event pages (`playdeltaforce.com`) and giftcode pages (`redeem.df.garena.sg`), with no access to Discord or other sites.',
          '• **You stay in control:** Your session is encrypted when stored and you can unlink anytime via `/df unlink`.',
        ].join('\n')
      : [
          '### 🛡️ DF Toolbox Có An Toàn Không?',
          '• **Đăng nhập trước khi cài:** Khi bạn đăng nhập Garena xong rồi mới cài tiện ích, tiện ích chưa hề chạy lúc bạn nhập mật khẩu hay OTP.',
          '• **Chỉ chạy đúng trang game:** Tiện ích chỉ hoạt động trên trang sự kiện Delta Force (`playdeltaforce.com`) và trang đổi quà (`redeem.df.garena.sg`), không đụng tới Discord hay trang web nào khác.',
          '• **Chủ động hủy bất kỳ lúc nào:** Phiên đăng nhập được mã hóa khi lưu và bạn có thể ngắt liên kết ngay bằng `/df unlink`.',
        ].join('\n');

    await interaction.reply({
      content: safetyText,
      flags: MessageFlags.Ephemeral,
    });
    return { handled: true };
  }

  return { handled: false };
}

/** Subcommand `status` — kiểm tra trạng thái liên kết */
async function handleStatus(
  interaction: ChatInputCommandInteraction,
  database: Database.Database,
): Promise<void> {
  if (await requireGuild(interaction)) return;

  // Kiểm tra binding mới (encrypted)
  const binding = getActiveBinding(database, interaction.user.id);
  if (binding) {
    const masked = maskString(binding.openid);
    const lastOk = binding.last_ok_at
      ? `Lần hoạt động gần nhất: ${binding.last_ok_at}`
      : 'Chưa có lượt tra cứu nào';
    const statusLabel = binding.status === 'active' ? 'Đang hoạt động' : binding.status;
    const info = buildInfoContainer(
      `**Đã liên kết tài khoản Delta Force!**\n\n` +
        `OpenID: ${masked}\n` +
        `Trạng thái: ${statusLabel}\n` +
        lastOk,
    );
    await sendReply(interaction, { components: info.toJSON() });
    return;
  }

  // Fallback: kiểm tra legacy df_tokens
  const legacyToken = getDfToken(database, interaction.user.id);
  if (legacyToken) {
    const masked = maskString(legacyToken.openid);
    const info = buildInfoContainer(
      `**Đã liên kết (phiên bản cũ)**\n\n` +
        `OpenID: ${masked}\n` +
        `Liên kết lúc: ${legacyToken.linked_at}\n\n` +
        `> ⚠️ Bạn nên chạy \`/df unlink\` rồi dùng \`/df link\` để cập nhật lên hệ thống mới.`,
    );
    await sendReply(interaction, { components: info.toJSON() });
    return;
  }

  // Chưa link
  const info = buildInfoContainer('Bạn chưa liên kết tài khoản Delta Force.');
  await sendReply(interaction, { components: info.toJSON() });
}
