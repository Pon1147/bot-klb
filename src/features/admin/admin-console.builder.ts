import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelSelectMenuBuilder,
  ComponentType,
  Guild,
  MessageFlags,
  ModalBuilder,
  RoleSelectMenuBuilder,
  TextInputBuilder,
  TextInputStyle,
} from 'discord.js';
import { ContainerSettings, GuildSettings } from '../../types/settings.types.js';
import { BuildContainerResult, makeResult } from '../../utils/container.utils.js';
import { SupportedLocale } from '../../infrastructure/i18n/locale-resolver.js';
import { t } from '../../infrastructure/i18n/i18n.service.js';
import {
  AdminView,
  adminButton,
  adminChannelSelect,
  adminContainer,
  adminInfoContainer,
  adminRoleSelect,
  adminView,
} from './admin-console.frame.js';
import { buildLivePreviewContainer } from '../container/container-builders.js';
import { MAX_CONTAINER_TEXT_LENGTH, MEDIA_URL_PLACEHOLDER } from '../../config/app.constants.js';
import { BOT_VERSION } from '../../config/version.js';
import { SUPPORT_DISCORD_INVITE } from '../../config/branding.config.js';
import { checkSubscriptionEntitlement } from '../subscription/subscription.service.js';
import type Database from 'better-sqlite3';
import type { APIComponentInContainer, APISectionComponent } from 'discord-api-types/v10';

export type NoticeType = 'welcome' | 'leave' | 'booster';

// ── Helper kiểm tra ID hợp lệ và tồn tại trong cache máy chủ (tránh @vai-trò-chưa-rõ) ──
export function resolveRoleTag(
  guild: Guild,
  roleId?: string | null,
  locale: SupportedLocale = 'vi',
): string {
  if (!roleId || !/^\d{17,20}$/.test(roleId)) return t('admin.not_assigned', undefined, locale);
  if (guild.roles?.cache && guild.roles.cache.size > 0 && !guild.roles.cache.has(roleId)) {
    return t('admin.not_assigned', undefined, locale);
  }
  return `<@&${roleId}>`;
}

export function resolveChannelTag(guild: Guild, channelId?: string | null): string | null {
  if (!channelId || !/^\d{17,20}$/.test(channelId)) return null;
  if (
    guild.channels?.cache &&
    guild.channels.cache.size > 0 &&
    !guild.channels.cache.has(channelId)
  ) {
    return null;
  }
  return `<#${channelId}>`;
}

/**
 * Xây dựng Container V2 cho Bảng Điều Khiển Server (Admin Console).
 * Áp dụng thiết kế Section 2 cột (Text bên trái, Button Accessory bên phải).
 */
