let extVersion = '1.19.2';
try {
  const manifest =
    typeof chrome !== 'undefined' && chrome?.runtime?.getManifest
      ? chrome.runtime.getManifest()
      : null;
  if (manifest?.version) {
    extVersion = manifest.version;
  }
} catch (_) {}

const TRANSLATIONS = {
  vi: {
    page_title: 'Chào mừng cài đặt DF Toolbox — Hướng Dẫn Sử Dụng',
    badge_prefix: '🎉 CÀI ĐẶT THÀNH CÔNG · v',
    hero_title: 'Chào Mừng Bạn Đến Với <span>DF Toolbox</span>',
    hero_desc:
      'Tiện ích Chrome giúp bạn kết nối tài khoản Delta Force với Bot Delta trên Discord để xem chỉ số cá nhân và tự động nhập nhanh các mã quà tặng (giftcode) từ Garena.',
    tab_link: '1. Liên Kết Tài Khoản Bot',
    tab_redeem: '2. Tự Động Nhập Giftcode',
    tab_commands: '3. Danh Sách Lệnh Hot',

    link_step1_title: 'Lấy mã liên kết trên Discord',
    link_step1_desc:
      'Vào kênh Discord có <strong>Bot Delta</strong> và gõ lệnh <code>/df link</code> (hoặc <code>/df liên-kết</code> nếu Discord của bạn đang để tiếng Việt). Bot sẽ gửi một tin nhắn riêng (chỉ mình bạn nhìn thấy) kèm mã 6 ký tự dùng để xác nhận tài khoản, có hiệu lực trong 10 phút:',
    copy_btn: 'Sao chép',
    copied_btn: '✓ Đã chép!',
    copy_err: 'Lỗi copy!',
    mock_channel: 'Discord — #bot-commands',
    mock_time: 'Hôm nay lúc 14:30',
    mock_embed_tag: '🔐 Khởi tạo liên kết tài khoản Delta Force HQ',
    mock_embed_body: 'Mã liên kết xác thực (hiệu lực 10 phút):',
    mock_claim_pill: 'Mã liên kết: <span>TAKCGF</span>',
    mock_embed_hint: 'Hãy mở trang web Delta Force HQ và nhập mã trên để hoàn tất.',

    link_step2_title: 'Mở trang sự kiện Delta Force và đăng nhập Garena trước',
    link_step2_desc:
      'Bấm nút bên dưới để mở trang chính thức của Delta Force, sau đó tự đăng nhập tài khoản Garena của bạn như bình thường. Khi bạn chưa bấm nút xác nhận trên tiện ích, DF Toolbox hoàn toàn đứng yên và không bao giờ đụng tới mật khẩu hay mã xác nhận của bạn:',
    link_step2_btn: 'Mở Delta Force HQ (Garena) ↗',
    mock_hq_login: '👤 Đăng Nhập Garena ✓',
    login_gate_label:
      'Tôi đã mở trang Delta Force và đăng nhập xong tài khoản Garena (tick để mở khóa Bước 2, 3 & 4)',
    login_gate_locked: '🔒 Bước 2, 3 & 4 đang tạm khóa để nhắc bạn đăng nhập Garena trước.',
    login_gate_unlocked: '✓ Đã xác nhận đăng nhập Garena — bạn có thể làm tiếp Bước 2, 3 & 4 bên dưới.',

    link_step3_title: 'Nhập mã liên kết vào khung DF Toolbox',
    link_step3_desc:
      'Quay lại tab Delta Force vừa đăng nhập và bấm <strong>F5 (tải lại trang)</strong> để khung <strong>DF Toolbox</strong> hiện ở góc dưới bên phải màn hình. Bạn bấm <strong>Bắt đầu Ủy quyền</strong>, dán mã 6 ký tự vừa lấy ở Discord vào ô trống, tick vào ô đồng ý rồi bấm <strong>Xác nhận & Liên kết</strong>:',
    mock_panel_status: '✓ Đã nhận diện tài khoản Garena (OpenID: 1002•••)',
    mock_panel_btn: 'Xác nhận & Liên kết',
    mock_panel_consent:
      '☑ Tôi đồng ý kết nối tài khoản Delta Force này với Bot Discord (có thể hủy bất kỳ lúc nào bằng /df unlink).',
    mock_panel_hint:
      '<strong>🛡️ Vì sao an toàn?</strong> Bạn tự đăng nhập trực tiếp trên trang của Garena. Tiện ích không hỏi, không thấy và không lưu mật khẩu của bạn; bạn có thể ngắt kết nối bất cứ lúc nào bằng lệnh <code>/df unlink</code>.',
    tip_manual_link:
      '💡 <em>Mẹo: Nếu chưa thấy khung ở góc màn hình, bạn có thể bấm vào biểu tượng DF Toolbox trên thanh công cụ Chrome để dán mã liên kết thủ công.</em>',

    link_step4_title: 'Kiểm tra lại trên Discord và bắt đầu dùng',
    link_step4_desc:
      'Quay lại Discord và gõ lại lệnh <code>/df link</code> một lần nữa. Nếu bot báo đã liên kết thành công, bạn có thể dùng ngay các lệnh xem chỉ số và lịch sử đấu:',
    link_success_note:
      '✅ Đã sẵn sàng! Thử ngay các lệnh: /df stats (xem K/D, rank), /df history (lịch sử trận đấu), /df vault (kho đồ đỏ) và /df market (giá chợ).',

    redeem_step1_title: 'Ghim tiện ích lên thanh trình duyệt cho dễ bấm',
    redeem_step1_desc:
      'Nhấp vào biểu tượng <strong>Mảnh ghép (Extensions)</strong> ở góc trên bên phải Chrome, tìm dòng <strong>DF Toolbox</strong> và bấm vào biểu tượng chiếc <strong>Ghim (Pin)</strong> để hiện sẵn nút tiện ích trên thanh công cụ.',
    redeem_step2_title: 'Danh sách Giftcode đã được nạp sẵn',
    redeem_step2_desc:
      'DF Toolbox đã có sẵn danh sách hơn 200 mã quà tặng tân thủ của Garena, bạn không cần tự đi tìm từng mã. Nếu muốn tải file danh sách mã về máy để lưu hoặc gửi cho bạn bè, gõ lệnh này trên Discord:',
    redeem_step3_title: 'Mở trang đổi quà của Garena và bấm tự động nhập',
    redeem_step3_desc1:
      'Bấm nút dưới đây để vào trang nhập giftcode chính thức của Garena (nhớ đăng nhập tài khoản Garena trên trang đó nếu được hỏi):',
    redeem_step3_btn: 'Mở Trang Đổi Code Garena ↗',
    redeem_step3_desc2:
      'Tiếp theo, bấm vào biểu tượng <strong>DF Toolbox</strong> ở góc trên bên phải trình duyệt và chọn <strong>Bắt đầu tự động nhập</strong> (chỉ cần dán thêm mã vào ô văn bản nếu bạn có mã mới ngoài danh sách có sẵn). Tiện ích sẽ lần lượt nhập từng mã giúp bạn và báo rõ mã nào nhận thành công:',
    mock_redeem_header: 'Tiện ích DF Toolbox — Auto Redeem',
    mock_redeem_status: '✓ Sẵn Sàng',
    mock_redeem_success1: 'Đã nhận quà thành công',
    mock_redeem_success2: 'Đã nhận quà thành công',
    mock_redeem_pending: 'Đang tự động xử lý...',
    mock_redeem_btn: '▶ Bắt Đầu Tự Động Nhập (3/3)',

    cmd_market:
      'Tra cứu bàn chế tác, chi phí, nguyên liệu và giá chợ thị trường realtime (tự động phân biệt Garena/Global).',
    cmd_stats:
      'Xem thông số chiến đấu tổng quan: K/D, số giờ chơi, tỷ lệ rút quân an toàn & chuyển đổi mùa giải độc quyền.',
    cmd_history:
      'Xem lịch sử các trận chiến gần nhất, chiến lợi phẩm loot mang ra & thông số K/D từng trận.',
    cmd_vault:
      'Sảnh Triển Lãm Đồ Đỏ: Thống kê kho báu giá trị cao nhất, tổng tài sản Coin và bộ sưu tập đồ đỏ.',
    cmd_map:
      'Mô phỏng bản đồ 3D tương tác: vị trí két sắt, điểm loot tài nguyên & lối thoát hiểm an toàn.',
    cmd_build:
      'Thư viện build súng chuẩn Meta Garena, phân loại Hazard/Havoc và copy mã Gunsmith 1-chạm.',

    footer_p1: 'Phát triển bởi đội ngũ Bot Delta & Delta Force Community.',
    footer_p2:
      'Dự án mã nguồn mở cộng đồng độc lập, không liên kết với Garena hoặc Level Infinite · Tuyệt đối không can thiệp hay lưu trữ mật khẩu/OTP.',

    legal_badge: '⚠️ THÔNG TIN PHÁP LÝ & AN TOÀN',
    legal_tagline: 'Mã nguồn mở · Chỉ gửi dữ liệu khi bạn xác nhận',
    legal_item1_title: 'Dự Án Cộng Đồng',
    legal_item1_desc:
      'Công cụ mã nguồn mở do cộng đồng phát triển, <strong>không liên kết với TiMi, Level Infinite hoặc Garena</strong>.',
    legal_item2_title: 'Không Đụng Mật Khẩu',
    legal_item2_desc:
      'Bạn tự đăng nhập Garena trước khi bật tiện ích; DF Toolbox <strong>không thấy hay lưu mật khẩu và OTP</strong>.',
    legal_item3_title: 'Hủy Bất Kỳ Lúc Nào',
    legal_item3_desc:
      'Bạn có thể kiểm tra trực tiếp mã nguồn và ngắt liên kết, xóa phiên bất kỳ lúc nào qua lệnh <code>/df unlink</code>.',
    legal_link: 'Xem đầy đủ Chính Sách Quyền Riêng Tư (Privacy Policy) ↗',
  },
  en: {
    page_title: 'Welcome to DF Toolbox — User Guide & Setup',
    badge_prefix: '🎉 INSTALLATION SUCCESSFUL · v',
    hero_title: 'Welcome to <span>DF Toolbox</span>',
    hero_desc:
      'A Chrome extension that connects your Delta Force account with Bot Delta on Discord to check your stats and auto-redeem Garena giftcodes.',
    tab_link: '1. Link Bot Account',
    tab_redeem: '2. Auto Redeem Giftcode',
    tab_commands: '3. Hot Commands List',

    link_step1_title: 'Get your 6-character link code on Discord',
    link_step1_desc:
      'Open any Discord channel with <strong>Bot Delta</strong> and run <code>/df link</code>. The bot will send a private message (only visible to you) with a 6-character link code that stays valid for 10 minutes:',
    copy_btn: 'Copy',
    copied_btn: '✓ Copied!',
    copy_err: 'Copy error!',
    mock_channel: 'Discord — #bot-commands',
    mock_time: 'Today at 2:30 PM',
    mock_embed_tag: '🔐 Initialize Delta Force HQ Account Link',
    mock_embed_body: 'Authentication link code (valid for 10 minutes):',
    mock_claim_pill: 'Link Code: <span>TAKCGF</span>',
    mock_embed_hint: 'Open Delta Force HQ website and enter the code above to complete.',

    link_step2_title: 'Open Delta Force HQ and log in to Garena first',
    link_step2_desc:
      'Click the button below to open the official Delta Force site and log in to your Garena account as usual. Until you click the button inside the extension, DF Toolbox stays idle and never touches your password or verification code:',
    link_step2_btn: 'Open Delta Force HQ (Garena) ↗',
    mock_hq_login: '👤 Garena Login ✓',
    login_gate_label:
      'I have opened Delta Force HQ and finished logging in to Garena (check to unlock Steps 2, 3 & 4)',
    login_gate_locked: '🔒 Steps 2, 3 & 4 are locked to remind you to log in to Garena first.',
    login_gate_unlocked: '✓ Garena login confirmed — you can continue with Steps 2, 3 & 4 below.',

    link_step3_title: 'Paste the link code into the DF Toolbox panel',
    link_step3_desc:
      'Go back to the Delta Force tab you logged in on and press <strong>F5 (refresh the page)</strong> so the <strong>DF Toolbox</strong> panel appears in the bottom-right corner. Click <strong>Start Authorization</strong>, paste your 6-character code from Discord, check the consent box, and click <strong>Confirm & Link</strong>:',
    mock_panel_status: '✓ Garena account detected (OpenID: 1002•••)',
    mock_panel_btn: 'Confirm & Link',
    mock_panel_consent:
      '☑ I agree to connect this Delta Force account with Bot Delta (unlink anytime via /df unlink).',
    mock_panel_hint:
      '<strong>🛡️ Why is this safe?</strong> You log in directly on Garena’s official site. The extension never asks for, sees, or stores your password, and you can disconnect anytime with <code>/df unlink</code>.',
    tip_manual_link:
      '💡 <em>Tip: If you don’t see the bottom-right panel, click the DF Toolbox icon in your Chrome toolbar to paste the link code manually.</em>',

    link_step4_title: 'Confirm on Discord and start using commands',
    link_step4_desc:
      'Go back to Discord and run <code>/df link</code> again to confirm your account is connected. Once linked, you can use all personal stats and match commands:',
    link_success_note:
      '✅ All set! Try /df stats (K/D & rank), /df history (recent matches), /df vault (red item showcase), and /df market (market prices).',

    redeem_step1_title: 'Pin the extension to your browser toolbar',
    redeem_step1_desc:
      'Click the <strong>Puzzle icon (Extensions)</strong> in the top-right corner of Chrome, find <strong>DF Toolbox</strong>, and click the <strong>Pin</strong> icon so it stays easy to reach.',
    redeem_step2_title: 'Starter giftcode list is already preloaded',
    redeem_step2_desc:
      'DF Toolbox already comes with 200+ starter Garena giftcodes built in, so you do not need to hunt for them one by one. If you want to download the text file for yourself or friends, run this on Discord:',
    redeem_step3_title: 'Open Garena’s redeem page and start auto-redeem',
    redeem_step3_desc1:
      'Click below to open Garena’s official giftcode redemption page (and log in to your Garena account there if prompted):',
    redeem_step3_btn: 'Open Garena Redeem Page ↗',
    redeem_step3_desc2:
      'Next, click the <strong>DF Toolbox</strong> icon in the top-right corner of your browser and press <strong>Start Auto-Redeem</strong> (only paste extra codes if you have new ones beyond the built-in list). It will enter each code for you and show which ones succeeded:',
    mock_redeem_header: 'DF Toolbox Extension — Auto Redeem',
    mock_redeem_status: '✓ Ready',
    mock_redeem_success1: 'Reward redeemed successfully',
    mock_redeem_success2: 'Reward redeemed successfully',
    mock_redeem_pending: 'Processing automatically...',
    mock_redeem_btn: '▶ Start Auto-Redeem (3/3)',

    cmd_market:
      'Look up crafting bench recipes, costs, materials, and real-time market prices (auto Garena/Global).',
    cmd_stats:
      'View overall combat identity: K/D, playtime, extraction rate, and exclusive season switcher.',
    cmd_history: 'View recent match history, extracted loot value, and per-match combat K/D.',
    cmd_vault:
      'Red Vault Showcase: High-value treasure collection, total Coin valuation, and red item showcase.',
    cmd_map:
      'Interactive 3D map simulator: safe vault locations, resource loot spots, and extraction points.',
    cmd_build:
      'Garena meta weapon build library, categorized by Hazard/Havoc with 1-click Gunsmith copy.',

    footer_p1: 'Developed by Bot Delta Team & Delta Force Community.',
    footer_p2:
      'Independent open-source community project, not affiliated with Garena or Level Infinite · Zero password or OTP storage.',

    legal_badge: '⚠️ LEGAL COMPLIANCE & PRIVACY NOTICE',
    legal_tagline: '100% Transparent · Open Source · On-Demand Opt-In',
    legal_item1_title: 'Independent Project',
    legal_item1_desc:
      'Open-source community tool, <strong>not affiliated with, endorsed by, or sponsored by TiMi, Level Infinite, or Garena</strong>.',
    legal_item2_title: 'Zero Password Storage',
    legal_item2_desc:
      'The tool <strong>never accesses or stores passwords or OTPs</strong>. Session is encrypted (AES-256-GCM) only when you explicitly click Start Authorization.',
    legal_item3_title: 'Full User Control',
    legal_item3_desc:
      'Runs locally with auditable unpacked code. You can revoke and purge your linked data at any time via <code>/df unlink</code>.',
    legal_link: 'View full Privacy Policy & Disclaimers ↗',
  },
};

