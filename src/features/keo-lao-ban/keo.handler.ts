import {
  AttachmentBuilder,
  ButtonInteraction,
  Guild,
  GuildMember,
  MessageFlags,
  ModalSubmitInteraction,
  OverwriteType,
  PermissionFlagsBits,
  TextChannel,
} from 'discord.js';
import { randomBytes } from 'node:crypto';
import Database from 'better-sqlite3';
import {
  claimKeoOrder,
  createKeoOrder,
  getKeoOrderById,
  KeoOrderRecord,
  updateKeoMessageIds,
  updateKeoOrderStatus,
} from '../../database/keo.db.js';
import { getSettingsService } from '../../services/settings.service.js';
import {
  buildDispatchCard,
  buildOpenOrderModal,
  buildRatingCard,
  buildTicketOrderCard,
} from './keo.builder.js';
import {
  buildCustomerFeedbackContainer,
  fetchVietQrImageBuffer,
} from '../../utils/vietqr.utils.js';
import { createPayment, saveFeedback } from '../payment/payment.service.js';
import { checkSubscriptionEntitlement } from '../subscription/subscription.service.js';
import { t } from '../../infrastructure/i18n/i18n.service.js';
import { resolveUserLocale } from '../../infrastructure/i18n/locale-resolver.js';
import { createLogger } from '../../utils/logger.js';

const logger = createLogger('KeoHandler');

/**
 * Kiểm tra quyền quản trị / thợ / chủ server.
 */
function isOwnerOrAdmin(member: GuildMember, botAdminRoleId?: string | null): boolean {
  if (member.id === member.guild.ownerId) return true;
  if (member.permissions.has(PermissionFlagsBits.Administrator)) return true;
  if (botAdminRoleId && member.roles.cache.has(botAdminRoleId)) return true;
  return false;
}

function isStaffOrMod(
  member: GuildMember,
  botAdminRoleId?: string | null,
  modRoleId?: string | null,
): boolean {
  if (isOwnerOrAdmin(member, botAdminRoleId)) return true;
  if (member.permissions.has(PermissionFlagsBits.ManageChannels)) return true;
  if (modRoleId && member.roles.cache.has(modRoleId)) return true;
  return false;
}

/**
 * Tự động kiểm tra và nâng cấp Role Lão Bản VIP theo mốc chi tiêu.
 */
async function checkAndApplyVipTier(
  member: GuildMember,
  database: Database.Database,
  keoConfig?: {
    tier1RoleId?: string | null;
    tier2RoleId?: string | null;
    tier3RoleId?: string | null;
  },
): Promise<void> {
  if (!keoConfig) return;

  try {
    const row = database
      .prepare(
        `SELECT SUM(amount) as total FROM payments WHERE guild_id = ? AND buyer_id = ? AND status = 'confirmed'`,
      )
      .get(member.guild.id, member.id) as { total: number } | undefined;

    const totalSpent = row?.total ?? 0;

    // Mốc: Tier 3 >= 10M, Tier 2 >= 3M, Tier 1 >= 500k
    let targetRoleId: string | null | undefined = null;
    if (totalSpent >= 10_000_000) {
      targetRoleId = keoConfig.tier3RoleId;
    } else if (totalSpent >= 3_000_000) {
      targetRoleId = keoConfig.tier2RoleId;
    } else if (totalSpent >= 500_000) {
      targetRoleId = keoConfig.tier1RoleId;
    }

    if (targetRoleId && member.guild.roles.cache.has(targetRoleId)) {
      if (!member.roles.cache.has(targetRoleId)) {
        await member.roles.add(targetRoleId);
        logger.info(`Đã thăng hạng role VIP cho Lão Bản ${member.user.tag} (Total: ${totalSpent})`);
      }
    }
  } catch (err) {
    logger.warn('Lỗi khi kiểm tra thăng hạng role VIP:', { error: String(err) });
  }
}

/**
 * Tự động phát hiện khách hàng (Lão Bản) của Ticket:
 * 1. Quét channel.permissionOverwrites tìm Member thường (không phải bot, không phải thợ/staff bấm mở).
 * 2. Quét tên kênh theo định dạng ticket-%username%.
 * 3. Quét ID trong channel.topic.
 */