export function buildAdminConsoleContainer(
  guild: Guild,
  settings: GuildSettings,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
  db?: Database.Database,
): BuildContainerResult {
  const isEn = locale === 'en';

  // Trạng thái tóm tắt của 3 loại thông báo tự động
  const welcomeChan = resolveChannelTag(guild, settings.welcome?.channelId);
  const welcomeText = welcomeChan
    ? `${welcomeChan} (${settings.welcome?.enabled ? t('admin.enabled', undefined, locale) : t('admin.disabled', undefined, locale)})`
    : t('admin.not_configured', undefined, locale);

  const leaveChan = resolveChannelTag(guild, settings.leave?.channelId);
  const leaveText = leaveChan
    ? `${leaveChan} (${settings.leave?.enabled ? t('admin.enabled', undefined, locale) : t('admin.disabled', undefined, locale)})`
    : t('admin.not_configured', undefined, locale);

  const boosterChan = resolveChannelTag(guild, settings.booster?.channelId);
  const boosterText = boosterChan
    ? `${boosterChan} (${settings.booster?.enabled ? t('admin.enabled', undefined, locale) : t('admin.disabled', undefined, locale)})`
    : t('admin.not_configured', undefined, locale);

  const adminRole = resolveRoleTag(guild, settings.rbac?.botAdminRoleId, locale);
  const modRole = resolveRoleTag(guild, settings.rbac?.moderatorRoleId, locale);

  const codeChanTag = resolveChannelTag(guild, settings.dfCodes?.channelId);
  const codeStatus = codeChanTag
    ? `${codeChanTag} (${settings.dfCodes?.scheduleTime ?? '01:00'} UTC+7)` // giờ thật do scheduler dùng, mặc định 01:00
    : t('admin.not_configured', undefined, locale);

  const vietqrOk = !!(settings.vietqr?.bankId && settings.vietqr?.accountNo);
  const vietqrInfo = vietqrOk
    ? `${settings.vietqr?.bankId} • ${settings.vietqr?.accountNo}`
    : t('admin.vietqr_not_configured', undefined, locale);

  const keoConfig = settings.keo;
  const notSet = t('admin.keo_not_configured', undefined, locale);
  const keoConfigured = !!(keoConfig?.dispatchChannelId && keoConfig?.workerRoleId);
  const keoLines = keoConfigured
    ? [
        `- ${t('admin.dispatch_channel', undefined, locale)}: ${resolveChannelTag(guild, keoConfig?.dispatchChannelId) ?? notSet}`,
        `- ${t('admin.worker_role', undefined, locale)}: ${resolveRoleTag(guild, keoConfig?.workerRoleId, locale)}`,
      ]
    : [`- ${notSet}`];

  // Bản quyền Kéo Lão Bản: hết hạn thì cả module bị khóa nên phải hiện ngay trên màn chính.
  // Chuỗi tự ghép theo locale (statusText của service chỉ có tiếng Việt).
  let keoEntitled = true;
  if (db) {
    const entitlement = checkSubscriptionEntitlement(db, guild.id);
    keoEntitled = entitlement.isEntitled;
    const licenseText = !entitlement.isEntitled
      ? t('admin.expired_not_activated', undefined, locale)
      : entitlement.expiresAt
        ? isEn
          ? `🟢 Active (expires <t:${Math.floor(entitlement.expiresAt / 1000)}:R>)`
          : `🟢 Còn hạn (hết hạn <t:${Math.floor(entitlement.expiresAt / 1000)}:R>)`
        : t('admin.unlimited', undefined, locale);
    keoLines.push(`- ${t('admin.license', undefined, locale)}: ${licenseText}`);
  }

  // Section chuẩn: tiêu đề + huy hiệu ✅/⚠️, danh sách gạch đầu dòng, nút bên phải.
  // Chưa cài → nút "Thiết Lập" nổi bật (Primary); đã cài → "Chỉnh Sửa" (Secondary).
  const configSection = (
    key: string,
    title: string,
    lines: string[],
    ok: boolean,
  ): APISectionComponent => ({
    type: ComponentType.Section,
    components: [
      {
        type: ComponentType.TextDisplay,
        content: `**${title}** ${ok ? '✅' : '⚠️'}\n${lines.join('\n')}`,
      },
    ],
    accessory: {
      type: ComponentType.Button,
      custom_id: `admin_console:${key}:${callerUserId}`,
      label: ok ? t('admin.edit', undefined, locale) : t('admin.set_up', undefined, locale),
      style: ok ? ButtonStyle.Secondary : ButtonStyle.Primary,
    },
  });

  const containerInner: APIComponentInContainer[] = [
    // 1. Header Section với nút Làm Mới góc trên bên phải
    {
      type: ComponentType.Section,
      components: [
        {
          type: ComponentType.TextDisplay,
          content: t('admin.server_control_center', undefined, locale),
        },
      ],
      accessory: {
        type: ComponentType.Button,
        custom_id: `admin_console:refresh:${callerUserId}`,
        label: t('admin.refresh', undefined, locale),
        style: ButtonStyle.Secondary,
      },
    },

    // 2. Đường ngăn cách
    { type: ComponentType.Separator },

    // 3. Chủ server, phiên bản và mốc cập nhật (timestamp Discord tự đổi theo múi giờ người xem)
    {
      type: ComponentType.TextDisplay,
      content:
        (isEn
          ? `**Server Owner**: <@${guild.ownerId}> • **Version**: \`v${BOT_VERSION}\``
          : `**Chủ Server**: <@${guild.ownerId}> • **Phiên Bản**: \`v${BOT_VERSION}\``) +
        `\n-# ${t('admin.updated_at', undefined, locale)} <t:${Math.floor(Date.now() / 1000)}:t>`,
    },

    // 4. Đường ngăn cách phân vùng tính năng
    { type: ComponentType.Separator },

    // 5. Các phân vùng cấu hình
    configSection(
      'roles',
      t('admin.staff_permissions', undefined, locale),
      [`- Admin: ${adminRole}`, `- Mod: ${modRole}`],
      !adminRole.startsWith('*'),
    ),
    configSection(
      'code_channel',
      t('admin.daily_vault_codes', undefined, locale),
      [`- ${t('admin.channel', undefined, locale)}: ${codeStatus}`],
      !!codeChanTag,
    ),
    configSection(
      'notices_hub',
      t('admin.automated_notices', undefined, locale),
      [
        `- ${t('admin.welcome', undefined, locale)}: ${welcomeText}`,
        `- ${t('admin.leave', undefined, locale)}: ${leaveText}`,
        `- Booster: ${boosterText}`,
      ],
      !!(welcomeChan || leaveChan || boosterChan),
    ),
    configSection(
      'vietqr',
      t('admin.vietqr_transfer', undefined, locale),
      [`- ${vietqrInfo}`],
      vietqrOk,
    ),
    configSection(
      'keo',
      t('admin.carry_service_l_o_b', undefined, locale),
      keoLines,
      keoConfigured && keoEntitled,
    ),
  ];

  return makeResult([adminContainer(containerInner)], MessageFlags.IsComponentsV2, []);
}