let currentLang = 'vi';

function setLanguage(lang) {
  currentLang = lang === 'en' ? 'en' : 'vi';
  const t = TRANSLATIONS[currentLang];

  document.documentElement.lang = currentLang;
  document.title = t.page_title;

  const badgeEl = document.querySelector('.hero-badge');
  if (badgeEl) {
    const versionMatch = badgeEl.textContent.match(/v[\d.]+/);
    const ver = versionMatch ? versionMatch[0].replace(/^v/, '') : extVersion;
    badgeEl.textContent = `${t.badge_prefix}${ver}`;
  }

  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.dataset.i18n;
    if (t[key]) {
      el.innerHTML = t[key];
    }
  });

  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.dataset.originalText = t.copy_btn;
    if (!btn.classList.contains('copied')) {
      btn.textContent = t.copy_btn;
    }
    btn.setAttribute('aria-label', `${t.copy_btn} ${btn.dataset.copy || ''}`);
  });

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    const isActive = btn.dataset.lang === currentLang;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });

  try {
    localStorage.setItem('df_welcome_lang', currentLang);
  } catch (_) {}

  syncLoginGateState();
}

function syncLoginGateState() {
  const checkbox = document.getElementById('df-login-confirm');
  const box = document.getElementById('loginGateBox');
  const hint = document.getElementById('loginGateHint');
  const lockedSteps = document.querySelectorAll('[data-requires-login]');
  if (!checkbox || !box || !hint) return;

  const unlocked = Boolean(checkbox.checked);
  const t = TRANSLATIONS[currentLang] || TRANSLATIONS.vi;
  box.classList.toggle('unlocked', unlocked);
  hint.textContent = unlocked ? t.login_gate_unlocked : t.login_gate_locked;

  lockedSteps.forEach((step) => {
    step.classList.toggle('step-locked', !unlocked);
    step.setAttribute('aria-disabled', unlocked ? 'false' : 'true');
  });
}