async function resolveCustomer(
  channel: TextChannel | undefined,
  guild: Guild,
  staffMember: GuildMember,
): Promise<{ id: string; display: string }> {
  if (!channel) {
    return { id: staffMember.id, display: staffMember.user.username };
  }

  // 1. Quét Permission Overwrites
  if (channel.permissionOverwrites?.cache) {
    for (const [id, overwrite] of channel.permissionOverwrites.cache) {
      if (
        overwrite.type === OverwriteType.Member &&
        id !== guild.client.user?.id &&
        id !== staffMember.id
      ) {
        const targetMember =
          guild.members.cache.get(id) ?? (await guild.members.fetch(id).catch(() => null));
        if (targetMember && !targetMember.user.bot) {
          return { id: targetMember.id, display: targetMember.user.username };
        }
      }
    }
  }

  // 2. Quét tên kênh theo pattern ticket-{username}
  const match = channel.name.match(/^ticket-(.+)$/i);
  if (match) {
    const rawUsername = match[1].toLowerCase();
    const members = guild.members?.cache;
    let foundMember: GuildMember | undefined = undefined;
    if (members) {
      if (typeof (members as any).find === 'function') {
        foundMember = (members as any).find(
          (m: any) => m.user?.username?.toLowerCase() === rawUsername,
        );
      } else {
        for (const m of (members as any).values()) {
          if (m.user?.username?.toLowerCase() === rawUsername) {
            foundMember = m;
            break;
          }
        }
      }
    }
    if (foundMember) {
      return { id: foundMember.id, display: foundMember.user.username };
    }
    if (typeof guild.members?.search === 'function') {
      try {
        const searched = await guild.members.search({ query: rawUsername, limit: 1 });
        const first = searched.first();
        if (first && first.user.username.toLowerCase() === rawUsername) {
          return { id: first.id, display: first.user.username };
        }
      } catch {
        // bỏ qua lỗi search
      }
    }
    return { id: staffMember.id, display: rawUsername };
  }

  // 3. Quét channel topic (nếu có lưu ID dạng số)
  if (channel.topic) {
    const matchId = channel.topic.match(/\d{17,20}/);
    if (matchId) {
      const member =
        guild.members.cache.get(matchId[0]) ??
        (await guild.members.fetch(matchId[0]).catch(() => null));
      if (member) return { id: member.id, display: member.user.username };
      return { id: matchId[0], display: matchId[0] };
    }
  }

  return { id: staffMember.id, display: staffMember.user.username };
}

/**
 * Xử lý các Button tương tác thuộc dịch vụ Kéo Lão Bản (keo:*).
 */