/**
 * Xây dựng ActionRow footer chứa các nút tiện ích dưới cùng của Console.
 */
export function buildAdminConsoleFooterRow(
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): ActionRowBuilder<ButtonBuilder> {
  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:help:${callerUserId}`,
      t('admin.user_guide', undefined, locale),
      ButtonStyle.Secondary,
    ),
    new ButtonBuilder()
      .setLabel(t('admin.support_server', undefined, locale))
      .setStyle(ButtonStyle.Link)
      .setURL(SUPPORT_DISCORD_INVITE),
  );
}

/**
 * Helper lấy tên đại diện của Tab thông báo.
 */
function getNoticeTabLabel(type: NoticeType, locale: SupportedLocale): string {
  switch (type) {
    case 'welcome':
      return t('admin.welcome_2', undefined, locale);
    case 'leave':
      return t('admin.leave_2', undefined, locale);
    case 'booster':
      return t('admin.server_booster', undefined, locale);
  }
}

/**
 * Xây dựng giao diện Trung Tâm Quản Lý Thông Báo Tự Động (Notices Hub View).
 * Chuyển đổi màn hình in-place trên cùng message với 3 Tab: Welcome, Leave, Booster.
 */
export function buildNoticesHubView(
  guild: Guild,
  settings: GuildSettings,
  currentTab: NoticeType = 'welcome',
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): AdminView {
  const isEn = locale === 'en';
  const tabData = settings[currentTab];
  const channelTag = resolveChannelTag(guild, tabData?.channelId);
  const isEnabled = Boolean(tabData?.enabled);
  const tabLabel = getNoticeTabLabel(currentTab, locale);

  // Auto-role chỉ áp dụng cho Welcome và Booster
  const roleId = tabData && 'roleId' in tabData ? tabData.roleId : null;
  const roleTag = currentTab !== 'leave' ? resolveRoleTag(guild, roleId, locale) : null;

  const currentStatusDesc = isEn
    ? `**Tab**: ${tabLabel} • **Status**: ${isEnabled ? '🟢 Enabled' : '🔴 Disabled'}\n\n` +
      `• **Channel**: ${channelTag ?? '*Not configured*'}\n` +
      (roleTag ? `• **Auto-Role**: ${roleTag}\n` : '') +
      `• **Template**: Components V2 (Preview & Edit below)`
    : `**Mục**: ${tabLabel} • **Trạng thái**: ${isEnabled ? '🟢 Đang Bật' : '🔴 Đang Tắt'}\n\n` +
      `• **Kênh gửi**: ${channelTag ?? '*Chưa đặt kênh*'}\n` +
      (roleTag ? `• **Vai trò gán tự động**: ${roleTag}\n` : '') +
      `• **Giao diện thiệp**: Components V2 (Xem trước & tùy chỉnh bên dưới)`;

  const containerJson = adminInfoContainer(
    t('admin.automated_notices_hub', undefined, locale),
    currentStatusDesc,
  );

  // Row 1: 3 Tab chuyển đổi nhanh
  const tabsRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:tab_welcome:${callerUserId}`,
      t('admin.welcome_2', undefined, locale),
      currentTab === 'welcome' ? ButtonStyle.Primary : ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:tab_leave:${callerUserId}`,
      t('admin.leave_2', undefined, locale),
      currentTab === 'leave' ? ButtonStyle.Primary : ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:tab_booster:${callerUserId}`,
      t('admin.booster', undefined, locale),
      currentTab === 'booster' ? ButtonStyle.Primary : ButtonStyle.Secondary,
    ),
  );

  // Row 2: Chọn kênh gửi
  const channelSelectRow = new ActionRowBuilder<ChannelSelectMenuBuilder>().addComponents(
    adminChannelSelect(
      `admin_console_select:notice_chan_${currentTab}:${callerUserId}`,
      t('admin.select_channel_for', { tabLabel }, locale),
    ),
  );

  // Row 3: Chọn vai trò tự động (chỉ cho welcome và booster)
  const roleSelectRow =
    currentTab !== 'leave'
      ? new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
          adminRoleSelect(
            `admin_console_select:notice_role_${currentTab}:${callerUserId}`,
            t('admin.select_auto_role_for', { tabLabel }, locale),
          ),
        )
      : null;

  // Row 4: Các nút thao tác (Toggle, Sửa thiệp, Gửi thử, Quay lại, Gỡ kênh)
  const actionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:toggle_notice_${currentTab}:${callerUserId}`,
      isEnabled ? t('admin.enabled', undefined, locale) : t('admin.disabled', undefined, locale),
      isEnabled ? ButtonStyle.Success : ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:edit_container_${currentTab}:${callerUserId}`,
      t('admin.edit_card', undefined, locale),
      ButtonStyle.Primary,
    ),
    adminButton(
      `admin_console:test_notice_${currentTab}:${callerUserId}`,
      t('admin.test_send', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:back:${callerUserId}`,
      t('admin.back', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:reset_notice_chan_${currentTab}:${callerUserId}`,
      t('admin.unset_chan', undefined, locale),
      ButtonStyle.Danger,
      !tabData?.channelId,
    ),
  );

  return adminView(
    containerJson,
    tabsRow.toJSON(),
    channelSelectRow.toJSON(),
    ...(roleSelectRow ? [roleSelectRow.toJSON()] : []),
    actionRow.toJSON(),
  );
}

