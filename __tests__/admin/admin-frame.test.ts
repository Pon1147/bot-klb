/// <reference types="jest" />
import Database from 'better-sqlite3';
import { ComponentType, Guild } from 'discord.js';
import * as Builder from '../../src/features/admin/admin-console.builder.js';
import { COLORS } from '../../src/config/container.variables.js';
import { GuildSettings, ContainerSettings } from '../../src/types/settings.types.js';
import { SubscriptionOrderRecord } from '../../src/database/subscription.db.js';

/** Node JSON tối thiểu để duyệt cây component mà không cần `any`. */
interface Node {
  type?: number;
  accent_color?: number | null;
  accentColor?: unknown;
  components?: Node[];
  accessory?: Node;
}

const card: ContainerSettings = {
  accentColor: 0x5865f2,
  headerTemplate: 'Welcome {user}',
  contentLines: ['Hello'],
  mediaUrl: null,
  mediaDescription: null,
  showSeparator: false,
};

const guild = {
  id: 'guild-123',
  ownerId: 'owner-456',
  channels: { cache: new Map([['123456789012345678', { id: '123456789012345678' }]]) },
  roles: { cache: new Map([['111111111111111111', { id: '111111111111111111' }]]) },
} as unknown as Guild;

const fullSettings: GuildSettings = {
  welcome: {
    enabled: true,
    channelId: '123456789012345678',
    roleId: '111111111111111111',
    container: card,
  },
  leave: { enabled: true, channelId: '123456789012345678', container: card },
  booster: { enabled: false, channelId: null, roleId: null, container: card },
  dfCodes: {
    enabled: true,
    channelId: '123456789012345678',
    adminChannelId: null,
    roleId: null,
    scheduleTime: '08:00',
  },
  rbac: { botAdminRoleId: '111111111111111111', moderatorRoleId: null, memberRoleId: null },
  botAnnounce: { channelId: null },
  keo: {
    enabled: true,
    ticketCategoryId: null,
    dispatchChannelId: '123456789012345678',
    workerRoleId: '111111111111111111',
  },
};

const emptySettings = {
  welcome: { enabled: false, channelId: null, container: card },
  leave: { enabled: false, channelId: null, container: card },
  booster: { enabled: false, channelId: null, roleId: null, container: card },
} as GuildSettings;

const order: SubscriptionOrderRecord = {
  order_code: 123456,
  guild_id: 'guild-123',
  user_id: 'u1',
  package_type: '1_MONTH',
  duration_days: 30,
  amount: 149000,
  actual_paid_amount: null,
  payment_reference: null,
  status: 'pending',
  checkout_url: 'https://pay.example/checkout',
  qr_code: 'qr-data',
  reconcile_attempts: 0,
  next_reconcile_at: null,
  created_at: 1,
  expires_at: 1800000000000,
  paid_at: null,
};

