/**
 * Unit tests cho df-link.command.ts — /df-link slash command.
 *
 * Subcommands: start, status, unlink.
 */

jest.mock('discord.js', () => ({
  MessageFlags: { IsComponentsV2: 65536, Ephemeral: 64 },
  AttachmentBuilder: class {
    constructor(
      public attachment: any,
      public data?: any,
    ) {}
  },
  ActionRowBuilder: class {
    constructor() {
      this._components = [];
    }
    addComponents(...c: any[]) {
      this._components = c;
      return this;
    }
    toJSON() {
      return { type: 1, components: this._components.map((c: any) => c.toJSON()) };
    }
  },
  ButtonBuilder: class {
    constructor() {
      this._data = {};
    }
    setCustomId(v: string) {
      this._data.customId = v;
      return this;
    }
    setLabel(v: string) {
      this._data.label = v;
      return this;
    }
    setStyle(v: any) {
      this._data.style = v;
      return this;
    }
    setURL(v: string) {
      this._data.url = v;
      return this;
    }
    toJSON() {
      return {
        type: 2,
        custom_id: this._data.customId,
        label: this._data.label,
        style: this._data.style,
        url: this._data.url,
      };
    }
  },
  ButtonStyle: { Primary: 1, Secondary: 2, Link: 5 },
  SlashCommandBuilder: class {
    setName() {
      return this;
    }
    setDescription() {
      return this;
    }
    addSubcommand(fn: (sub: any) => any) {
      const sub: any = {
        setName() {
          return this;
        },
        setDescription() {
          return this;
        },
        addStringOption(cb: any) {
          const opt: any = {
            setName() {
              return this;
            },
            setDescription() {
              return this;
            },
            setRequired() {
              return this;
            },
          };
          cb(opt);
          return this;
        },
      };
      fn(sub);
      return this;
    }
  },
}));

jest.mock('better-sqlite3', () => {
  return jest.fn().mockImplementation(() => ({
    prepare: jest.fn(() => ({
      get: jest.fn(),
      run: jest.fn().mockReturnValue({ changes: 0, lastInsertRowid: 1 }),
    })),
    exec: jest.fn(),
    close: jest.fn(),
  }));
});

jest.mock('../../src/services/df-claim-store.js', () => ({
  generateCode: jest.fn(() => 'ABC123'),
}));

jest.mock('../../src/database/df.token.db.js', () => ({
  saveDfToken: jest.fn(),
  getDfToken: jest.fn(),
}));

jest.mock('../../src/database/df-binding.db.js', () => ({
  getActiveBinding: jest.fn(),
  revokeBinding: jest.fn(),
}));

jest.mock('../../src/utils/df-token.utils.js', () => ({
  resolveUserDfToken: jest.fn(),
}));

jest.mock('../../src/services/deltaforce.api.js', () => ({
  validateToken: jest.fn(),
}));

jest.mock('../../src/utils/container.utils.js', () => ({
  buildErrorContainer: jest.fn((msg) => ({
    components: [{ type: 17, components: [{ type: 10, content: msg }] }],
    flags: 65536,
    files: [],
    toJSON() {
      return this.components;
    },
  })),
  buildInfoContainer: jest.fn((msg) => ({
    components: [{ type: 17, components: [{ type: 10, content: msg }] }],
    flags: 65536,
    files: [],
    toJSON() {
      return this.components;
    },
  })),
  buildSuccessContainer: jest.fn((msg) => ({
    components: [{ type: 17, components: [{ type: 10, content: msg }] }],
    flags: 65536,
    files: [],
    toJSON() {
      return this.components;
    },
  })),
}));

import { execute, handleLinkButton } from '../../src/features/delta-force/link.handler.js';
import { generateCode } from '../../src/services/df-claim-store.js';
import { saveDfToken } from '../../src/database/df.token.db.js';
import { getActiveBinding } from '../../src/database/df-binding.db.js';
import { resolveUserDfToken } from '../../src/utils/df-token.utils.js';
import { validateToken } from '../../src/services/deltaforce.api.js';
import { MessageFlags } from 'discord.js';

