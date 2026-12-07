import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelSelectMenuBuilder,
  ChannelType,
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
import { COLORS } from '../../config/container.variables.js';
import { SupportedLocale } from '../../infrastructure/i18n/locale-resolver.js';
import { buildLivePreviewContainer } from '../container/container-builders.js';
import { MAX_CONTAINER_TEXT_LENGTH, MEDIA_URL_PLACEHOLDER } from '../../config/app.constants.js';
import { BOT_VERSION } from '../../config/version.js';
import { SUPPORT_DISCORD_INVITE } from '../../config/branding.config.js';
import { checkSubscriptionEntitlement } from '../subscription/subscription.service.js';
import type Database from 'better-sqlite3';

export type NoticeType = 'welcome' | 'leave' | 'booster';

// ── Helper kiểm tra ID hợp lệ và tồn tại trong cache máy chủ (tránh @vai-trò-chưa-rõ) ──
export function resolveRoleTag(guild: Guild, roleId?: string | null, isEn = false): string {
  if (!roleId || !/^\d{17,20}$/.test(roleId)) return isEn ? '*Not assigned*' : '*Chưa gán*';
  if (guild.roles?.cache && guild.roles.cache.size > 0 && !guild.roles.cache.has(roleId)) {
    return isEn ? '*Not assigned*' : '*Chưa gán*';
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
    ? `${welcomeChan} (${settings.welcome?.enabled ? (isEn ? '🟢 Enabled' : '🟢 Đang Bật') : isEn ? '🔴 Disabled' : '🔴 Đang Tắt'})`
    : isEn
      ? '*Not configured*'
      : '*Chưa đặt kênh*';

  const leaveChan = resolveChannelTag(guild, settings.leave?.channelId);
  const leaveText = leaveChan
    ? `${leaveChan} (${settings.leave?.enabled ? (isEn ? '🟢 Enabled' : '🟢 Đang Bật') : isEn ? '🔴 Disabled' : '🔴 Đang Tắt'})`
    : isEn
      ? '*Not configured*'
      : '*Chưa đặt kênh*';

  const boosterChan = resolveChannelTag(guild, settings.booster?.channelId);
  const boosterText = boosterChan
    ? `${boosterChan} (${settings.booster?.enabled ? (isEn ? '🟢 Enabled' : '🟢 Đang Bật') : isEn ? '🔴 Disabled' : '🔴 Đang Tắt'})`
    : isEn
      ? '*Not configured*'
      : '*Chưa đặt kênh*';

  const adminRole = resolveRoleTag(guild, settings.rbac?.botAdminRoleId, isEn);
  const modRole = resolveRoleTag(guild, settings.rbac?.moderatorRoleId, isEn);

  const codeChanTag = resolveChannelTag(guild, settings.dfCodes?.channelId);
  const codeStatus = codeChanTag
    ? `${codeChanTag} (${isEn ? '08:00 AM' : '08:00 sáng'})`
    : isEn
      ? '*Not configured*'
      : '*Chưa đặt kênh*';

  const vietqrOk = !!(settings.vietqr?.bankId && settings.vietqr?.accountNo);
  const vietqrInfo = vietqrOk
    ? `${settings.vietqr?.bankId} • ${settings.vietqr?.accountNo}`
    : isEn
      ? '*Not configured*'
      : '*Chưa cài đặt*';

  const keoConfig = settings.keo;
  const notSet = isEn ? '*Not configured*' : '*Chưa thiết lập*';
  const keoConfigured = !!(keoConfig?.dispatchChannelId && keoConfig?.workerRoleId);
  const keoLines = keoConfigured
    ? [
        `- ${isEn ? 'Dispatch channel' : 'Kênh đăng kèo'}: ${resolveChannelTag(guild, keoConfig?.dispatchChannelId) ?? notSet}`,
        `- ${isEn ? 'Worker role' : 'Vai trò Thợ'}: ${resolveRoleTag(guild, keoConfig?.workerRoleId, isEn)}`,
      ]
    : [`- ${notSet}`];

  // Bản quyền Kéo Lão Bản: hết hạn thì cả module bị khóa nên phải hiện ngay trên màn chính.
  // Chuỗi tự ghép theo locale (statusText của service chỉ có tiếng Việt).
  let keoEntitled = true;
  if (db) {
    const entitlement = checkSubscriptionEntitlement(db, guild.id);
    keoEntitled = entitlement.isEntitled;
    const licenseText = !entitlement.isEntitled
      ? isEn
        ? '🔴 Expired / Not activated'
        : '🔴 Hết hạn / Chưa kích hoạt'
      : entitlement.expiresAt
        ? isEn
          ? `🟢 Active (expires <t:${Math.floor(entitlement.expiresAt / 1000)}:R>)`
          : `🟢 Còn hạn (hết hạn <t:${Math.floor(entitlement.expiresAt / 1000)}:R>)`
        : isEn
          ? '🟢 Unlimited'
          : '🟢 Không giới hạn';
    keoLines.push(`- ${isEn ? 'License' : 'Bản quyền'}: ${licenseText}`);
  }

  // Section chuẩn: tiêu đề + huy hiệu ✅/⚠️, danh sách gạch đầu dòng, nút bên phải.
  // Chưa cài → nút "Thiết Lập" nổi bật (Primary); đã cài → "Chỉnh Sửa" (Secondary).
  const configSection = (key: string, title: string, lines: string[], ok: boolean) => ({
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
      label: ok ? (isEn ? 'Edit' : 'Chỉnh Sửa') : isEn ? 'Set Up' : 'Thiết Lập',
      style: ok ? ButtonStyle.Secondary : ButtonStyle.Primary,
    },
  });

  const containerInner: unknown[] = [
    // 1. Header Section với nút Làm Mới góc trên bên phải
    {
      type: ComponentType.Section,
      components: [
        {
          type: ComponentType.TextDisplay,
          content: isEn ? '## Server Control Center' : '## Bảng Điều Khiển Máy Chủ',
        },
      ],
      accessory: {
        type: ComponentType.Button,
        custom_id: `admin_console:refresh:${callerUserId}`,
        label: isEn ? 'Refresh' : 'Làm Mới',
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
        `\n-# ${isEn ? 'Updated at' : 'Cập nhật lúc'} <t:${Math.floor(Date.now() / 1000)}:t>`,
    },

    // 4. Đường ngăn cách phân vùng tính năng
    { type: ComponentType.Separator },

    // 5. Các phân vùng cấu hình
    configSection(
      'roles',
      isEn ? 'Staff & Permissions' : 'Phân Quyền Quản Trị',
      [`- Admin: ${adminRole}`, `- Mod: ${modRole}`],
      !adminRole.startsWith('*'),
    ),
    configSection(
      'code_channel',
      isEn ? 'Daily Vault Codes' : 'Mật Mã Két Sắt DF',
      [`- ${isEn ? 'Channel' : 'Kênh gửi'}: ${codeStatus}`],
      !!codeChanTag,
    ),
    configSection(
      'notices_hub',
      isEn ? 'Automated Notices' : 'Thông Báo Tự Động',
      [
        `- ${isEn ? 'Welcome' : 'Chào mừng'}: ${welcomeText}`,
        `- ${isEn ? 'Leave' : 'Tạm biệt'}: ${leaveText}`,
        `- Booster: ${boosterText}`,
      ],
      !!(welcomeChan || leaveChan || boosterChan),
    ),
    configSection(
      'vietqr',
      isEn ? 'VietQR Transfer' : 'Tài Khoản VietQR',
      [`- ${vietqrInfo}`],
      vietqrOk,
    ),
    configSection(
      'keo',
      isEn ? 'Carry Service (Lão Bản)' : 'Dịch Vụ Kéo Lão Bản',
      keoLines,
      keoConfigured && keoEntitled,
    ),
  ];

  return makeResult(
    [
      {
        type: ComponentType.Container,
        accent_color: COLORS.DF,
        components: containerInner,
      },
    ],
    MessageFlags.IsComponentsV2,
    [],
  );
}

/**
 * Xây dựng ActionRow footer chứa các nút tiện ích dưới cùng của Console.
 */
export function buildAdminConsoleFooterRow(
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): ActionRowBuilder<ButtonBuilder> {
  const isEn = locale === 'en';

  return new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`admin_console:help:${callerUserId}`)
      .setLabel(isEn ? '📖 User Guide' : '📖 Hướng Dẫn /df help')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setLabel(isEn ? '💬 Support Server' : '💬 Hỗ Trợ Server')
      .setStyle(ButtonStyle.Link)
      .setURL(SUPPORT_DISCORD_INVITE),
  );
}