const loginConfirmEl = document.getElementById('df-login-confirm');
if (loginConfirmEl) {
  try {
    loginConfirmEl.checked = localStorage.getItem('df_welcome_login_confirmed') === '1';
  } catch (_) {}

  loginConfirmEl.addEventListener('change', () => {
    try {
      localStorage.setItem('df_welcome_login_confirmed', loginConfirmEl.checked ? '1' : '0');
    } catch (_) {}
    syncLoginGateState();
  });
}

try {
  const saved = localStorage.getItem('df_welcome_lang');
  if (saved === 'en' || saved === 'vi') {
    currentLang = saved;
  }
} catch (_) {}

document.querySelectorAll('.lang-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    const lang = btn.dataset.lang;
    if (lang && lang !== currentLang) {
      setLanguage(lang);
    }
  });
});

setLanguage(currentLang);

const tabs = Array.from(document.querySelectorAll('.tab-btn'));
const panels = Array.from(document.querySelectorAll('.tab-content'));

function activateTab(targetBtn) {
  if (!targetBtn) return;
  const targetId = `tab-${targetBtn.dataset.tab}`;

  tabs.forEach((btn) => {
    const isTarget = btn === targetBtn;
    btn.classList.toggle('active', isTarget);
    btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
    btn.setAttribute('tabindex', isTarget ? '0' : '-1');
  });

  panels.forEach((panel) => {
    const isTarget = panel.id === targetId;
    panel.classList.toggle('active', isTarget);
    if (isTarget) {
      panel.removeAttribute('hidden');
    } else {
      panel.setAttribute('hidden', '');
    }
  });

  targetBtn.focus();
}