/**
 * Xây dựng màn hình Live Preview Editor in-place của Container V2.
 */
export function buildContainerEditorView(
  draft: ContainerSettings,
  currentTab: NoticeType,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): AdminView {
  const preview = buildLivePreviewContainer(draft);

  const hexColor = '#' + draft.accentColor.toString(16).padStart(6, '0').toUpperCase();
  const linesLabel = draft.contentLines.length > 0 ? `${draft.contentLines.length} dòng` : '0 dòng';

  // Hàng công cụ chỉnh sửa thuộc tính
  const propsRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:editor_lines:${currentTab}:${callerUserId}`,
      `📝 ${linesLabel}`,
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:editor_header:${currentTab}:${callerUserId}`,
      t('admin.header', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:editor_color:${currentTab}:${callerUserId}`,
      `🎨 ${hexColor}`,
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:editor_media:${currentTab}:${callerUserId}`,
      draft.mediaUrl
        ? t('admin.media_attached', undefined, locale)
        : t('admin.media_empty', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:editor_sep:${currentTab}:${callerUserId}`,
      draft.showSeparator
        ? t('admin.hide_sep', undefined, locale)
        : t('admin.show_sep', undefined, locale),
      ButtonStyle.Secondary,
    ),
  );

  // Hàng hành động (Lưu, Mặc định, Hủy)
  const actionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:editor_save:${currentTab}:${callerUserId}`,
      t('admin.save_card', undefined, locale),
      ButtonStyle.Success,
    ),
    adminButton(
      `admin_console:editor_reset:${currentTab}:${callerUserId}`,
      t('admin.reset_default', undefined, locale),
      ButtonStyle.Danger,
    ),
    adminButton(
      `admin_console:editor_cancel:${currentTab}:${callerUserId}`,
      t('admin.cancel', undefined, locale),
      ButtonStyle.Secondary,
    ),
  );

  return {
    components: [...preview.toJSON(), propsRow.toJSON(), actionRow.toJSON()],
    flags: preview.flags,
    files: preview.files,
  };
}