/**
 * Helper lấy tên đại diện của Tab thông báo.
 */
function getNoticeTabLabel(type: NoticeType, isEn: boolean): string {
  switch (type) {
    case 'welcome':
      return isEn ? '🎉 Welcome' : '🎉 Chào Mừng';
    case 'leave':
      return isEn ? '👋 Leave' : '👋 Tạm Biệt';
    case 'booster':
      return isEn ? '💎 Server Booster' : '💎 Server Booster';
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
): { components: any[]; flags: number } {
  const isEn = locale === 'en';
  const tabData = settings[currentTab];
  const channelTag = resolveChannelTag(guild, tabData?.channelId);
  const isEnabled = Boolean(tabData?.enabled);
  const tabLabel = getNoticeTabLabel(currentTab, isEn);

  // Auto-role chỉ áp dụng cho Welcome và Booster
  const roleId = currentTab !== 'leave' ? (tabData as any)?.roleId : null;
  const roleTag = currentTab !== 'leave' ? resolveRoleTag(guild, roleId, isEn) : null;

  const currentStatusDesc = isEn
    ? `**Tab**: ${tabLabel} • **Status**: ${isEnabled ? '🟢 Enabled' : '🔴 Disabled'}\n\n` +
      `• **Channel**: ${channelTag ?? '*Not configured*'}\n` +
      (roleTag ? `• **Auto-Role**: ${roleTag}\n` : '') +
      `• **Template**: Components V2 (Preview & Edit below)`
    : `**Mục**: ${tabLabel} • **Trạng thái**: ${isEnabled ? '🟢 Đang Bật' : '🔴 Đang Tắt'}\n\n` +
      `• **Kênh gửi**: ${channelTag ?? '*Chưa đặt kênh*'}\n` +
      (roleTag ? `• **Vai trò gán tự động**: ${roleTag}\n` : '') +
      `• **Giao diện thiệp**: Components V2 (Xem trước & tùy chỉnh bên dưới)`;

  const containerJson = {
    type: ComponentType.Container,
    components: [
      {
        type: ComponentType.TextDisplay,
        content: isEn ? '## Automated Notices Hub' : '## Trung Tâm Thông Báo Tự Động',
      },
      {
        type: ComponentType.Separator,
        accentColor: COLORS.DF,
      },
      {
        type: ComponentType.TextDisplay,
        content: currentStatusDesc,
      },
    ],
  };

  // Row 1: 3 Tab chuyển đổi nhanh
  const tabsRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`admin_console:tab_welcome:${callerUserId}`)
      .setLabel(isEn ? '🎉 Welcome' : '🎉 Chào Mừng')
      .setStyle(currentTab === 'welcome' ? ButtonStyle.Primary : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:tab_leave:${callerUserId}`)
      .setLabel(isEn ? '👋 Leave' : '👋 Tạm Biệt')
      .setStyle(currentTab === 'leave' ? ButtonStyle.Primary : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:tab_booster:${callerUserId}`)
      .setLabel(isEn ? '💎 Booster' : '💎 Booster')
      .setStyle(currentTab === 'booster' ? ButtonStyle.Primary : ButtonStyle.Secondary),
  );

  // Row 2: Chọn kênh gửi
  const channelSelectRow = new ActionRowBuilder<ChannelSelectMenuBuilder>().addComponents(
    new ChannelSelectMenuBuilder()
      .setCustomId(`admin_console_select:notice_chan_${currentTab}:${callerUserId}`)
      .setPlaceholder(
        isEn ? `Select channel for ${tabLabel}...` : `Chọn kênh gửi thông báo cho ${tabLabel}...`,
      )
      .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
      .setMinValues(1)
      .setMaxValues(1),
  );

  // Row 3: Chọn vai trò tự động (chỉ cho welcome và booster)
  const roleSelectRow =
    currentTab !== 'leave'
      ? new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
          new RoleSelectMenuBuilder()
            .setCustomId(`admin_console_select:notice_role_${currentTab}:${callerUserId}`)
            .setPlaceholder(
              isEn
                ? `Select auto-role for ${tabLabel}...`
                : `Chọn vai trò tự động gán cho ${tabLabel}...`,
            )
            .setMinValues(1)
            .setMaxValues(1),
        )
      : null;

  // Row 4: Các nút thao tác (Toggle, Sửa thiệp, Gửi thử, Quay lại, Gỡ kênh)
  const actionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`admin_console:toggle_notice_${currentTab}:${callerUserId}`)
      .setLabel(
        isEnabled ? (isEn ? '🟢 Enabled' : '🟢 Đang Bật') : isEn ? '🔴 Disabled' : '🔴 Đang Tắt',
      )
      .setStyle(isEnabled ? ButtonStyle.Success : ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:edit_container_${currentTab}:${callerUserId}`)
      .setLabel(isEn ? '🎨 Edit Card' : '🎨 Sửa Giao Diện')
      .setStyle(ButtonStyle.Primary),
    new ButtonBuilder()
      .setCustomId(`admin_console:test_notice_${currentTab}:${callerUserId}`)
      .setLabel(isEn ? '🚀 Test Send' : '🚀 Gửi Thử')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:back:${callerUserId}`)
      .setLabel(isEn ? '◀ Back' : '◀ Quay Lại')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:reset_notice_chan_${currentTab}:${callerUserId}`)
      .setLabel(isEn ? '🗑️ Unset Chan' : '🗑️ Gỡ Kênh')
      .setStyle(ButtonStyle.Danger)
      .setDisabled(!tabData?.channelId),
  );

  const components: any[] = [containerJson, tabsRow.toJSON(), channelSelectRow.toJSON()];
  if (roleSelectRow) {
    components.push(roleSelectRow.toJSON());
  }
  components.push(actionRow.toJSON());

  return {
    components,
    flags: MessageFlags.IsComponentsV2,
  };
}

/**
 * Xây dựng màn hình Live Preview Editor in-place của Container V2.
 */
export function buildContainerEditorView(
  draft: ContainerSettings,
  currentTab: NoticeType,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): { components: any[]; flags: number; files?: any[] } {
  const isEn = locale === 'en';
  const preview = buildLivePreviewContainer(draft);

  const hexColor = '#' + draft.accentColor.toString(16).padStart(6, '0').toUpperCase();
  const linesLabel = draft.contentLines.length > 0 ? `${draft.contentLines.length} dòng` : '0 dòng';

  // Hàng công cụ chỉnh sửa thuộc tính
  const propsRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`admin_console:editor_lines:${currentTab}:${callerUserId}`)
      .setLabel(`📝 ${linesLabel}`)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:editor_header:${currentTab}:${callerUserId}`)
      .setLabel(isEn ? '📌 Header' : '📌 Tiêu Đề')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:editor_color:${currentTab}:${callerUserId}`)
      .setLabel(`🎨 ${hexColor}`)
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:editor_media:${currentTab}:${callerUserId}`)
      .setLabel(
        draft.mediaUrl ? (isEn ? '🖼️ Media ✓' : '🖼️ Ảnh/GIF ✓') : isEn ? '🖼️ Media' : '🖼️ Ảnh/GIF',
      )
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:editor_sep:${currentTab}:${callerUserId}`)
      .setLabel(
        draft.showSeparator
          ? isEn
            ? '➖ Hide Sep'
            : '➖ Tắt Kẻ'
          : isEn
            ? '➖ Show Sep'
            : '➖ Bật Kẻ',
      )
      .setStyle(ButtonStyle.Secondary),
  );

  // Hàng hành động (Lưu, Mặc định, Hủy)
  const actionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`admin_console:editor_save:${currentTab}:${callerUserId}`)
      .setLabel(isEn ? '💾 Save Card' : '💾 Lưu Thiệp')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId(`admin_console:editor_reset:${currentTab}:${callerUserId}`)
      .setLabel(isEn ? '🔄 Reset Default' : '🔄 Mặc Định')
      .setStyle(ButtonStyle.Danger),
    new ButtonBuilder()
      .setCustomId(`admin_console:editor_cancel:${currentTab}:${callerUserId}`)
      .setLabel(isEn ? '◀ Cancel' : '◀ Hủy Bỏ')
      .setStyle(ButtonStyle.Secondary),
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
  const isEn = locale === 'en';
  const preview = contentLines.join('\n');

  const textarea = new TextInputBuilder()
    .setCustomId('lines_content')
    .setLabel(isEn ? 'Text Lines (one entry per line)' : 'Lời Nhắn (mỗi dòng 1 câu)')
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('Dòng 1\nDòng 2\nDòng 3')
    .setMaxLength(MAX_CONTAINER_TEXT_LENGTH)
    .setValue(preview)
    .setRequired(false);

  return new ModalBuilder()
    .setCustomId(`admin_console_modal:editor_lines:${currentTab}:${callerUserId}`)
    .setTitle(isEn ? `Edit Message Lines (${currentTab})` : `Sửa Lời Nhắn (${currentTab})`)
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
  const isEn = locale === 'en';

  const headerInput = new TextInputBuilder()
    .setCustomId('header_value')
    .setLabel(isEn ? 'Header Template' : 'Mẫu Tiêu Đề Header')
    .setStyle(TextInputStyle.Paragraph)
    .setPlaceholder('Chào mừng {user} đến với {guild}!')
    .setMaxLength(MAX_CONTAINER_TEXT_LENGTH)
    .setValue(currentHeader || '')
    .setRequired(false);

  return new ModalBuilder()
    .setCustomId(`admin_console_modal:editor_header:${currentTab}:${callerUserId}`)
    .setTitle(isEn ? `Edit Header (${currentTab})` : `Sửa Tiêu Đề (${currentTab})`)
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
  const isEn = locale === 'en';
  const currentHex = '#' + currentColor.toString(16).padStart(6, '0');

  const colorInput = new TextInputBuilder()
    .setCustomId('color_value')
    .setLabel(isEn ? 'Accent Hex Color (e.g. #5865F2)' : 'Mã màu viền Hex (ví dụ: #5865F2)')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder(currentHex)
    .setValue(currentHex)
    .setRequired(true);

  return new ModalBuilder()
    .setCustomId(`admin_console_modal:editor_color:${currentTab}:${callerUserId}`)
    .setTitle(isEn ? `Edit Accent Color (${currentTab})` : `Chọn Màu Viền (${currentTab})`)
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
  const isEn = locale === 'en';

  const urlInput = new TextInputBuilder()
    .setCustomId('media_url')
    .setLabel(isEn ? 'Image / GIF URL' : 'Đường dẫn ảnh / GIF')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder(MEDIA_URL_PLACEHOLDER)
    .setValue(currentUrl || '')
    .setRequired(false);

  const descInput = new TextInputBuilder()
    .setCustomId('media_description')
    .setLabel(isEn ? 'Media Alt Description' : 'Mô tả hình ảnh (tùy chọn)')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('Hình ảnh minh họa')
    .setValue(currentDesc || '')
    .setRequired(false);

  return new ModalBuilder()
    .setCustomId(`admin_console_modal:editor_media:${currentTab}:${callerUserId}`)
    .setTitle(isEn ? `Edit Media / GIF (${currentTab})` : `Chỉnh Sửa Ảnh/GIF (${currentTab})`)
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
): { components: any[]; flags: number } {
  const isEn = locale === 'en';
  const isCode = type === 'code_channel';

  const currentChannelId = isCode ? settings.dfCodes?.channelId : settings.welcome?.channelId;
  const channelTag = resolveChannelTag(guild, currentChannelId);
  const currentStatus = channelTag ?? (isEn ? '*Not configured*' : '*Chưa đặt kênh*');

  const title = isCode
    ? isEn
      ? '## Daily Safe Vault Codes Channel'
      : '## Kênh Mật Mã Két Sắt Delta Force'
    : isEn
      ? '## Member Welcome Notice Channel'
      : '## Kênh Thông Báo Chào Mừng Thành Viên';

  const desc = isCode
    ? isEn
      ? `**Channel**: ${currentStatus}\n\nAuto-posts daily safe codes for 6 maps at 08:00 AM.`
      : `**Kênh hiện tại**: ${currentStatus}\n\nTự động gửi mật mã 6 bản đồ vào kênh mỗi sáng lúc 08:00.`
    : isEn
      ? `**Channel**: ${currentStatus}\n\nSends a welcome card with member avatar when joining.`
      : `**Kênh hiện tại**: ${currentStatus}\n\nGửi thiệp chào mừng kèm avatar thành viên mới khi vào server.`;

  const containerJson = {
    type: ComponentType.Container,
    components: [
      {
        type: ComponentType.TextDisplay,
        content: title,
      },
      {
        type: ComponentType.Separator,
        accentColor: COLORS.DF,
      },
      {
        type: ComponentType.TextDisplay,
        content: desc,
      },
    ],
  };

  const selectRow = new ActionRowBuilder<ChannelSelectMenuBuilder>().addComponents(
    new ChannelSelectMenuBuilder()
      .setCustomId(`admin_console_select:${type}:${callerUserId}`)
      .setPlaceholder(
        isEn
          ? `Select a text channel for ${isCode ? 'vault codes' : 'welcome notices'}...`
          : `Chọn kênh văn bản cho ${isCode ? 'mật mã két sắt' : 'thông báo chào mừng'}...`,
      )
      .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
      .setMinValues(1)
      .setMaxValues(1),
  );

  const buttonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`admin_console:back:${callerUserId}`)
      .setLabel(isEn ? '◀ Back to Console' : '◀ Quay Lại Bảng Điều Khiển')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:reset_${type}:${callerUserId}`)
      .setLabel(isEn ? '🗑️ Unset Channel' : '🗑️ Gỡ Kênh Hiện Tại')
      .setStyle(ButtonStyle.Danger)
      .setDisabled(!currentChannelId),
  );

  return {
    components: [containerJson, selectRow.toJSON(), buttonRow.toJSON()],
    flags: MessageFlags.IsComponentsV2,
  };
}