export async function handleKeoButton(
  interaction: ButtonInteraction,
  database?: Database.Database,
): Promise<{ handled: boolean }> {
  const customId = interaction.customId;
  if (!customId.startsWith('keo:')) {
    return { handled: false };
  }

  const parts = customId.split(':');
  const action = parts[1];
  const targetId = parts[2];

  const guild = interaction.guild;
  const member = interaction.member as GuildMember;
  if (!guild || !member) {
    await interaction.reply({
      content: 'Chỉ hoạt động trong máy chủ.',
      flags: MessageFlags.Ephemeral,
    });
    return { handled: true };
  }

  const db = (database ?? interaction.client.database) as Database.Database;
  const settingsService = getSettingsService();
  const settings = settingsService.get(guild.id);
  const keoConfig = settings.keo;
  const locale = resolveUserLocale({ locale: interaction.locale });

  // 0. Nút Đối soát / Kiểm tra lại thanh toán Subscription (keo:sub_recheck:<orderCode>)
  if (action === 'sub_recheck') {
    const orderCode = parseInt(targetId, 10);
    if (isNaN(orderCode)) {
      await interaction.reply({
        content: t('sub.recheck_invalid', undefined, locale),
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const { reconcileSubscriptionOrder } =
      await import('../subscription/subscription-reconcile.service.js');
    const res = await reconcileSubscriptionOrder(db, orderCode, interaction.client);

    if (res.success && res.result?.success) {
      const expiry = Math.floor(res.result.newExpiry / 1000);
      await interaction.editReply({
        content: t(
          'sub.recheck_paid',
          { orderCode, days: res.result.durationDays, expiry },
          locale,
        ),
      });
    } else if (res.reason === 'already_fulfilled') {
      await interaction.editReply({
        content: t('sub.recheck_already', { orderCode }, locale),
      });
    } else if (res.reason === 'still_pending') {
      await interaction.editReply({
        content: t('sub.recheck_pending', { orderCode }, locale),
      });
    } else if (res.reason === 'cancelled' || res.reason === 'expired') {
      await interaction.editReply({
        content: t('sub.recheck_cancelled', { orderCode }, locale),
      });
    } else {
      await interaction.editReply({
        content: t(
          'sub.recheck_error',
          { error: res.error || res.reason || 'network error' },
          locale,
        ),
      });
    }
    return { handled: true };
  }

  // Guard: Kiểm tra bản quyền Subscription Kéo Lão Bản của Server (ngoại trừ nút đánh giá rate)
  if (action !== 'rate') {
    const entitlement = checkSubscriptionEntitlement(db, guild.id);
    if (!entitlement.isEntitled) {
      await interaction.reply({
        content: t('keo.entitlement_blocked', undefined, locale),
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }
  }

  // 1. Mở Modal thiết lập đơn kéo
  if (action === 'open_modal') {
    const ticketChannelId = targetId;
    if (!isStaffOrMod(member, settings.rbac?.botAdminRoleId, settings.rbac?.moderatorRoleId)) {
      await interaction.reply({
        content: '🔒 Chỉ Quản Lý, Mod hoặc Thợ được phép mở đơn kéo.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    // Tự động phát hiện khách hàng mở ticket
    const channel = guild.channels.cache.get(ticketChannelId) as TextChannel;
    const resolved = await resolveCustomer(channel, guild, member);

    const modal = buildOpenOrderModal(ticketChannelId, resolved.id, resolved.display);
    await interaction.showModal(modal);
    return { handled: true };
  }

  // Lấy đơn kéo từ DB cho các action tiếp theo
  const order = getKeoOrderById(db, targetId);
  if (!order) {
    await interaction.reply({
      content: '❌ Không tìm thấy thông tin đơn kéo này.',
      flags: MessageFlags.Ephemeral,
    });
    return { handled: true };
  }

  // 2. Thợ Kéo nhận đơn
  if (action === 'claim') {
    const workerRoleId = keoConfig?.workerRoleId;
    const isWorker = workerRoleId && member.roles.cache.has(workerRoleId);
    const isAdmin = isOwnerOrAdmin(member, settings.rbac?.botAdminRoleId);

    if (!isWorker && !isAdmin) {
      await interaction.reply({
        content: '🔒 Chỉ người sở hữu vai trò Thợ Kéo mới được nhận đơn.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    // Guard: Bắt buộc server phải có cấu hình VietQR trước khi Thợ nhận đơn
    if (!settings.vietqr?.bankId || !settings.vietqr?.accountNo) {
      await interaction.reply({
        content:
          '❌ Máy chủ chưa cấu hình tài khoản nhận tiền VietQR. Vui lòng báo Chủ Server dùng `/admin` để cài đặt trước khi nhận kèo.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    const claimed = claimKeoOrder(db, order.id, interaction.user.id);
    if (!claimed) {
      await interaction.reply({
        content: '⚠️ Đơn này đã có Thợ Kéo khác nhận trước hoặc không còn khả dụng.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    // Defer update trước khi tải ảnh QR từ API bên ngoài để tránh timeout 3s
    await interaction.deferUpdate();

    // Cập nhật lại đối tượng order
    order.status = 'CLAIMED';
    order.worker_id = interaction.user.id;

    // Tải buffer ảnh VietQR để gửi file đính kèm (tránh vỡ ảnh trong Discord Components V2)
    const qrBuffer = await fetchVietQrImageBuffer({
      bankId: settings.vietqr.bankId,
      accountNo: settings.vietqr.accountNo,
      accountName: settings.vietqr.accountName ?? '',
      amount: order.amount,
      addInfo: `KEO ${order.id.slice(-6)}`,
      template: settings.vietqr.template ?? 'compact2',
    });

    const qrAttachment = qrBuffer ? [new AttachmentBuilder(qrBuffer, { name: 'vietqr.png' })] : [];

    const bankDetails = {
      bankId: settings.vietqr.bankId,
      accountNo: settings.vietqr.accountNo,
      accountName: settings.vietqr.accountName,
    };

    // Cập nhật thẻ ở Kênh Bắn Đơn
    await interaction.editReply(buildDispatchCard(order, keoConfig?.workerRoleId));

    // Cập nhật thẻ ở Kênh Ticket
    const ticketChannel = guild.channels.cache.get(order.ticket_channel_id) as TextChannel;
    if (ticketChannel && order.ticket_message_id) {
      try {
        const ticketMsg = await ticketChannel.messages.fetch(order.ticket_message_id);
        if (ticketMsg) {
          await ticketMsg.edit({
            ...buildTicketOrderCard(order, bankDetails, qrAttachment.length > 0),
            files: qrAttachment,
          });
        }
      } catch (err) {
        logger.warn('Không thể sửa message ticket khi thợ nhận:', { error: String(err) });
      }
    }

    await interaction.followUp({
      content: `🎯 Bạn đã nhận đơn kéo thành công! Vui lòng vào kênh <#${order.ticket_channel_id}> để phục vụ khách.`,
      flags: MessageFlags.Ephemeral,
    });
    return { handled: true };
  }

  // 3. Xác nhận tiền (DUY NHẤT OWNER hoặc Bot Admin)
  if (action === 'confirm_pay') {
    if (!isOwnerOrAdmin(member, settings.rbac?.botAdminRoleId)) {
      await interaction.reply({
        content: '🔒 Chỉ Chủ Server (hoặc Quản Trị Bot) mới có quyền bấm xác nhận nhận tiền.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    if (order.status !== 'CLAIMED') {
      await interaction.reply({
        content: '⚠️ Đơn hàng này chưa có thợ nhận hoặc đã được xác nhận thanh toán trước đó.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    updateKeoOrderStatus(db, order.id, 'PAID');
    order.status = 'PAID';

    // Ghi nhận vào bảng payments để tính doanh thu & bảng xếp hạng Lão Bản
    createPayment(db, {
      id: `KEO_${order.id}`,
      guild_id: guild.id,
      buyer_id: order.customer_id,
      seller_id: order.worker_id ?? interaction.user.id,
      amount: order.amount,
      description: `Dịch vụ kéo: ${order.package_name}`,
      status: 'confirmed',
      created_at: order.created_at,
      processed_at: Date.now(),
      bank_id: settings.vietqr?.bankId,
      account_no: settings.vietqr?.accountNo,
      account_name: settings.vietqr?.accountName,
    });

    // Cập nhật thẻ Ticket (ẩn QR, gỡ file đính kèm và chuyển sang trạng thái đang kéo)
    await interaction.update({
      ...buildTicketOrderCard(order, null, false),
      files: [],
    });

    // Cập nhật thẻ Kênh Bắn Đơn
    if (keoConfig?.dispatchChannelId && order.dispatch_message_id) {
      try {
        const dispatchChan = guild.channels.cache.get(keoConfig.dispatchChannelId) as TextChannel;
        if (dispatchChan) {
          const dispatchMsg = await dispatchChan.messages.fetch(order.dispatch_message_id);
          if (dispatchMsg) await dispatchMsg.edit(buildDispatchCard(order));
        }
      } catch (err) {
        logger.warn('Lỗi cập nhật tin nhắn dispatch khi duyệt tiền:', { error: String(err) });
      }
    }

    await interaction.followUp({
      content: `✅ Đã xác nhận nhận tiền **${order.amount.toLocaleString('vi-VN')} đ**! Thợ kéo <@${order.worker_id}> có thể bắt đầu.`,
    });
    return { handled: true };
  }

  // 4. Thợ Kéo báo cáo hoàn thành đơn
  if (action === 'worker_done') {
    const isAssignedWorker = order.worker_id === interaction.user.id;
    const isAdmin = isOwnerOrAdmin(member, settings.rbac?.botAdminRoleId);

    if (!isAssignedWorker && !isAdmin) {
      await interaction.reply({
        content: '🔒 Chỉ thợ kéo đảm nhận đơn này mới được bấm báo cáo xong.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    if (order.status !== 'PAID') {
      await interaction.reply({
        content: '⚠️ Đơn hàng chưa được xác nhận thanh toán hoặc đã hoàn tất trước đó.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    updateKeoOrderStatus(db, order.id, 'WORKER_DONE');
    order.status = 'WORKER_DONE';

    // Cập nhật thẻ ở Kênh Bắn Đơn
    await interaction.update(buildDispatchCard(order));

    // Cập nhật thẻ ở Kênh Ticket
    const ticketChannel = guild.channels.cache.get(order.ticket_channel_id) as TextChannel;
    if (ticketChannel && order.ticket_message_id) {
      try {
        const ticketMsg = await ticketChannel.messages.fetch(order.ticket_message_id);
        if (ticketMsg) {
          await ticketMsg.edit(buildTicketOrderCard(order));
          await ticketChannel.send({
            content: `📢 Thợ kéo <@${order.worker_id}> đã báo cáo hoàn tất đơn! Quản lý/Chủ Server vui lòng nghiệm thu và đóng đơn.`,
          });
        }
      } catch (err) {
        logger.warn('Lỗi cập nhật ticket khi thợ báo xong:', { error: String(err) });
      }
    }
    return { handled: true };
  }

  // 5. Nghiệm thu & Hoàn tất đơn
  if (action === 'complete') {
    if (!isStaffOrMod(member, settings.rbac?.botAdminRoleId, settings.rbac?.moderatorRoleId)) {
      await interaction.reply({
        content: '🔒 Chỉ Quản lý, Mod hoặc Chủ Server mới có quyền nghiệm thu hoàn tất đơn.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    if (order.status === 'COMPLETED' || order.status === 'CANCELLED') {
      await interaction.reply({
        content: '⚠️ Đơn hàng này đã được nghiệm thu hoặc hủy trước đó.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    await interaction.deferUpdate();
    updateKeoOrderStatus(db, order.id, 'COMPLETED');
    order.status = 'COMPLETED';

    // Kiểm tra và thăng hạng role Lão Bản VIP (nếu server có cài đặt)
    try {
      const customerMember = await guild.members.fetch(order.customer_id);
      if (customerMember) {
        await checkAndApplyVipTier(customerMember, db, keoConfig);
      }
    } catch {
      // Bỏ qua nếu khách đã rời server
    }

    // Cập nhật thẻ Ticket
    await interaction.editReply(buildTicketOrderCard(order));

    // Gửi thiệp cảm ơn kèm 5 nút đánh giá sao cho khách
    const ratingCard = buildRatingCard(order);
    await interaction.followUp(ratingCard);

    // Cập nhật thẻ ở Kênh Bắn Đơn
    if (keoConfig?.dispatchChannelId && order.dispatch_message_id) {
      try {
        const dispatchChan = guild.channels.cache.get(keoConfig.dispatchChannelId) as TextChannel;
        if (dispatchChan) {
          const dispatchMsg = await dispatchChan.messages.fetch(order.dispatch_message_id);
          if (dispatchMsg) await dispatchMsg.edit(buildDispatchCard(order));
        }
      } catch (err) {
        logger.warn('Lỗi cập nhật dispatch khi hoàn tất:', { error: String(err) });
      }
    }
    return { handled: true };
  }

  // 6. Đánh giá ⭐ từ khách hàng (legacy fallback cho card cũ)
  if (action === 'rate') {
    await interaction.deferReply({ flags: MessageFlags.Ephemeral });

    const stars = parseInt(parts[3] ?? '5', 10);
    const saved = saveFeedback(db, {
      tx_id: `KEO_${order.id}`,
      guild_id: guild.id,
      buyer_id: interaction.user.id,
      rating: stars,
      created_at: Date.now(),
    });

    if (!saved) {
      await interaction.editReply({
        content: 'Đơn hàng này đã được đánh giá trước đó rồi.',
      });
      return { handled: true };
    }

    // Bắn thẻ Components V2 vào Kênh Nhận Đánh Giá (nếu server đã cấu hình feedbackChannelId)
    const feedbackChannelId = settings.vietqr?.feedbackChannelId;
    if (feedbackChannelId) {
      try {
        const fbChan = guild.channels.cache.get(feedbackChannelId) as TextChannel;
        if (fbChan) {
          const buyerName =
            member.displayName || interaction.user.globalName || interaction.user.username;
          const feedbackContainer = buildCustomerFeedbackContainer({
            buyerName,
            rating: stars,
            serviceName: order.package_name,
            comment: null,
            txId: `KEO_${order.id}`,
            timestamp: Date.now(),
          });
          await fbChan.send({
            components: feedbackContainer.toJSON() as any,
            flags: MessageFlags.IsComponentsV2,
          });
        }
      } catch (fbErr) {
        logger.warn('Không thể gửi đánh giá sang kênh feedback:', { error: String(fbErr) });
      }
    }

    await interaction.editReply({
      content: `Cảm ơn bạn đã đánh giá ${stars} sao cho dịch vụ.`,
    });
    return { handled: true };
  }

  // 7. Hủy đơn
  if (action === 'cancel') {
    if (!isStaffOrMod(member, settings.rbac?.botAdminRoleId, settings.rbac?.moderatorRoleId)) {
      await interaction.reply({
        content: '🔒 Không có quyền hủy đơn.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    if (order.status === 'COMPLETED' || order.status === 'CANCELLED') {
      await interaction.reply({
        content: '⚠️ Không thể hủy đơn hàng đã hoàn tất hoặc đã hủy trước đó.',
        flags: MessageFlags.Ephemeral,
      });
      return { handled: true };
    }

    updateKeoOrderStatus(db, order.id, 'CANCELLED');
    order.status = 'CANCELLED';

    await interaction.update(buildTicketOrderCard(order));
    if (keoConfig?.dispatchChannelId && order.dispatch_message_id) {
      try {
        const dispatchChan = guild.channels.cache.get(keoConfig.dispatchChannelId) as TextChannel;
        if (dispatchChan) {
          const dispatchMsg = await dispatchChan.messages.fetch(order.dispatch_message_id);
          if (dispatchMsg) await dispatchMsg.edit(buildDispatchCard(order));
        }
      } catch (err) {
        logger.warn('Lỗi cập nhật dispatch khi hủy đơn:', { error: String(err) });
      }
    }
    return { handled: true };
  }

  return { handled: false };
}

/**
 * Xử lý Submit Modal tạo đơn kéo (keo_modal:create:*).
 */
export async function handleKeoModal(
  interaction: ModalSubmitInteraction,
  database?: Database.Database,
): Promise<{ handled: boolean }> {
  const customId = interaction.customId;
  if (!customId.startsWith('keo_modal:create:')) {
    return { handled: false };
  }

  const parts = customId.split(':');
  const ticketChannelId = parts[2];
  const customerId = parts[3];

  const guild = interaction.guild;
  if (!guild) {
    await interaction.reply({
      content: 'Chỉ hoạt động trong máy chủ.',
      flags: MessageFlags.Ephemeral,
    });
    return { handled: true };
  }

  const db = (database ?? interaction.client.database) as Database.Database;
  const settingsService = getSettingsService();
  const settings = settingsService.get(guild.id);
  const keoConfig = settings.keo;

  if (!keoConfig?.dispatchChannelId) {
    await interaction.reply({
      content:
        '❌ Máy chủ chưa thiết lập **Kênh Bắn Kèo**. Vui lòng vào `/admin` để cài đặt trước.',
      flags: MessageFlags.Ephemeral,
    });
    return { handled: true };
  }

  // Xử lý xác định Lão Bản từ ô nhập trong Modal
  let finalCustomerId = customerId;
  const customerInput = interaction.fields.getTextInputValue('customer_input')?.trim();
  if (customerInput) {
    if (/^\d{17,20}$/.test(customerInput)) {
      finalCustomerId = customerInput;
    } else {
      const cleanUsername = customerInput.replace(/^@/, '').toLowerCase();
      const members = guild.members?.cache;
      let matched: GuildMember | undefined = undefined;
      if (members) {
        if (typeof (members as any).find === 'function') {
          matched = (members as any).find(
            (m: any) => m.user?.username?.toLowerCase() === cleanUsername,
          );
        } else {
          for (const m of (members as any).values()) {
            if (m.user?.username?.toLowerCase() === cleanUsername) {
              matched = m;
              break;
            }
          }
        }
      }
      if (matched) {
        finalCustomerId = matched.id;
      }
    }
  }

  const packageName = interaction.fields.getTextInputValue('package_name').trim();
  const rawAmount = interaction.fields.getTextInputValue('amount').replace(/[^\d]/g, '');
  const note = interaction.fields.getTextInputValue('note')?.trim() || null;

  const amount = parseInt(rawAmount, 10);
  if (!amount || isNaN(amount) || amount <= 0) {
    await interaction.reply({
      content: '❌ Số tiền không hợp lệ. Vui lòng nhập số tiền nguyên dương (VD: 300000).',
      flags: MessageFlags.Ephemeral,
    });
    return { handled: true };
  }

  // Hậu tố ngẫu nhiên bằng CSPRNG (32 bit) thay Math.random để giảm va chạm khóa chính khi 2 đơn cùng mili giây
  const orderId = `${Date.now().toString(36)}${randomBytes(4).toString('hex')}`.toUpperCase();
  const now = Date.now();

  const newOrder: KeoOrderRecord = {
    id: orderId,
    guild_id: guild.id,
    ticket_channel_id: ticketChannelId,
    customer_id: finalCustomerId,
    package_name: packageName,
    amount,
    note,
    worker_id: null,
    status: 'OPEN',
    dispatch_message_id: null,
    ticket_message_id: null,
    created_at: now,
    updated_at: now,
  };

  createKeoOrder(db, newOrder);

  // 1. Bắn đơn sang Kênh Bắn Đơn
  let dispatchMsgId: string | null = null;
  const dispatchChannel = guild.channels.cache.get(keoConfig.dispatchChannelId) as TextChannel;
  if (dispatchChannel) {
    try {
      // Gửi thông báo ping vai trò Thợ Kéo (tin nhắn riêng để kích hoạt âm thanh / thông báo push)
      if (keoConfig.workerRoleId) {
        await dispatchChannel
          .send({
            content: `<@&${keoConfig.workerRoleId}> 🎯 **Có đơn kéo mới cần thợ nhận ngay!**`,
          })
          .catch((err) =>
            logger.warn('Không thể gửi tin nhắn ping thợ kéo:', { error: String(err) }),
          );
      }

      // Thẻ V2 thuần túy không chứa trường content (tránh DiscordAPIError 50035)
      const dispatchMsg = await dispatchChannel.send(
        buildDispatchCard(newOrder, keoConfig.workerRoleId),
      );
      dispatchMsgId = dispatchMsg.id;
    } catch (err) {
      logger.error('Không thể gửi thẻ vào Kênh Bắn Đơn:', { error: String(err) });
    }
  }

  // 2. Phản hồi vào Kênh Ticket tạo Living Order Card (không dùng fetchReply: true đã deprecated)
  const ticketCard = buildTicketOrderCard(newOrder);
  await interaction.reply(ticketCard);
  const ticketMsg = await interaction.fetchReply();

  // Lưu message IDs vào DB
  updateKeoMessageIds(db, orderId, dispatchMsgId, ticketMsg.id);

  return { handled: true };
}
