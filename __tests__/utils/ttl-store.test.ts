import { TTLStore, ExpiryEntry } from '../../src/utils/ttl-store.js';

describe('TTLStore lazy cleanup', () => {
  it('tự động dọn các entry hết hạn trong set() khi vượt ngưỡng 500 entries mà không cần timer', () => {
    const store = new TTLStore<string, ExpiryEntry>({
      ttlMs: 1_000,
      cleanupIntervalMs: 60_000,
      name: 'LazyTest',
    });

    const expiredAt = Date.now() - 5_000;
    for (let i = 0; i < 501; i++) {
      store.set(`expired-${i}`, { expiresAt: expiredAt });
    }

    store.set('fresh', { expiresAt: Date.now() + 60_000 });

    // Nếu lazy cleanup đã chạy khi set() vượt 500, số entry hết hạn còn sót lại phải bằng 0
    expect(store.cleanupExpired()).toBe(0);
    expect(store.get('fresh')).toBeDefined();
  });
});
