import Database from 'better-sqlite3';
import { resolveUserDfToken } from '../../src/utils/df-token.utils.js';
import { getActiveBinding } from '../../src/database/df-binding.db.js';
import { decryptCredential } from '../../src/services/df-crypto.js';
import { getDfToken } from '../../src/database/df.token.db.js';

jest.mock('../../src/database/df-binding.db.js', () => ({
  getActiveBinding: jest.fn(),
}));

jest.mock('../../src/services/df-crypto.js', () => ({
  decryptCredential: jest.fn(),
}));

jest.mock('../../src/database/df.token.db.js', () => ({
  getDfToken: jest.fn(),
}));

describe('resolveUserDfToken', () => {
  const mockDb = {} as Database.Database;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('trả về null (fail-closed) và không fallback sang getDfToken khi binding tồn tại nhưng decrypt lỗi', () => {
    (getActiveBinding as jest.Mock).mockReturnValue({
      discord_user_id: 'user-1',
      openid: 'openid-1',
      cred_nonce: 'nonce',
      cred_ciphertext: 'cipher',
      cred_tag: 'tag',
      key_version: 'v1',
    });
    (decryptCredential as jest.Mock).mockImplementation(() => {
      throw new Error('Unsupported state or unable to authenticate data');
    });
    (getDfToken as jest.Mock).mockReturnValue({
      openid: 'openid-legacy',
      token: 'legacy-plaintext-token',
    });

    const result = resolveUserDfToken(mockDb, 'user-1');

    expect(result).toBeNull();
    expect(getDfToken).not.toHaveBeenCalled();
  });

  it('fallback sang getDfToken khi chưa có active binding', () => {
    (getActiveBinding as jest.Mock).mockReturnValue(undefined);
    (getDfToken as jest.Mock).mockReturnValue({
      openid: 'openid-legacy',
      token: 'legacy-plaintext-token',
    });

    const result = resolveUserDfToken(mockDb, 'user-legacy');

    expect(result).toEqual({
      openid: 'openid-legacy',
      token: 'legacy-plaintext-token',
      ts: undefined,
      s: undefined,
      u: undefined,
    });
  });
});