/** Dựng MỌI màn /admin (cả vi và en, settings đầy đủ và rỗng) và trả về danh sách top-level component. */
function buildAllScreens(): { name: string; components: Node[] }[] {
  const db = new Database(':memory:');
  const screens: { name: string; components: Node[] }[] = [];
  const push = (name: string, components: unknown) =>
    screens.push({ name, components: components as Node[] });

  for (const locale of ['vi', 'en'] as const) {
    for (const [label, s] of [
      ['full', fullSettings],
      ['empty', emptySettings],
    ] as const) {
      const p = `${locale}.${label}`;
      push(`${p}.console`, Builder.buildAdminConsoleContainer(guild, s, 'u1', locale, db).toJSON());
      for (const tab of ['welcome', 'leave', 'booster'] as const) {
        push(
          `${p}.hub.${tab}`,
          Builder.buildNoticesHubView(guild, s, tab, 'u1', locale).components,
        );
        push(
          `${p}.editor.${tab}`,
          Builder.buildContainerEditorView(card, tab, 'u1', locale).components,
        );
      }
      for (const type of ['code_channel', 'welcome_channel'] as const) {
        push(
          `${p}.channel.${type}`,
          Builder.buildChannelConfigView(type, guild, s, 'u1', locale).components,
        );
      }
      push(`${p}.roles`, Builder.buildRolesConfigView(guild, s, 'u1', locale).components);
      push(`${p}.keo`, Builder.buildKeoConfigView(guild, s, 'u1', locale, db).components);
      push(`${p}.vip`, Builder.buildKeoVipRolesView(guild, s, 'u1', locale).components);
      push(`${p}.vietqr`, Builder.buildVietQrWorkflowView(guild, s, 'u1', locale).components);
    }
    push(
      `${locale}.packages`,
      Builder.buildSubscriptionPackagesView(guild, 'u1', locale).components,
    );
    push(
      `${locale}.order`,
      Builder.buildSubscriptionOrderView(order, 'u1', locale, false).components,
    );
    push(
      `${locale}.order.qr`,
      Builder.buildSubscriptionOrderView(order, 'u1', locale, true).components,
    );
  }
  db.close();
  return screens;
}

/** Duyệt toàn bộ cây, gom mọi node thoả điều kiện. */
function collect(nodes: Node[], pred: (n: Node) => boolean, out: Node[] = []): Node[] {
  for (const n of nodes) {
    if (pred(n)) out.push(n);
    if (n.components) collect(n.components, pred, out);
    if (n.accessory) collect([n.accessory], pred, out);
  }
  return out;
}

describe('Khung dùng chung của mọi màn /admin', () => {
  const screens = buildAllScreens();

  it('dựng đủ các màn (guard chống test rỗng)', () => {
    expect(screens.length).toBeGreaterThanOrEqual(50);
  });

  // Màn Editor dựng thiệp xem trước bằng buildContainer (src/utils/container.utils.ts, ngoài slice admin)
  const adminScreens = screens.filter((s) => !s.name.includes('.editor.'));

  it.each(adminScreens.map((s) => [s.name, s.components] as const))(
    '%s: mọi Container do /admin dựng có accent_color = COLORS.DF ở cấp Container',
    (_name, components) => {
      const containers = collect(components, (n) => n.type === ComponentType.Container);
      expect(containers.length).toBeGreaterThan(0);
      for (const c of containers) expect(c.accent_color).toBe(COLORS.DF);
    },
  );

  // buildContainer chỉ gắn accentColor vào Separator (khi bật kẻ ngang) và không đặt accent_color cho Container,
  // nên màu viền người dùng chọn trong Editor có thể không hiển thị. Cần sửa ở lớp dùng chung, không thuộc slice admin.
  it.todo('Editor: thiệp xem trước (buildContainer) đặt accent_color theo màu người dùng chọn');

  // Hồi quy: giờ gửi mật mã phải lấy từ dfCodes.scheduleTime, không ghi cứng "08:00"
  it.each(['vi', 'en'] as const)('%s: màn chính và màn kênh mật mã hiện đúng giờ đã đặt', (locale) => {
    const settings: GuildSettings = {
      ...fullSettings,
      dfCodes: { ...fullSettings.dfCodes!, scheduleTime: '05:30' },
    };
    const db = new Database(':memory:');
    const text = JSON.stringify([
      Builder.buildAdminConsoleContainer(guild, settings, 'u1', locale, db).toJSON(),
      Builder.buildChannelConfigView('code_channel', guild, settings, 'u1', locale).components,
    ]);
    db.close();
    expect(text).toContain('05:30');
    expect(text).not.toContain('08:00');
  });

  it.each(screens.map((s) => [s.name, s.components] as const))(
    '%s: không còn Separator mang accentColor (trường không tồn tại trên Separator)',
    (_name, components) => {
      const bad = collect(
        components,
        (n) => n.type === ComponentType.Separator && n.accentColor !== undefined,
      );
      expect(bad).toHaveLength(0);
    },
  );
});