tabs.forEach((btn, index) => {
  btn.addEventListener('click', () => {
    activateTab(btn);
  });

  btn.addEventListener('keydown', (e) => {
    let targetIndex = null;

    if (e.key === 'ArrowRight') {
      targetIndex = (index + 1) % tabs.length;
    } else if (e.key === 'ArrowLeft') {
      targetIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (e.key === 'Home') {
      targetIndex = 0;
    } else if (e.key === 'End') {
      targetIndex = tabs.length - 1;
    }

    if (targetIndex !== null) {
      e.preventDefault();
      activateTab(tabs[targetIndex]);
    }
  });
});

document.querySelectorAll('.copy-btn').forEach((btn) => {
  if (!btn.dataset.originalText) {
    btn.dataset.originalText = btn.textContent.trim();
  }

  btn.addEventListener('click', async () => {
    const textToCopy = btn.dataset.copy;
    if (!textToCopy) return;

    if (btn._copyTimeout) {
      clearTimeout(btn._copyTimeout);
      btn._copyTimeout = null;
    }

    const t = TRANSLATIONS[currentLang] || TRANSLATIONS.vi;

    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const tempInput = document.createElement('textarea');
        tempInput.value = textToCopy;
        tempInput.setAttribute('readonly', '');
        tempInput.style.position = 'absolute';
        tempInput.style.left = '-9999px';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }

      btn.classList.add('copied');
      btn.textContent = t.copied_btn;

      btn._copyTimeout = setTimeout(() => {
        btn.textContent = t.copy_btn;
        btn.classList.remove('copied');
        btn._copyTimeout = null;
      }, 2000);
    } catch (err) {
      console.error('Copy failed:', err);
      btn.textContent = t.copy_err;
      btn._copyTimeout = setTimeout(() => {
        btn.textContent = t.copy_btn;
        btn._copyTimeout = null;
      }, 2000);
    }
  });
});
