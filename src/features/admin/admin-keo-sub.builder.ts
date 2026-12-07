import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelSelectMenuBuilder,
  ChannelType,
  ComponentType,
  Guild,
  ModalBuilder,
  RoleSelectMenuBuilder,
  TextInputBuilder,
  TextInputStyle,
} from 'discord.js';
import Database from 'better-sqlite3';
import type { APIComponentInContainer } from 'discord-api-types/v10';
import { GuildSettings } from '../../types/settings.types.js';
import { SupportedLocale } from '../../infrastructure/i18n/locale-resolver.js';
import { t } from '../../infrastructure/i18n/i18n.service.js';
import { BOT_BRANDING } from '../../config/branding.config.js';
import { checkSubscriptionEntitlement } from '../subscription/subscription.service.js';
import { SubscriptionOrderRecord } from '../../database/subscription.db.js';
import { resolveChannelTag, resolveRoleTag } from './admin-console.builder.js';
import {
  AdminView,
  adminButton,
  adminChannelSelect,
  adminContainer,
  adminInfoContainer,
  adminRoleSelect,
  adminView,
} from './admin-console.frame.js';

/**
 * Xây dựng màn hình cài đặt Dịch Vụ Kéo Lão Bản (In-Place Transition trên cùng Message).
 */
export function buildKeoConfigView(
  guild: Guild,
  settings: GuildSettings,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
  db?: Database.Database,
): AdminView {
  const isEn = locale === 'en';
  const keo = settings.keo;

  let subStatusText = '';
  let trialUsed = false;
  if (db) {
    const entitlement = checkSubscriptionEntitlement(db, guild.id);
    subStatusText = isEn
      ? `**Subscription**: ${entitlement.statusText}\n\n`
      : `**Bản Quyền Dịch Vụ**: ${entitlement.statusText}\n\n`;
    try {
      const subRecord = db
        .prepare('SELECT trial_used FROM guild_subscriptions WHERE guild_id = ?')
        .get(guild.id) as { trial_used: number } | undefined;
      trialUsed = subRecord?.trial_used === 1;
    } catch {
      // Ignored if table not ready
    }
  }

  const dispatchTag =
    resolveChannelTag(guild, keo?.dispatchChannelId) ??
    t('admin.not_configured', undefined, locale);
  const categoryTag = keo?.ticketCategoryId
    ? guild.channels.cache.get(keo.ticketCategoryId)?.name
      ? `📁 ${guild.channels.cache.get(keo.ticketCategoryId)!.name}`
      : `<#${keo.ticketCategoryId}>`
    : t('admin.all_categories_not_set', undefined, locale);
  const workerRoleTag = resolveRoleTag(guild, keo?.workerRoleId, locale);

  const t1Tag = resolveRoleTag(guild, keo?.tier1RoleId, locale);
  const t2Tag = resolveRoleTag(guild, keo?.tier2RoleId, locale);
  const t3Tag = resolveRoleTag(guild, keo?.tier3RoleId, locale);

  const hasVietQr = Boolean(settings.vietqr?.bankId && settings.vietqr?.accountNo);
  const hasDispatch = Boolean(keo?.dispatchChannelId);
  const hasWorker = Boolean(keo?.workerRoleId);
  const hasCategory = Boolean(keo?.ticketCategoryId);

  const readyCount = [hasVietQr, hasDispatch, hasWorker].filter(Boolean).length;
  const isReady = readyCount === 3;
  const progressText = isEn
    ? `**Status**: ${isReady ? '🟢 Ready for Service' : `🟠 Setup Incomplete (${readyCount}/3 Required Steps)`}\n\n`
    : `**Tiến Độ**: ${isReady ? '🟢 Sẵn Sàng Phục Vụ' : `🟠 Chưa Xong (${readyCount}/3 bước bắt buộc)`}\n\n`;

  const checklistText = isEn
    ? `### Setup Checklist\n\n` +
      progressText +
      `${hasVietQr ? '🟢' : '🔴'} **Step 1: VietQR Banking (Required)**: ${hasVietQr ? `${settings.vietqr?.bankId} • ${settings.vietqr?.accountNo}` : '*Missing (Needed for payments)*'}\n` +
      `${hasDispatch ? '🟢' : '🔴'} **Step 2: Dispatch Channel (Required)**: ${dispatchTag}\n` +
      `${hasWorker ? '🟢' : '🔴'} **Step 3: Worker Role (Required)**: ${workerRoleTag}\n` +
      `${hasCategory ? '🟢' : '🟡'} **Step 4: Ticket Category (Filter)**: ${categoryTag}\n\n` +
      `• **VIP Roles (Optional)**: Lv1: ${t1Tag} • Lv2: ${t2Tag} • Lv3: ${t3Tag}\n` +
      `• **Ticket Naming**: Set ticket bot format to \`ticket-%username%\``
    : `### Quy Trình Thiết Lập\n\n` +
      progressText +
      `${hasVietQr ? '🟢' : '🔴'} **Bước 1: Tài khoản VietQR (Bắt buộc)**: ${hasVietQr ? `${settings.vietqr?.bankId} • ${settings.vietqr?.accountNo}` : '*Chưa cài (Cần để xuất mã QR thanh toán)*'}\n` +
      `${hasDispatch ? '🟢' : '🔴'} **Bước 2: Kênh Bắn Kèo (Bắt buộc)**: ${dispatchTag}\n` +
      `${hasWorker ? '🟢' : '🔴'} **Bước 3: Vai Trò Thợ Kéo (Bắt buộc)**: ${workerRoleTag}\n` +
      `${hasCategory ? '🟢' : '🟡'} **Bước 4: Nhóm Category Ticket (Lọc)**: ${categoryTag}\n\n` +
      `• **Role Lão Bản VIP (Tùy chọn)**: Lv1: ${t1Tag} • Lv2: ${t2Tag} • Lv3: ${t3Tag}\n` +
      `• **Định Dạng Kênh Ticket**: Cấu hình ticket bot định dạng \`ticket-%username%\``;

  const title = t('admin.delta_force_carry_service_setup', undefined, locale);
  const desc = `${subStatusText}${checklistText}`;

  const containerJson = adminInfoContainer(title, desc);

  const dispatchSelectRow = new ActionRowBuilder<ChannelSelectMenuBuilder>().addComponents(
    adminChannelSelect(
      `admin_console_select:keo_dispatch:${callerUserId}`,
      t('admin.select_dispatch_channel_for_carry', undefined, locale),
    ),
  );

  const categorySelectRow = new ActionRowBuilder<ChannelSelectMenuBuilder>().addComponents(
    new ChannelSelectMenuBuilder()
      .setCustomId(`admin_console_select:keo_category:${callerUserId}`)
      .setPlaceholder(t('admin.select_ticket_category_to_listen', undefined, locale))
      .setChannelTypes(ChannelType.GuildCategory)
      .setMinValues(1)
      .setMaxValues(1),
  );

  const workerSelectRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
    adminRoleSelect(
      `admin_console_select:keo_worker:${callerUserId}`,
      t('admin.select_worker_role_authorized_to', undefined, locale),
    ),
  );

  const buttonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:back:${callerUserId}`,
      t('admin.back_to_console', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:keo_vip:${callerUserId}`,
      t('admin.vip_roles', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:vietqr_workflow:${callerUserId}`,
      t('admin.feedback_channel', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:reset_keo:${callerUserId}`,
      t('admin.reset_carry_config', undefined, locale),
      ButtonStyle.Danger,
      !keo?.dispatchChannelId && !keo?.workerRoleId && !keo?.ticketCategoryId,
    ),
  );

  const subButtonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:sub_buy:${callerUserId}`,
      t('sub.btn_buy', undefined, locale),
      ButtonStyle.Primary,
    ),
    adminButton(
      `admin_console:sub_trial:${callerUserId}`,
      t(trialUsed ? 'sub.btn_trial_used' : 'sub.btn_trial', undefined, locale),
      ButtonStyle.Secondary,
      trialUsed,
    ),
    adminButton(
      `admin_console:sub_key:${callerUserId}`,
      t('sub.btn_key', undefined, locale),
      ButtonStyle.Secondary,
    ),
  );

  return adminView(
    containerJson,
    subButtonRow.toJSON(),
    dispatchSelectRow.toJSON(),
    categorySelectRow.toJSON(),
    workerSelectRow.toJSON(),
    buttonRow.toJSON(),
  );
}

/**
 * Xây dựng màn hình cài đặt Role Lão Bản VIP (Tùy chọn - không bắt buộc).
 */
export function buildKeoVipRolesView(
  guild: Guild,
  settings: GuildSettings,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): AdminView {
  const keo = settings.keo;

  const t1Tag = resolveRoleTag(guild, keo?.tier1RoleId, locale);
  const t2Tag = resolveRoleTag(guild, keo?.tier2RoleId, locale);
  const t3Tag = resolveRoleTag(guild, keo?.tier3RoleId, locale);

  const title = t('admin.vip_customer_roles_l_o', undefined, locale);

  const desc = t('admin.tier_1_500k_tier_2', { t1Tag, t2Tag, t3Tag }, locale);

  const containerJson = adminInfoContainer(title, desc);

  const t1SelectRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
    adminRoleSelect(
      `admin_console_select:keo_tier1:${callerUserId}`,
      t('admin.select_role_for_tier_1', undefined, locale),
    ),
  );

  const t2SelectRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
    adminRoleSelect(
      `admin_console_select:keo_tier2:${callerUserId}`,
      t('admin.select_role_for_tier_2', undefined, locale),
    ),
  );

  const t3SelectRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
    adminRoleSelect(
      `admin_console_select:keo_tier3:${callerUserId}`,
      t('admin.select_role_for_tier_3', undefined, locale),
    ),
  );

  const buttonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:keo:${callerUserId}`,
      t('admin.back_to_carry_setup', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:reset_keo_vip:${callerUserId}`,
      t('admin.clear_vip_roles', undefined, locale),
      ButtonStyle.Danger,
      !keo?.tier1RoleId && !keo?.tier2RoleId && !keo?.tier3RoleId,
    ),
  );

  return adminView(
    containerJson,
    t1SelectRow.toJSON(),
    t2SelectRow.toJSON(),
    t3SelectRow.toJSON(),
    buttonRow.toJSON(),
  );
}

/**
 * Xây dựng màn hình cài đặt VietQR Payment Workflow & Feedback 5 sao (In-Place Transition).
 */
export function buildVietQrWorkflowView(
  guild: Guild,
  settings: GuildSettings,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): AdminView {
  const vqr = settings.vietqr;

  const feedbackChanTag =
    resolveChannelTag(guild, vqr?.feedbackChannelId) ??
    t('admin.not_configured_private_reply_only', undefined, locale);
  const staffRoleTag = resolveRoleTag(guild, vqr?.staffRoleId, locale);
  const ratingStatus =
    vqr?.enableRating !== false
      ? t('admin.enabled', undefined, locale)
      : t('admin.disabled', undefined, locale);

  const title = t('admin.vietqr_workflow_feedback_setup', undefined, locale);

  const desc = t(
    'admin.feedback_channel_where_customer_reviews',
    { feedbackChanTag, staffRoleTag, ratingStatus },
    locale,
  );

  const containerJson = adminInfoContainer(title, desc);

  const feedbackSelectRow = new ActionRowBuilder<ChannelSelectMenuBuilder>().addComponents(
    adminChannelSelect(
      `admin_console_select:vietqr_feedback:${callerUserId}`,
      t('admin.select_channel_to_receive_5', undefined, locale),
    ),
  );

  const staffSelectRow = new ActionRowBuilder<RoleSelectMenuBuilder>().addComponents(
    adminRoleSelect(
      `admin_console_select:vietqr_staff:${callerUserId}`,
      t('admin.select_staff_role_authorized_to', undefined, locale),
    ),
  );

  const buttonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:keo:${callerUserId}`,
      t('admin.back_to_carry_setup', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:vietqr_toggle_rating:${callerUserId}`,
      vqr?.enableRating !== false
        ? t('admin.disable_ratings', undefined, locale)
        : t('admin.enable_ratings', undefined, locale),
      ButtonStyle.Secondary,
    ),
    adminButton(
      `admin_console:reset_vietqr_workflow:${callerUserId}`,
      t('admin.reset_workflow', undefined, locale),
      ButtonStyle.Danger,
      !vqr?.feedbackChannelId && !vqr?.staffRoleId,
    ),
  );

  return adminView(
    containerJson,
    feedbackSelectRow.toJSON(),
    staffSelectRow.toJSON(),
    buttonRow.toJSON(),
  );
}

/**
 * Xây dựng màn hình chọn gói bản quyền Subscription (1 Tháng, 3 Tháng, 6 Tháng).
 */
export function buildSubscriptionPackagesView(
  _guild: Guild,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): AdminView {
  const containerJson = adminContainer([
    { type: ComponentType.TextDisplay, content: t('sub.packages_title', undefined, locale) },
    { type: ComponentType.Separator },
    { type: ComponentType.TextDisplay, content: t('sub.packages_body', undefined, locale) },
    { type: ComponentType.Separator },
    { type: ComponentType.TextDisplay, content: `*${BOT_BRANDING.watermarkText}*` },
  ]);

  const actionRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
    adminButton(
      `admin_console:sub_create:1_MONTH:${callerUserId}`,
      t('sub.pkg_1m', undefined, locale),
      ButtonStyle.Primary,
    ),
    adminButton(
      `admin_console:sub_create:3_MONTHS:${callerUserId}`,
      t('sub.pkg_3m', undefined, locale),
      ButtonStyle.Success,
    ),
    adminButton(
      `admin_console:sub_create:6_MONTHS:${callerUserId}`,
      t('sub.pkg_6m', undefined, locale),
      ButtonStyle.Success,
    ),
    adminButton(
      `admin_console:keo:${callerUserId}`,
      t('sub.btn_back', undefined, locale),
      ButtonStyle.Secondary,
    ),
  );

  return adminView(containerJson, actionRow.toJSON());
}

/**
 * Xây dựng màn hình hóa đơn thanh toán kèm link PayOS và nút Kiểm Tra Lại.
 */
export function buildSubscriptionOrderView(
  order: SubscriptionOrderRecord,
  callerUserId: string,
  locale: SupportedLocale = 'vi',
  hasQrAttachment = false,
): AdminView {
  const expiryTimestamp = Math.floor(order.expires_at / 1000);
  const qrUrl = hasQrAttachment
    ? 'attachment://sub_qr.png'
    : order.qr_code
      ? `https://api.qrserver.com/v1/create-qr-code/?size=350x350&data=${encodeURIComponent(order.qr_code)}`
      : null;

  const containerComponents: APIComponentInContainer[] = [
    {
      type: ComponentType.TextDisplay,
      content:
        `${t('sub.qr_title', undefined, locale)}\n` +
        t(
          'sub.qr_meta',
          {
            amount: order.amount.toLocaleString('vi-VN'),
            days: order.duration_days,
            expiry: expiryTimestamp,
          },
          locale,
        ),
    },
  ];

  if (qrUrl) {
    containerComponents.push({
      type: ComponentType.MediaGallery,
      items: [
        {
          media: { url: qrUrl },
          description: 'VietQR',
        },
      ],
    });
  }

  containerComponents.push({
    type: ComponentType.TextDisplay,
    content: t('sub.qr_waiting', { orderCode: order.order_code }, locale),
  });

  const buttonRow = new ActionRowBuilder<ButtonBuilder>();
  if (!qrUrl && order.checkout_url) {
    buttonRow.addComponents(
      new ButtonBuilder()
        .setLabel(t('sub.btn_open_checkout', undefined, locale))
        .setStyle(ButtonStyle.Link)
        .setURL(order.checkout_url),
    );
  }

  buttonRow.addComponents(
    adminButton(
      `keo:sub_recheck:${order.order_code}`,
      t('sub.btn_recheck', undefined, locale),
      ButtonStyle.Success,
    ),
    adminButton(
      `admin_console:keo:${callerUserId}`,
      t('sub.btn_back', undefined, locale),
      ButtonStyle.Secondary,
    ),
  );

  return adminView(adminContainer(containerComponents), buttonRow.toJSON());
}

/**
 * Xây dựng Modal nhập mã bản quyền (KLB-XXXX-XXXX-XXXX-XXXX).
 */
export function buildKeyRedemptionModal(
  callerUserId: string,
  locale: SupportedLocale = 'vi',
): ModalBuilder {
  return new ModalBuilder()
    .setCustomId(`admin_console_modal:sub_key:${callerUserId}`)
    .setTitle(t('sub.key_modal_title', undefined, locale))
    .addComponents(
      new ActionRowBuilder<TextInputBuilder>().addComponents(
        new TextInputBuilder()
          .setCustomId('key_input')
          .setLabel(t('sub.key_modal_label', undefined, locale))
          .setStyle(TextInputStyle.Short)
          .setPlaceholder('KLB-ABCD-1234-EF56-7890')
          .setMinLength(15)
          .setMaxLength(35)
          .setRequired(true),
      ),
    );
}