/**
 * Modal chỉnh sửa Text Lines của Container V2.
 */
export function buildAdminEditorLinesModal(
  currentTab: NoticeType,
  callerUserId: string,
  contentLines: string[],
  locale: SupportedLocale = 'vi',
): ModalBuilder {
  const preview = contentLines.join('\n');

  const textarea = new TextInputBuilder()
    .setCustomId('lines_content')
    .setLabel(t('admin.text_lines_one_entry_per', undefined, locale))
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('Dòng 1\nDòng 2\nDòng 3')
    .setMaxLength(MAX_CONTAINER_TEXT_LENGTH)
    .setValue(preview)
    .setRequired(false);

  return new ModalBuilder()
    .setCustomId(`admin_console_modal:editor_lines:${currentTab}:${callerUserId}`)
    .setTitle(t('admin.edit_message_lines', { currentTab }, locale))
    .addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(textarea));
}

/**
 * Modal chỉnh sửa Header template của Container V2.
 */
export function buildAdminEditorHeaderModal(
  currentTab: NoticeType,
  callerUserId: string,
  currentHeader: string | null,
  locale: SupportedLocale = 'vi',
): ModalBuilder {
  const headerInput = new TextInputBuilder()
    .setCustomId('header_value')
    .setLabel(t('admin.header_template', undefined, locale))
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('Chào mừng {user} đến với {guild}!')
    .setMaxLength(MAX_CONTAINER_TEXT_LENGTH)
    .setValue(currentHeader || '')
    .setRequired(false);

  return new ModalBuilder()
    .setCustomId(`admin_console_modal:editor_header:${currentTab}:${callerUserId}`)
    .setTitle(t('admin.edit_header', { currentTab }, locale))
    .addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(headerInput));
}

/**
 * Modal chỉnh sửa Accent Color của Container V2.
 */
export function buildAdminEditorColorModal(
  currentTab: NoticeType,
  callerUserId: string,
  currentColor: number,
  locale: SupportedLocale = 'vi',
): ModalBuilder {
  const currentHex = '#' + currentColor.toString(16).padStart(6, '0');

  const colorInput = new TextInputBuilder()
    .setCustomId('color_value')
    .setLabel(t('admin.accent_hex_color_e_g', undefined, locale))
    .setStyle(TextInputStyle.Short)
    .setPlaceholder(currentHex)
    .setValue(currentHex)
    .setRequired(true);

  return new ModalBuilder()
    .setCustomId(`admin_console_modal:editor_color:${currentTab}:${callerUserId}`)
    .setTitle(t('admin.edit_accent_color', { currentTab }, locale))
    .addComponents(new ActionRowBuilder<TextInputBuilder>().addComponents(colorInput));
}

/**
 * Modal chỉnh sửa Media/GIF URL của Container V2.
 */
export function buildAdminEditorMediaModal(
  currentTab: NoticeType,
  callerUserId: string,
  currentUrl: string | null,
  currentDesc: string | null,
  locale: SupportedLocale = 'vi',
): ModalBuilder {
  const urlInput = new TextInputBuilder()
    .setCustomId('media_url')
    .setLabel(t('admin.image_gif_url', undefined, locale))
    .setStyle(TextInputStyle.Short)
    .setPlaceholder(MEDIA_URL_PLACEHOLDER)
    .setValue(currentUrl || '')
    .setRequired(false);

  const descInput = new TextInputBuilder()
    .setCustomId('media_description')
    .setLabel(t('admin.media_alt_description', undefined, locale))
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Hình ảnh minh họa')
    .setValue(currentDesc || '')
    .setRequired(false);

  return new ModalBuilder()
    .setCustomId(`admin_console_modal:editor_media:${currentTab}:${callerUserId}`)
    .setTitle(t('admin.edit_media_gif', { currentTab }, locale))
    .addComponents(
      new ActionRowBuilder<TextInputBuilder>().addComponents(urlInput),
      new ActionRowBuilder<TextInputBuilder>().addComponents(descInput),
    );
}