/**
 * Xây dựng màn hình gán quyền RBAC (In-Place Transition trên cùng Message).
 */
export function buildRolesConfigView(
  guild: Guild,
  settings: GuildSettings,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): { components: any[]; flags: number } {
  const isEn = locale === 'en';

  const adminRoleTag = resolveRoleTag(guild, settings.rbac?.botAdminRoleId, isEn);
  const modRoleTag = resolveRoleTag(guild, settings.rbac?.moderatorRoleId, isEn);

  const title = isEn ? '## Bot Management Permissions (RBAC)' : '## Phân Quyền Quản Trị Bot (RBAC)';
  const desc = isEn
    ? `**Bot Admin**: ${adminRoleTag}\n` +
      `*Full authority to configure and manage the bot.*\n\n` +
      `**Moderator**: ${modRoleTag}\n` +
      `*Manage vault codes and verify VietQR payments.*`
    : `**Vai Trò Quản Trị**: ${adminRoleTag}\n` +
      `*Toàn quyền cài đặt và quản trị bot.*\n\n` +
      `**Vai Trò Điều Hành (Mod)**: ${modRoleTag}\n` +
      `*Quản lý mã két sắt và duyệt thanh toán VietQR.*`;

  const containerJson = {
    type: ComponentType.Container,
    components: [
      {
        type: ComponentType.TextDisplay,
        content: title,
      },
      {
        type: ComponentType.Separator,
        accentColor: COLORS.DF,
      },
      {
        type: ComponentType.TextDisplay,
        content: desc,
      },
    ],
  };

  const adminSelectRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
    new RoleSelectMenuBuilder()
      .setCustomId(`admin_console_select:role_admin:${callerUserId}`)
      .setPlaceholder(
        isEn
          ? '👑 Select server role to grant Bot Admin access...'
          : '👑 Chọn vai trò máy chủ được cấp quyền Quản Trị Bot...',
      )
      .setMinValues(1)
      .setMaxValues(1),
  );

  const modSelectRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
    new RoleSelectMenuBuilder()
      .setCustomId(`admin_console_select:role_mod:${callerUserId}`)
      .setPlaceholder(
        isEn
          ? '🛡️ Select server role to grant Moderator access...'
          : '🛡️ Chọn vai trò máy chủ được cấp quyền Điều Hành (Mod)...',
      )
      .setMinValues(1)
      .setMaxValues(1),
  );

  const buttonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    new ButtonBuilder()
      .setCustomId(`admin_console:back:${callerUserId}`)
      .setLabel(isEn ? '◀ Back to Console' : '◀ Quay Lại Bảng Điều Khiển')
      .setStyle(ButtonStyle.Secondary),
    new ButtonBuilder()
      .setCustomId(`admin_console:reset_role_admin:${callerUserId}`)
      .setLabel(isEn ? '🗑️ Remove Admin' : '🗑️ Gỡ Quyền Admin')
      .setStyle(ButtonStyle.Danger)
      .setDisabled(!settings.rbac?.botAdminRoleId),
    new ButtonBuilder()
      .setCustomId(`admin_console:reset_role_mod:${callerUserId}`)
      .setLabel(isEn ? '🗑️ Remove Mod' : '🗑️ Gỡ Quyền Mod')
      .setStyle(ButtonStyle.Danger)
      .setDisabled(!settings.rbac?.moderatorRoleId),
  );

  return {
    components: [containerJson, adminSelectRow.toJSON(), modSelectRow.toJSON(), buttonRow.toJSON()],
    flags: MessageFlags.IsComponentsV2,
  };
}

export {
  buildKeoConfigView,
  buildKeoVipRolesView,
  buildVietQrWorkflowView,
  buildSubscriptionPackagesView,
  buildSubscriptionOrderView,
  buildKeyRedemptionModal,
} from './admin-keo-sub.builder.js';
