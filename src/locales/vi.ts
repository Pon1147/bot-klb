/**
 * Từ điển ngôn ngữ Tiếng Việt (Default Ground Truth).
 * Khai báo dạng TypeScript const object để đảm bảo 100% type-safety và zero file copy overhead.
 */

export const VI_LOCALE = {
  // ─── Help Center Headers & Intent Prose ───
  help: {
    title: 'Trung Tâm Trợ Giúp — Bot Delta',
    page_indicator: 'Trang {current} / {total}',
    footer:
      '> **Bot Delta v{botVersion}** • **DF Toolbox v{extVersion}** • Tác giả: **Pon1147** • [Hỗ trợ]({supportUrl})',
    user_isolation_error: 'Bạn không thể điều khiển menu trợ giúp của người khác.',

    // Option Labels for Select Menu
    options: {
      overview_label: '1. Tổng quan & Bắt đầu',
      overview_desc: 'Giới thiệu Bot Delta, hướng dẫn dùng bot và tiện ích',
      stats_label: '2. Hồ sơ chiến đấu',
      stats_desc: 'Chỉ số cá nhân, K/D, lịch sử, soi trận và kho đồ đỏ',
      tactics_label: '3. Tác chiến & Vũ khí',
      tactics_desc: 'Bản đồ 3D, build súng meta, mật mã két sắt và giá chợ',
      link_label: '4. Tiện ích & Liên kết',
      link_desc: 'Liên kết tài khoản HQ và đổi mã quà tặng Garena',
      payment_label: '5. Thanh toán & Quyên góp',
      payment_desc: 'Tạo mã QR thanh toán VietQR, nạp tiền và ủng hộ bot',
      admin_label: '6. Quản trị máy chủ',
      admin_desc: 'Cấu hình RBAC, VietQR workflow, tự động đăng bài & thông báo',
    },

    // Page Specific Written Prose
    pages: {
      1: {
        heading: '# Trung Tâm Trợ Giúp — Bot Delta',
        intro:
          '**Bot Delta** là trợ lý Discord dành cho người chơi **Delta Force (Server Garena)**.\nBot tự động đổi giữa Tiếng Việt và English theo ngôn ngữ Discord của bạn.',
        step_title: '### 3 Bước khởi đầu cho tân binh:',
        step_1: '1. **`/df link`**: Nhận mã định danh & cài đặt tiện ích mở rộng **DF Toolbox**.',
        step_2:
          '2. **`/df stats`**: Tra cứu thẻ căn cước chiến binh (K/D, tỉ lệ sống sót, rank, số trận).',
        step_3: '3. **`/df code show`**: Lấy ngay bảng mật mã két sắt 6 bản đồ hôm nay.',
        nav_title: '### Hướng dẫn điều hướng:',
        nav_1: '• Chọn nhóm chức năng qua **Menu thả xuống** bên dưới.',
        nav_2: '• Dùng các nút **[ Trước ]** / **[ Sau ]** để chuyển từng trang.',
        nav_3: '• Bấm **[ Tải tiện ích ]** để nhận trực tiếp file cài đặt DF Toolbox.',
      },
      2: {
        heading: '# Hồ Sơ Chiến Đấu & Thống Kê Cá Nhân',
        note: '*Lưu ý: Bạn cần liên kết tài khoản qua `/df link` để bot đọc dữ liệu cá nhân từ Delta Force HQ.*',
      },
      3: {
        heading: '# Tác Chiến, Bản Đồ & Vũ Khí Meta',
        note: '',
      },
      4: {
        heading: '# Tiện Ích DF Toolbox & Liên Kết Tài Khoản',
        intro:
          '**DF Toolbox** là tiện ích mở rộng trên Chrome giúp liên kết tài khoản game và tự động nhập danh sách giftcode.',
        features_title: '### Tiện ích này làm gì:',
        feature_1: '• Tự động nhập danh sách giftcode Garena tân thủ có sẵn.',
        feature_2:
          '• Chỉ gửi phiên đăng nhập khi bạn chủ động bấm xác nhận; không đụng tới mật khẩu hay OTP.',
        feature_3: '• Lấy dữ liệu thống kê, lịch sử trận và kho đồ đỏ trực tiếp khi bạn gõ lệnh.',
        install_title: '### Cách cài đặt an toàn (PC, hoặc Orion iOS / Kiwi Android):',
        install_1:
          '1. **Đăng nhập Garena trước:** Mở trang Delta Force HQ và đăng nhập xong xuôi trước khi cài tiện ích.',
        install_2:
          '2. Bấm nút **[ Tải tiện ích ]** bên dưới để tải file `DF-Extension.zip` và giải nén.',
        install_3: '3. Mở Chrome/Edge -> vào `chrome://extensions/` -> bật **Developer mode**.',
        install_4: '4. Chọn **Load unpacked** -> chọn thư mục vừa giải nén để hoàn tất.',
      },
      5: {
        heading: '# Thanh Toán VietQR & Quyên Góp (Donate)',
        intro:
          'Hệ thống hỗ trợ tạo mã QR thanh toán chuẩn VietQR (NAPAS 247) và quyên góp tự động qua cổng PayOS.',
        vietqr_title: '### Dành cho Khách hàng & Giao dịch:',
        donate_title: '### Quyên góp duy trì Bot (Donate):',
        donate_desc:
          '• Sử dụng lệnh `/donate [amount]` để tạo link thanh toán PayOS ủng hộ chi phí duy trì server bot.',
      },
      6: {
        heading: '# Quản Trị Máy Chủ & Điều Hành Bot',
        intro:
          'Các lệnh cấu hình dành riêng cho **Server Owner**, **Administrator** và **Moderator** được ủy quyền.',
      },
    },
  },

  // ─── Descriptions & Examples for End-User Commands ───
  commands: {
    'df.stats': {
      desc: 'Xuất thẻ căn cước chiến binh (K/D, tỉ lệ rút quân, cấp bậc, số trận) & menu đổi mùa giải.',
      example: '/df stats season:s4 player:123456789012345678',
    },
    'df.daily': {
      desc: 'Báo cáo tổng hợp hiệu suất tác chiến trong ngày hôm nay.',
      example: '/df daily',
    },
    'df.history': {
      desc: 'Xem lịch sử 1–20 trận gần nhất (operator, map, kết quả rút quân).',
      example: '/df history limit:10',
    },
    'df.match': {
      desc: 'Soi chi tiết kết quả 1 trận cụ thể (kèm gợi ý tự động 5 trận gần nhất).',
      example: '/df match match_id:1234567890',
    },
    'df.vault': {
      desc: 'Sảnh Triển Lãm Đồ Đỏ — Kho báu vật phẩm quý hiếm đã rút quân an toàn & tổng định giá.',
      example: '/df vault',
    },
    'df.map': {
      desc: 'Cẩm nang bản đồ, soi két sắt, lối rút quân & liên kết mô phỏng 3D tại deltaforcetools.gg.',
      example: '/df map map_name:zero_dam',
    },
    'df.build': {
      desc: 'Thư viện build súng meta Garena, lọc theo chế độ/loại súng & copy mã 1-chạm.',
      example: '/df build weapon:m4a1 mode:havoc',
    },
    'df.giftcode': {
      desc: 'Nhận danh sách mã giftcode tân thủ và tiện ích tự động nhận quà.',
      example: '/df giftcode',
    },
    'df.code.show': {
      desc: 'Bảng mật mã két sắt 6 bản đồ hôm nay (tự động cập nhật mỗi sáng).',
      example: '/df code show page:1',
    },
    'df.code.status': {
      desc: 'Kiểm tra trạng thái cập nhật mật mã két sắt hôm nay.',
      example: '/df code status',
    },
    'df.market': {
      desc: 'Tra cứu giá nguyên liệu thị trường và lãi chế tạo tại xưởng từ Delta Force HQ.',
      example: '/df market item:titanium',
    },
    'df.workshop': {
      desc: 'Xem khuyến nghị sản xuất tối ưu tại Xưởng Căn Cứ Ngầm.',
      example: '/df workshop',
    },
    'df.link': {
      desc: 'Liên kết tài khoản Delta Force HQ và nhận tiện ích mở rộng DF Toolbox.',
      example: '/df link',
    },
    'df.unlink': {
      desc: 'Hủy liên kết tài khoản Delta Force HQ khỏi tài khoản Discord của bạn.',
      example: '/df unlink',
    },
    'df.help': {
      desc: 'Hiển thị cẩm nang hướng dẫn sử dụng Bot Delta toàn tập.',
      example: '/df help',
    },
    team: {
      desc: 'Đăng tin tuyển hoặc tìm squad leo rank theo map, chế độ & điều phối voice chat tự động.',
      example: '/team',
    },
    'pay.create': {
      desc: 'Tạo mã QR thanh toán VietQR chuyển khoản ngân hàng tự động.',
      example: '/pay create amount:50000 description:DonHangDichVu',
    },
    'pay.history': {
      desc: 'Xem lịch sử các giao dịch thanh toán VietQR của bạn trong máy chủ.',
      example: '/pay history',
    },
    'pay.top': {
      desc: 'Xem bảng xếp hạng top thành viên ủng hộ / chi tiêu nhiều nhất trong máy chủ.',
      example: '/pay top',
    },
    donate: {
      desc: 'Tạo link thanh toán PayOS ủng hộ nhà phát triển duy trì bot.',
      example: '/donate amount:20000',
    },

    // ─── Lệnh Quản Trị & Cấu Hình Máy Chủ (BM-01 & BM-02) ───
    'config.roles.set': {
      desc: 'Thiết lập vai trò quản trị phân quyền RBAC (Admin, Mod, Member).',
      example: '/config roles set role_type:bot_admin role:@AdminRole',
    },
    'config.roles.view': {
      desc: 'Xem cấu hình phân quyền vai trò hiện tại của máy chủ.',
      example: '/config roles view',
    },

    'config.welcome.setchannel': {
      desc: 'Chọn kênh gửi tin nhắn chào mừng thành viên mới.',
      example: '/config welcome setchannel channel:#welcome',
    },
    'config.welcome.setrole': {
      desc: 'Chọn role tự động cấp cho thành viên mới khi vào máy chủ.',
      example: '/config welcome setrole role:@Member',
    },
    'config.welcome.toggle': {
      desc: 'Bật hoặc tắt hệ thống chào mừng thành viên mới.',
      example: '/config welcome toggle enabled:true',
    },
    'config.welcome.status': {
      desc: 'Xem trạng thái cấu hình hệ thống chào mừng hiện tại.',
      example: '/config welcome status',
    },
    'config.welcome.test': {
      desc: 'Gửi tin nhắn chào mừng thử nghiệm để kiểm tra giao diện.',
      example: '/config welcome test',
    },

    'config.leave.setchannel': {
      desc: 'Chọn kênh gửi thông báo khi thành viên rời máy chủ.',
      example: '/config leave setchannel channel:#farewell',
    },
    'config.leave.toggle': {
      desc: 'Bật hoặc tắt hệ thống thông báo thành viên rời máy chủ.',
      example: '/config leave toggle enabled:true',
    },
    'config.leave.status': {
      desc: 'Xem trạng thái cấu hình thông báo thành viên rời máy chủ.',
      example: '/config leave status',
    },
    'config.leave.test': {
      desc: 'Gửi tin nhắn thông báo rời máy chủ thử nghiệm để xem trước.',
      example: '/config leave test',
    },

    'config.booster.setchannel': {
      desc: 'Chọn kênh gửi tin nhắn cảm ơn khi có thành viên Boost máy chủ.',
      example: '/config booster setchannel channel:#boosters',
    },
    'config.booster.setrole': {
      desc: 'Chọn role dành riêng cho Server Booster.',
      example: '/config booster setrole role:@BoosterRole',
    },
    'config.booster.toggle': {
      desc: 'Bật hoặc tắt hệ thống thông báo cảm ơn Server Booster.',
      example: '/config booster toggle enabled:true',
    },
    'config.booster.status': {
      desc: 'Xem trạng thái cấu hình cảm ơn Server Booster hiện tại.',
      example: '/config booster status',
    },
    'config.booster.test': {
      desc: 'Gửi tin nhắn cảm ơn Booster thử nghiệm để xem trước giao diện.',
      example: '/config booster test',
    },

    'config.container.edit': {
      desc: 'Chỉnh sửa giao diện tin nhắn Container V2 của máy chủ tương tác.',
      example: '/config container edit type:welcome',
    },
    'config.container.reset': {
      desc: 'Đặt lại giao diện tin nhắn Container V2 về mẫu mặc định.',
      example: '/config container reset type:welcome',
    },

    'config.bot.guilds': {
      desc: 'Xem danh sách các máy chủ mà bot đang tham gia (Bot Owner).',
      example: '/config bot guilds',
    },
    'config.bot.setannouncechannel': {
      desc: 'Thiết lập kênh nhận thông báo cập nhật tính năng mới từ bot.',
      example: '/config bot setannouncechannel channel:#announcements',
    },
    'config.bot.announce': {
      desc: 'Phát sóng thông báo cập nhật tới toàn bộ máy chủ (Bot Owner).',
      example: '/config bot announce preview:true',
    },

    'config.vietqr.set': {
      desc: 'Cấu hình thông tin tài khoản ngân hàng nhận tiền chuyển khoản VietQR.',
      example: '/config vietqr set bank:MB account_no:0987654321 account_name:JohnDoe',
    },
    'config.vietqr.workflow': {
      desc: 'Cấu hình quy trình duyệt đơn, role nhân viên và đánh giá feedback.',
      example: '/config vietqr workflow staff_role:@Staff enable_rating:true',
    },
    'config.vietqr.status': {
      desc: 'Xem thông tin tài khoản nhận tiền VietQR hiện tại của máy chủ.',
      example: '/config vietqr status',
    },
    'config.vietqr.preview': {
      desc: 'Tạo mã QR thanh toán thử nghiệm để quét kiểm tra số tài khoản.',
      example: '/config vietqr preview amount:50000',
    },
    'config.vietqr.reset': {
      desc: 'Gỡ bỏ và xóa toàn bộ thông tin tài khoản ngân hàng VietQR của máy chủ.',
      example: '/config vietqr reset',
    },

    'df.code.setchannel': {
      desc: 'Cài đặt kênh tự động gửi mật mã két sắt 6 bản đồ mỗi ngày.',
      example: '/df code setchannel channel:#daily-codes',
    },
    'df.code.settime': {
      desc: 'Cài đặt giờ tự động gửi mật mã két sắt hằng ngày (mặc định 08:00).',
      example: '/df code settime time:08:00',
    },
    'df.code.setadminchannel': {
      desc: 'Cài đặt kênh nhận thông báo lỗi lịch trình gửi mã két sắt.',
      example: '/df code setadminchannel channel:#bot-logs',
    },

    'df.autopost.set': {
      desc: 'Cài đặt lịch tự động đăng cẩm nang bản đồ hoặc build súng meta.',
      example: '/df autopost set type:map interval_hours:6',
    },
    'df.autopost.toggle': {
      desc: 'Bật hoặc tắt hệ thống tự động đăng cẩm nang định kỳ.',
      example: '/df autopost toggle',
    },
    'df.autopost.status': {
      desc: 'Xem trạng thái các kênh tự động đăng bài của bot.',
      example: '/df autopost status',
    },
    'df.autopost.run': {
      desc: 'Kích hoạt gửi ngay cẩm nang bản đồ hoặc súng mà không cần chờ lịch.',
      example: '/df autopost run type:map',
    },
  },

  // ─── Bản quyền & Thanh toán VietQR ───
  sub: {
    btn_buy: 'Gia hạn gói',
    btn_trial: 'Dùng thử 3 ngày',
    btn_trial_used: 'Đã dùng thử',
    btn_key: 'Nhập mã kích hoạt',
    packages_title: '## Chọn gói bản quyền',
    packages_body:
      '• **1 tháng (30 ngày):** 149.000 đ\n' +
      '• **3 tháng (90 ngày):** 399.000 đ (tiết kiệm 10%)\n' +
      '• **6 tháng (180 ngày):** 699.000 đ (tiết kiệm 22%)\n\n' +
      'Quét mã VietQR chuyển khoản, bot tự cộng hạn ngay khi nhận được tiền.',
    pkg_1m: '1 Tháng (149k)',
    pkg_3m: '3 Tháng (399k)',
    pkg_6m: '6 Tháng (699k)',
    btn_back: 'Quay lại',
    qr_title: '## Quét VietQR thanh toán',
    qr_meta: '**{amount} đ** ({days} ngày) • Hết hạn <t:{expiry}:R>',
    qr_waiting: 'Đang lắng nghe chuyển khoản từ ngân hàng... (#{orderCode})',
    btn_recheck: 'Kiểm tra lại',
    btn_open_checkout: 'Mở trang thanh toán',
    key_modal_title: 'Nhập mã kích hoạt',
    key_modal_label: 'Mã bản quyền (KLB-XXXX-XXXX-XXXX-XXXX)',
    invalid_pkg: 'Gói dịch vụ không hợp lệ.',
    payos_create_failed: 'Không tạo được mã thanh toán lúc này ({error}). Vui lòng thử lại sau.',
    trial_activated:
      'Đã kích hoạt 3 ngày dùng thử miễn phí.\nHạn sử dụng: <t:{expiry}:f> (<t:{expiry}:R>).',
    trial_already_used: 'Máy chủ này đã dùng thử 3 ngày trước đây. Vui lòng chọn gia hạn gói.',
    key_rate_limited: 'Bạn đã nhập sai mã quá 5 lần. Vui lòng đợi 15 phút rồi thử lại.',
    key_redeemed:
      'Kích hoạt thành công (+{days} ngày).\nHạn dùng mới: <t:{expiry}:f> (<t:{expiry}:R>).',
    key_invalid: 'Mã bản quyền không hợp lệ. Vui lòng kiểm tra lại.',
    key_used: 'Mã này đã được sử dụng trước đó.',
    key_expired: 'Mã này đã hết hạn kích hoạt.',
    recheck_invalid: 'Mã đơn hàng không hợp lệ.',
    recheck_paid:
      'Thanh toán thành công đơn #{orderCode} (+{days} ngày).\nHạn dùng mới: <t:{expiry}:f> (<t:{expiry}:R>).',
    recheck_already: 'Đơn #{orderCode} đã được kích hoạt trước đó.',
    recheck_pending:
      'Đơn #{orderCode} đang chờ ngân hàng xác nhận. Nếu vừa chuyển khoản, hãy đợi khoảng 30 giây rồi bấm kiểm tra lại.',
    recheck_cancelled:
      'Đơn #{orderCode} đã hết hạn hoặc bị hủy. Vui lòng tạo đơn mới trong /setup.',
    recheck_error:
      'Chưa thể kiểm tra đơn lúc này ({error}). Hệ thống sẽ tự đối soát lại sau ít phút.',
  },

  // ─── Dịch vụ Kéo Lão Bản ───
  keo: {
    expired_title: '## Dịch Vụ Kéo Lão Bản Tạm Khóa',
    expired_body:
      'Hệ thống đặt đơn tự động trên máy chủ này đang tạm dừng do hết hạn bản quyền.\n' +
      'Quản trị viên vui lòng dùng lệnh `/setup` để kích hoạt dùng thử hoặc gia hạn lại.',
    entitlement_blocked:
      'Dịch vụ đặt đơn trên máy chủ đã hết hạn. Quản trị viên vui lòng dùng `/setup` để gia hạn.',
  },
  // ─── Admin Console (/admin) ───
  admin: {
    test_card_sent: '✅ Đã gửi thiệp {name} thử nghiệm thành công vào kênh <#{channelId}>!',
    notice_channel_not_set:
      '⚠️ Chưa cài đặt kênh gửi thông báo {name}. Vui lòng chọn kênh văn bản ở dropdown phía trên trước!',
    not_assigned: '*Chưa gán*',
    enabled: '🟢 Đang Bật',
    disabled: '🔴 Đang Tắt',
    not_configured: '*Chưa đặt kênh*',
    vietqr_not_configured: '*Chưa cài đặt*',
    keo_not_configured: '*Chưa thiết lập*',
    dispatch_channel: 'Kênh đăng kèo',
    worker_role: 'Vai trò Thợ',
    expired_not_activated: '🔴 Hết hạn / Chưa kích hoạt',
    unlimited: '🟢 Không giới hạn',
    license: 'Bản quyền',
    edit: 'Chỉnh Sửa',
    set_up: 'Thiết Lập',
    server_control_center: '## Bảng Điều Khiển Máy Chủ',
    refresh: 'Làm Mới',
    updated_at: 'Cập nhật lúc',
    staff_permissions: 'Phân Quyền Quản Trị',
    daily_vault_codes: 'Mật Mã Két Sắt DF',
    channel: 'Kênh gửi',
    automated_notices: 'Thông Báo Tự Động',
    welcome: 'Chào mừng',
    leave: 'Tạm biệt',
    vietqr_transfer: 'Tài Khoản VietQR',
    carry_service_l_o_b: 'Dịch Vụ Kéo Lão Bản',
    user_guide: '📖 Hướng Dẫn /df help',
    support_server: '💬 Hỗ Trợ Server',
    welcome_2: '🎉 Chào Mừng',
    leave_2: '👋 Tạm Biệt',
    server_booster: '💎 Server Booster',
    automated_notices_hub: '## Trung Tâm Thông Báo Tự Động',
    booster: '💎 Booster',
    select_channel_for: 'Chọn kênh gửi thông báo cho {tabLabel}...',
    select_auto_role_for: 'Chọn vai trò tự động gán cho {tabLabel}...',
    edit_card: '🎨 Sửa Giao Diện',
    test_send: '🚀 Gửi Thử',
    back: '◀ Quay Lại',
    unset_chan: '🗑️ Gỡ Kênh',
    header: '📌 Tiêu Đề',
    media_attached: '🖼️ Ảnh/GIF ✓',
    media_empty: '🖼️ Ảnh/GIF',
    hide_sep: '➖ Tắt Kẻ',
    show_sep: '➖ Bật Kẻ',
    save_card: '💾 Lưu Thiệp',
    reset_default: '🔄 Mặc Định',
    cancel: '◀ Hủy Bỏ',
    text_lines_one_entry_per: 'Lời Nhắn (mỗi dòng 1 câu)',
    edit_message_lines: 'Sửa Lời Nhắn ({currentTab})',
    header_template: 'Mẫu Tiêu Đề Header',
    edit_header: 'Sửa Tiêu Đề ({currentTab})',
    accent_hex_color_e_g: 'Mã màu viền Hex (ví dụ: #5865F2)',
    edit_accent_color: 'Chọn Màu Viền ({currentTab})',
    image_gif_url: 'Đường dẫn ảnh / GIF',
    media_alt_description: 'Mô tả hình ảnh (tùy chọn)',
    edit_media_gif: 'Chỉnh Sửa Ảnh/GIF ({currentTab})',
    daily_safe_vault_codes_channel: '## Kênh Mật Mã Két Sắt Delta Force',
    member_welcome_notice_channel: '## Kênh Thông Báo Chào Mừng Thành Viên',
    channel_auto_posts_daily_safe:
      '**Kênh hiện tại**: {currentStatus}\n\nTự động gửi mật mã 6 bản đồ vào kênh mỗi ngày lúc {time} (UTC+7).',
    channel_sends_a_welcome_card:
      '**Kênh hiện tại**: {currentStatus}\n\nGửi thiệp chào mừng kèm avatar thành viên mới khi vào server.',
    back_to_console: '◀ Quay Lại Bảng Điều Khiển',
    unset_channel: '🗑️ Gỡ Kênh Hiện Tại',
    bot_management_permissions_rbac: '## Phân Quyền Quản Trị Bot (RBAC)',
    bot_admin_full_authority_to:
      '**Vai Trò Quản Trị**: {adminRoleTag}\n*Toàn quyền cài đặt và quản trị bot.*\n\n**Vai Trò Điều Hành (Mod)**: {modRoleTag}\n*Quản lý mã két sắt và duyệt thanh toán VietQR.*',
    select_admin_role: '👑 Chọn vai trò máy chủ được cấp quyền Quản Trị Bot...',
    select_mod_role: '🛡️ Chọn vai trò máy chủ được cấp quyền Điều Hành (Mod)...',
    remove_admin: '🗑️ Gỡ Quyền Admin',
    remove_mod: '🗑️ Gỡ Quyền Mod',
    all_categories_not_set: '*Tất cả hoặc chưa chọn*',
    delta_force_carry_service_setup: '## Cấu Hình Dịch Vụ Kéo Lão Bản',
    select_dispatch_channel_for_carry: '🎯 Chọn kênh thông báo đơn kéo cho thợ nhận...',
    select_ticket_category_to_listen: '📁 Chọn nhóm Category chứa ticket mở đơn...',
    select_worker_role_authorized_to: '🛠️ Chọn vai trò Thợ Kéo được phép nhận đơn...',
    vip_roles: '👑 Role Lão Bản (VIP)',
    feedback_channel: '⭐ Kênh Đánh Giá 5 Sao',
    reset_carry_config: '🗑️ Gỡ Cấu Hình',
    vip_customer_roles_l_o: '## Phân Hạng Role Lão Bản (VIP Tùy Chọn)',
    tier_1_500k_tier_2:
      '• **Hạng 1 (>= 500k)**: {t1Tag}\n• **Hạng 2 (>= 3.000k)**: {t2Tag}\n• **Hạng 3 (>= 10.000k)**: {t3Tag}\n\n*Tự động thăng hạng vai trò khi khách tích lũy đủ mốc chi tiêu.*',
    select_role_for_tier_1: '🥉 Chọn vai trò cho Lão Bản Lv1 (>= 500k)...',
    select_role_for_tier_2: '🥈 Chọn vai trò cho Lão Bản Lv2 (>= 3.000k)...',
    select_role_for_tier_3: '🥇 Chọn vai trò cho Lão Bản Lv3 (>= 10.000k)...',
    back_to_carry_setup: '◀ Quay Lại Cài Đặt Kéo',
    clear_vip_roles: '🗑️ Gỡ Hết Role VIP',
    not_configured_private_reply_only: '*Chưa đặt kênh (chỉ gửi riêng cho khách)*',
    vietqr_workflow_feedback_setup: '## Quy Trình Thanh Toán & Đánh Giá VietQR',
    feedback_channel_where_customer_reviews:
      '**Kênh Đánh Giá**: {feedbackChanTag}\n*Kênh hiển thị đánh giá và lời cảm ơn từ khách hàng.*\n\n**Nhân Viên Duyệt Đơn**: {staffRoleTag}\n*Vai trò được quyền xác nhận hoặc hủy thanh toán.*\n\n**Đánh Giá 1–5 Sao**: {ratingStatus}\n*Cho phép khách gửi đánh giá sao sau khi hoàn tất đơn.*',
    select_channel_to_receive_5: '⭐ Chọn kênh nhận tin nhắn đánh giá 5 sao từ khách...',
    select_staff_role_authorized_to: '🛡️ Chọn vai trò Nhân Viên được quyền duyệt tiền/hủy đơn...',
    disable_ratings: '⭐ Tắt Đánh Giá',
    enable_ratings: '⭐ Bật Đánh Giá',
    reset_workflow: '🗑️ Gỡ Cấu Hình',
    cannot_access_channel_check_bot:
      '⚠️ Bot không thể truy cập kênh <#{channelId}>. Vui lòng kiểm tra lại quyền của bot trong kênh.',
    failed_to_send_test_message:
      '❌ Gửi tin nhắn thử nghiệm thất bại. Vui lòng kiểm tra quyền gửi tin nhắn của Bot.',
    comprehensive_bot_delta_user_guide:
      '📖 **Cẩm nang hướng dẫn Bot Delta toàn tập:**\n• Gõ lệnh `/df help` để mở cẩm nang 6 trang hướng dẫn tra cứu game, thị trường và lệnh bot.',
    vietqr_features_require_an_active:
      '🔒 Tính năng VietQR yêu cầu bản quyền dịch vụ (Dùng thử 3 ngày, Nhập Key hoặc Gia hạn). Vui lòng vào mục **Dịch Vụ Kéo Lão Bản** để kích hoạt!',
    only_the_server_owner_can:
      '🔒 Chỉ duy nhất Chủ sở hữu máy chủ (Server Owner) mới có quyền cài đặt tài khoản ngân hàng nhận tiền.',
    configure_vietqr_banking: 'Cài Đặt Nhận Tiền VietQR',
    bank_code_e_g_mb: 'Mã ngân hàng (MB, VCB, ACB, TPB...)',
    bank_account_number: 'Số tài khoản ngân hàng',
    account_holder_name_optional: 'Tên chủ tài khoản (không bắt buộc)',
    vietqr_features_require_an_active_2:
      '🔒 Tính năng VietQR yêu cầu bản quyền dịch vụ (Dùng thử 3 ngày, Nhập Key hoặc Gia hạn).',
    invalid_or_unsupported_bank_code:
      '❌ Mã ngân hàng `{rawBank}` không hợp lệ hoặc chưa được hỗ trợ.',
    account_number_must_be_6:
      '❌ Số tài khoản phải gồm 6–25 ký tự chữ/số (không khoảng trắng hoặc ký tự đặc biệt).',
    account_holder_name_must_be: '❌ Tên chủ tài khoản không hợp lệ (chỉ gồm 2–50 ký tự chữ/số).',
  },
} as const;
