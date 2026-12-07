/**
 * Khung giao diện dùng chung cho mọi màn /admin (Container V2).
 * Gom các mảnh dựng lặp lại (container có viền màu, nút, select) về một chỗ
 * để từng màn chỉ còn mô tả nội dung.
 */
import {
  AttachmentBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelSelectMenuBuilder,
  ChannelType,
  ComponentType,
  MessageFlags,
  RoleSelectMenuBuilder,
} from 'discord.js';
import type {
  APIComponentInContainer,
  APIContainerComponent,
  APIMessageTopLevelComponent,
} from 'discord-api-types/v10';
import { COLORS } from '../../config/container.variables.js';
import { ComponentsPayload, toComponentsV2 } from '../../utils/container.utils.js';

/** Một màn /admin: components + flags (+ files đính kèm nếu có). Thay cho các kiểu object rời rạc ở từng màn. */
export interface AdminView {
  components: ComponentsPayload;
  flags: number;
  files?: AttachmentBuilder[];
}

/** Khung Container chung: viền màu `accent_color` nằm ở cấp Container (Separator không có trường này). */
export function adminContainer(components: APIComponentInContainer[]): APIContainerComponent {
  return { type: ComponentType.Container, accent_color: COLORS.DF, components };
}

/** Màn thông tin chuẩn: tiêu đề, đường ngăn cách, mô tả. */
export function adminInfoContainer(title: string, desc: string): APIContainerComponent {
  return adminContainer([
    { type: ComponentType.TextDisplay, content: title },
    { type: ComponentType.Separator },
    { type: ComponentType.TextDisplay, content: desc },
  ]);
}

/** Đóng gói các top-level component thành một màn /admin chuẩn Components V2. */
export function adminView(...components: readonly APIMessageTopLevelComponent[]): AdminView {
  return { components: toComponentsV2(components), flags: MessageFlags.IsComponentsV2 };
}

/** Nút chuẩn của /admin. `disabled` chỉ được set khi truyền vào (giữ nguyên JSON cũ khi bỏ trống). */
export function adminButton(
  customId: string,
  label: string,
  style: ButtonStyle,
  disabled?: boolean,
): ButtonBuilder {
  const button = new ButtonBuilder().setCustomId(customId).setLabel(label).setStyle(style);
  return disabled === undefined ? button : button.setDisabled(disabled);
}

/** Select chọn 1 kênh văn bản / thông báo. */
export function adminChannelSelect(
  customId: string,
  placeholder: string,
): ChannelSelectMenuBuilder {
  return new ChannelSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder(placeholder)
    .setChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
    .setMinValues(1)
    .setMaxValues(1);
}

/** Select chọn 1 vai trò. */
export function adminRoleSelect(customId: string, placeholder: string): RoleSelectMenuBuilder {
  return new RoleSelectMenuBuilder()
    .setCustomId(customId)
    .setPlaceholder(placeholder)
    .setMinValues(1)
    .setMaxValues(1);
}