/**
 * Xây dựng màn hình cài đặt kênh văn bản (In-Place Transition trên cùng Message).
 */
export function buildChannelConfigView(
  type: 'code_channel' | 'welcome_channel',
  guild: Guild,
  settings: GuildSettings,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): AdminView {
  const isEn = locale === 'en';
  const isCode = type === 'code_channel';

  const currentChannelId = isCode ? settings.dfCodes?.channelId : settings.welcome?.channelId;
  const channelTag = resolveChannelTag(guild, currentChannelId);
  const currentStatus = channelTag ?? t('admin.not_configured', undefined, locale);

  const title = isCode
    ? t('admin.daily_safe_vault_codes_channel', undefined, locale)
    : t('admin.member_welcome_notice_channel', undefined, locale);

  const desc = isCode
    ? t(
        'admin.channel_auto_posts_daily_safe',
        { currentStatus, time: settings.dfCodes?.scheduleTime ?? '01:00' },
        locale,
      )
    : t('admin.channel_sends_a_welcome_card', { currentStatus }, locale);

  const containerJson = adminInfoContainer(title, desc);

  const selectRow = new ActionRowBuilder<ChannelSelectMenuBuilder>().addComponents(
    adminChannelSelect(
      `admin_console_select:${type}:${callerUserId}`,
      isEn
        ? `Select a text channel for ${isCode ? 'vault codes' : 'welcome notices'}...`
        : `Chọn kênh văn bản cho ${isCode ? 'mật mã két sắt' : 'thông báo chào mừng'}...`,
    ),
  );

  const buttonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:back:${callerUserId}`,
      t('admin.back_to_console', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:reset_${type}:${callerUserId}`,
      t('admin.unset_channel', undefined, locale),
      ButtonStyle.Danger,
      !currentChannelId,
    ),
  );

  return adminView(containerJson, selectRow.toJSON(), buttonRow.toJSON());
}

/**
 * Xây dựng màn hình gán quyền RBAC (In-Place Transition trên cùng Message).
 */
export function buildRolesConfigView(
  guild: Guild,
  settings: GuildSettings,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): AdminView {
  const adminRoleTag = resolveRoleTag(guild, settings.rbac?.botAdminRoleId, locale);
  const modRoleTag = resolveRoleTag(guild, settings.rbac?.moderatorRoleId, locale);

  const title = t('admin.bot_management_permissions_rbac', undefined, locale);
  const desc = t('admin.bot_admin_full_authority_to', { adminRoleTag, modRoleTag }, locale);

  const containerJson = adminInfoContainer(title, desc);

  const adminSelectRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
    adminRoleSelect(
      `admin_console_select:role_admin:${callerUserId}`,
      t('admin.select_admin_role', undefined, locale),
    ),
  );

  const modSelectRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
    adminRoleSelect(
      `admin_console_select:role_mod:${callerUserId}`,
      t('admin.select_mod_role', undefined, locale),
    ),
  );

  const buttonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:back:${callerUserId}`,
      t('admin.back_to_console', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:reset_role_admin:${callerUserId}`,
      t('admin.remove_admin', undefined, locale),
      ButtonStyle.Danger,
      !settings.rbac?.botAdminRoleId,
    ),
    adminButton(
      `admin_console:reset_role_mod:${callerUserId}`,
      t('admin.remove_mod', undefined, locale),
      ButtonStyle.Danger,
      !settings.rbac?.moderatorRoleId,
    ),
  );

  return adminView(
    containerJson,
    adminSelectRow.toJSON(),
    modSelectRow.toJSON(),
    buttonRow.toJSON(),
  );
}

export {
  buildKeoConfigView,
  buildKeoVipRolesView,
  buildVietQrWorkflowView,
  buildSubscriptionPackagesView,
  buildSubscriptionOrderView,
  buildKeyRedemptionModal,
} from './admin-keo-sub.builder.js';