describe('df-link.command', () => {
  const mockDb: any = { prepare: jest.fn(() => ({ get: jest.fn(), run: jest.fn() })) };
  const mockReply = jest.fn().mockResolvedValue(undefined);
  const mockDmSend = jest.fn().mockResolvedValue(undefined);
  const mockCreateDm = jest.fn().mockResolvedValue({ send: mockDmSend });

  function createMockInteraction(overrides: any = {}): any {
    return {
      guild: { id: '111' },
      user: { id: '222', createDM: mockCreateDm },
      reply: mockReply,
      followUp: jest.fn().mockResolvedValue(undefined),
      editReply: jest.fn().mockResolvedValue(undefined),
      // Mô phỏng Discord: sau deferReply thì interaction.deferred = true
      deferReply: jest.fn(async function (this: any) {
        this.deferred = true;
      }),
      options: {
        getSubcommand: jest.fn(() => 'start'),
        getString: jest.fn(),
      },
      replied: false,
      deferred: false,
      ...overrides,
    };
  }

  beforeEach(() => {
    jest.clearAllMocks();
    (generateCode as jest.Mock).mockReturnValue('ABC123');
    (getActiveBinding as jest.Mock).mockReturnValue(undefined);
    (saveDfToken as jest.Mock).mockReturnValue(true);
    (resolveUserDfToken as jest.Mock).mockReturnValue(null);
    (validateToken as jest.Mock).mockResolvedValue(true);
  });

  describe('guild check', () => {
    it('nên trả về error khi không có guild', async () => {
      const interaction = createMockInteraction({ guild: null });
      await execute(interaction, mockDb);
      expect(mockReply).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.stringContaining('server'),
          flags: MessageFlags.Ephemeral,
        }),
      );
    });
  });

  describe('subcommand: start', () => {
    it('nên hiển thị Bước 1/2 bắt buộc đăng nhập Garena trước khi cấp mã và nút tải tiện ích', async () => {
      const interaction = createMockInteraction();
      await execute(interaction, mockDb);

      expect(generateCode).not.toHaveBeenCalled();
      expect(mockCreateDm).not.toHaveBeenCalled();
      expect(mockDmSend).not.toHaveBeenCalled();
      expect(mockReply).toHaveBeenCalled();
    });

    it('nên reply chứa Gate đăng nhập Garena trước và 2 action rows buttons trực quan, không spam file zip followUp', async () => {
      const interaction = createMockInteraction();
      await execute(interaction, mockDb);

      expect(interaction.followUp).not.toHaveBeenCalled();

      const replyCall = mockReply.mock.calls[0];
      expect(replyCall[0].components).toBeDefined();
      expect(replyCall[0].components).toHaveLength(3); // Container + 2 ActionRows

      const infoComp = replyCall[0].components[0];
      expect(infoComp.type).toBe(17); // Container
      expect(replyCall[0].components[1].type).toBe(1); // ActionRow 1
      expect(replyCall[0].components[2].type).toBe(1); // ActionRow 2

      const textDisplay = infoComp.components?.find((c: any) => c.content?.includes('Bước 1/2'));
      expect(textDisplay).toBeDefined();
      expect(textDisplay?.content).toContain('Đăng nhập Garena trước khi tải tiện ích');
      expect(textDisplay?.content).toContain('tiện ích chưa hề có trên trình duyệt');

      // Row 1: Mở cổng Garena + Nút xác nhận đã đăng nhập (chưa hiện nút tải extension)
      const buttons1 = replyCall[0].components[1].components;
      expect(buttons1).toHaveLength(2);
      expect(buttons1[0].url).toContain('playdeltaforce.com');
      expect(buttons1[1].custom_id).toBe('df_link:logged_in:222:vi');

      // Row 2: Có an toàn không, Hỗ trợ
      const buttons2 = replyCall[0].components[2].components;
      expect(buttons2).toHaveLength(2);
      expect(buttons2[0].custom_id).toBe('df_link:safety:222:vi');
      expect(buttons2[1].url).toContain('discord.gg');
    });

    it('khi bấm nút "✅ Tôi đã đăng nhập xong" (logged_in) mới sinh mã liên kết và hiện nút tải tiện ích', async () => {
      const btnInteraction = {
        customId: 'df_link:logged_in:222:vi',
        user: { id: '222' },
        locale: 'vi',
        reply: jest.fn(),
        update: jest.fn(),
      } as any;

      const res = await handleLinkButton(btnInteraction, mockDb);
      expect(res.handled).toBe(true);
      expect(generateCode).toHaveBeenCalledWith(mockDb, '222');
      expect(btnInteraction.update).toHaveBeenCalled();

      const updateCall = btnInteraction.update.mock.calls[0][0];
      const infoComp = updateCall.components[0];
      const textDisplay = infoComp.components?.find((c: any) => c.content?.includes('ABC123'));
      expect(textDisplay?.content).toContain('ABC123');
      expect(textDisplay?.content).toContain('Đăng nhập Garena trước');
      expect(textDisplay?.content).toContain('Cài tiện ích DF Toolbox');

      const buttons1 = updateCall.components[1].components;
      expect(buttons1).toHaveLength(3);
      expect(buttons1[1].custom_id).toBe('df_help:dl:222:vi');
      expect(buttons1[2].custom_id).toBe('df_link:refresh:222:vi');
    });

    it('hỗ trợ song ngữ English khi interaction có locale en-US và mở khóa Bước 2 tiếng Anh', async () => {
      const interaction = createMockInteraction({ locale: 'en-US' });
      await execute(interaction, mockDb);

      const replyCall = mockReply.mock.calls[0];
      const infoComp = replyCall[0].components[0];
      const textDisplay = infoComp.components?.find((c: any) => c.content?.includes('Step 1/2'));
      expect(textDisplay?.content).toContain('Log in to Garena before downloading');

      const buttons1 = replyCall[0].components[1].components;
      expect(buttons1[0].label).toBe('🌐 1. Open Garena & Log In');
      expect(buttons1[1].custom_id).toBe('df_link:logged_in:222:en');
      expect(buttons1[1].label).toBe('✅ I’ve logged in');

      // Mở khóa sang Bước 2 tiếng Anh
      const btnEn = {
        customId: 'df_link:logged_in:222:en',
        user: { id: '222' },
        locale: 'en-US',
        reply: jest.fn(),
        update: jest.fn(),
      } as any;
      await handleLinkButton(btnEn, mockDb);
      const step2 = btnEn.update.mock.calls[0][0];
      expect(step2.components[1].components[1].label).toBe('📥 2. Download Extension');
      expect(step2.components[2].components[1].label).toBe('🛡️ Is It Safe?');
    });
  });

  describe('subcommand: status', () => {
    it('nên hiển thị binding khi đã link', async () => {
      (getActiveBinding as jest.Mock).mockReturnValue({
        openid: 'abcdef1234567890',
        status: 'active',
        last_ok_at: '2026-08-03 10:00:00',
      });
      (resolveUserDfToken as jest.Mock).mockReturnValue({ openid: 'abcdef1234567890', token: 't' });

      const interaction = createMockInteraction({
        options: { getSubcommand: jest.fn(() => 'status') },
      });
      await execute(interaction, mockDb);

      expect(validateToken).toHaveBeenCalled();
      const replyCall = interaction.editReply.mock.calls[0];
      expect(JSON.stringify(replyCall[0].components)).toContain('Đã liên kết tài khoản');
    });

    it('token đã hết hạn: KHÔNG báo "đã liên kết", chuyển sang luồng liên kết lại kèm cảnh báo', async () => {
      (getActiveBinding as jest.Mock).mockReturnValue({ openid: 'abcdef1234567890', status: 'active' });
      (resolveUserDfToken as jest.Mock).mockReturnValue({ openid: 'abcdef1234567890', token: 'old' });
      (validateToken as jest.Mock).mockResolvedValue(false);

      const interaction = createMockInteraction();
      await execute(interaction, mockDb);

      const text = JSON.stringify(interaction.editReply.mock.calls[0][0].components);
      expect(text).not.toContain('Đã liên kết tài khoản');
      expect(text).toContain('hết hạn');
      expect(text).toContain('df_link:logged_in:222:vi'); // vẫn có nút mở khóa mã mới
    });

    it('binding không giải mã được (token null): vào luồng liên kết lại, không gọi validateToken', async () => {
      (getActiveBinding as jest.Mock).mockReturnValue({ openid: 'abcdef1234567890', status: 'active' });
      (resolveUserDfToken as jest.Mock).mockReturnValue(null);

      const interaction = createMockInteraction();
      await execute(interaction, mockDb);

      expect(validateToken).not.toHaveBeenCalled();
      expect(JSON.stringify(mockReply.mock.calls[0][0].components)).toContain(
        'df_link:logged_in:222:vi',
      );
    });

    it('nên hiển thị thông báo chưa link', async () => {
      const interaction = createMockInteraction({
        options: { getSubcommand: jest.fn(() => 'status') },
      });
      await execute(interaction, mockDb);

      expect(mockReply).toHaveBeenCalled();
    });

    it('nên fallback legacy token khi không có binding', async () => {
      const { getDfToken } = require('../../src/database/df.token.db.js');
      (getDfToken as jest.Mock).mockReturnValue({
        openid: 'legacy123',
        linked_at: '2026-08-01 00:00:00',
      });
      (resolveUserDfToken as jest.Mock).mockReturnValue({ openid: 'legacy123', token: 't' });

      const interaction = createMockInteraction({
        options: { getSubcommand: jest.fn(() => 'status') },
      });
      await execute(interaction, mockDb);

      expect(interaction.editReply).toHaveBeenCalled();
    });
  });

  describe('handleLinkButton', () => {
    it('bỏ qua button không thuộc prefix df_link:', async () => {
      const interaction = { customId: 'other_prefix:test' } as any;
      const res = await handleLinkButton(interaction, mockDb);
      expect(res.handled).toBe(false);
    });

    it('chặn người dùng khác thao tác trên bảng liên kết (User Isolation Guard)', async () => {
      const mockBtnReply = jest.fn();
      const interaction = {
        customId: 'df_link:refresh:otherUser:vi',
        user: { id: 'currentUser' },
        reply: mockBtnReply,
      } as any;

      const res = await handleLinkButton(interaction, mockDb);
      expect(res.handled).toBe(true);
      expect(mockBtnReply).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.stringContaining('không thể thao tác trên bảng liên kết của người khác'),
          flags: 64,
        }),
      );
    });

    it('xử lý nút refresh: tạo mã mới và cập nhật components', async () => {
      (generateCode as jest.Mock).mockReturnValue('NEW999');
      const mockBtnUpdate = jest.fn();
      const interaction = {
        customId: 'df_link:refresh:freshUser1:vi',
        user: { id: 'freshUser1' },
        update: mockBtnUpdate,
      } as any;

      const res = await handleLinkButton(interaction, mockDb);
      expect(res.handled).toBe(true);
      expect(generateCode).toHaveBeenCalledWith(mockDb, 'freshUser1');
      expect(mockBtnUpdate).toHaveBeenCalled();
      const updateCall = mockBtnUpdate.mock.calls[0];
      expect(updateCall[0].components).toHaveLength(3);
    });

    it('chặn spam nút refresh khi chưa hết cooldown 5 giây (Rate Limit)', async () => {
      const mockBtnUpdate = jest.fn();
      const mockBtnReply = jest.fn();
      const interaction1 = {
        customId: 'df_link:refresh:spamUser:vi',
        user: { id: 'spamUser' },
        update: mockBtnUpdate,
      } as any;

      await handleLinkButton(interaction1, mockDb);

      const interaction2 = {
        customId: 'df_link:refresh:spamUser:vi',
        user: { id: 'spamUser' },
        reply: mockBtnReply,
      } as any;

      const res = await handleLinkButton(interaction2, mockDb);
      expect(res.handled).toBe(true);
      expect(mockBtnReply).toHaveBeenCalledWith(
        expect.objectContaining({
          content: expect.stringContaining('Vui lòng đợi'),
          flags: 64,
        }),
      );
    });

    it('xử lý nút mobile: reply hướng dẫn điện thoại chứa Orion Browser và Kiwi Browser', async () => {
      const mockBtnReply = jest.fn();
      const interaction = {
        customId: 'df_link:mobile:222:vi',
        user: { id: '222' },
        reply: mockBtnReply,
      } as any;

      const res = await handleLinkButton(interaction, mockDb);
      expect(res.handled).toBe(true);
      expect(mockBtnReply).toHaveBeenCalled();
      const replyCall = mockBtnReply.mock.calls[0];
      expect(replyCall[0].content).toContain('Orion Browser');
      expect(replyCall[0].content).toContain('Kiwi Browser');
      expect(replyCall[0].flags).toBe(64);
    });

    it('xử lý nút safety: reply giải thích an toàn minh bạch', async () => {
      const mockBtnReply = jest.fn();
      const interaction = {
        customId: 'df_link:safety:222:vi',
        user: { id: '222' },
        reply: mockBtnReply,
      } as any;

      const res = await handleLinkButton(interaction, mockDb);
      expect(res.handled).toBe(true);
      expect(mockBtnReply).toHaveBeenCalled();
      const replyCall = mockBtnReply.mock.calls[0];
      expect(replyCall[0].content).toContain('DF Toolbox Có An Toàn Không?');
      expect(replyCall[0].content).toContain('/df unlink');
      expect(replyCall[0].flags).toBe(64);
    });
  });
});
