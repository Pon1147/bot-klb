/**
 * English Language Dictionary for International Users.
 * Typed TypeScript const object with strict fallbacks.
 */

export const EN_LOCALE = {
  // ─── Help Center Headers & Intent Prose ───
  help: {
    title: 'Help Center — Bot Delta',
    page_indicator: 'Page {current} / {total}',
    footer:
      '> **Bot Delta v{botVersion}** • **DF Toolbox v{extVersion}** • Author: **Pon1147** • [Support]({supportUrl})',
    user_isolation_error: 'You cannot interact with another user’s help session.',

    // Option Labels for Select Menu
    options: {
      overview_label: '1. Overview & Quickstart',
      overview_desc: 'Introduction to Bot Delta, quickstart guide & extension',
      stats_label: '2. Combat Profiles & Stats',
      stats_desc: 'Combat records, K/D, match history & red item collection',
      tactics_label: '3. Tactics, Maps & Weapon Builds',
      tactics_desc: '3D interactive maps, meta gun builds, safe vault codes',
      link_label: '4. Utilities & Account Linking',
      link_desc: 'Link Delta Force HQ account & auto-claim Garena giftcodes',
      payment_label: '5. Payments & Donations',
      payment_desc: 'Generate VietQR payment invoices & support bot development',
      admin_label: '6. Server Administration',
      admin_desc: 'Manage RBAC, VietQR workflow, auto-posting & notices',
    },

    // Page Specific Written Prose
    pages: {
      1: {
        heading: '# Help Center — Bot Delta',
        intro:
          '**Bot Delta** is a dedicated Discord assistant for **Delta Force (Garena Server)** players.\n🌐 **Bilingual Support**: Seamlessly adapts to your Discord client language (Vietnamese ⟷ English).',
        step_title: '### 3 Quick Steps to Get Started:',
        step_1: '1. **`/df link`**: Get your link token & install the **DF Toolbox** extension.',
        step_2:
          '2. **`/df stats`**: View your combat identity card (K/D, survival rate, rank, matches).',
        step_3: '3. **`/df code show`**: Access today’s safe vault codes across all 6 maps.',
        nav_title: '### Navigation Guide:',
        nav_1: '• Select functional categories using the **Dropdown Menu** below.',
        nav_2: '• Use **[ Previous ]** / **[ Next ]** buttons to navigate through pages.',
        nav_3:
          '• Click **[ Download Extension ]** to get the DF Toolbox installation file directly.',
      },
      2: {
        heading: '# Combat Profiles & Player Stats',
        note: '*Note: You must link your account using `/df link` for the bot to fetch stats from Delta Force HQ.*',
      },
      3: {
        heading: '# Tactics, Maps & Weapon Meta',
        note: '',
      },
      4: {
        heading: '# DF Toolbox & Account Linking',
        intro:
          '**DF Toolbox** is a Chrome extension for linking your game account and auto-redeeming built-in Garena giftcodes.',
        features_title: '### What it does:',
        feature_1: '• Auto-redeems the preloaded starter Garena giftcode list.',
        feature_2:
          '• Sends your session only after you click confirm; never sees your password or OTP.',
        feature_3:
          '• Fetches your stats, match history, and red vault items directly when you run a command.',
        install_title: '### Safe Setup Guide (PC, or Orion iOS / Kiwi Android):',
        install_1:
          '1. **Log in to Garena first:** Open Delta Force HQ and finish logging in before installing the extension.',
        install_2:
          '2. Click **[ Download Extension ]** below to download `DF-Extension.zip` and extract it.',
        install_3:
          '3. Open Chrome/Edge -> go to `chrome://extensions/` -> enable **Developer mode**.',
        install_4: '4. Click **Load unpacked** -> select the extracted folder to finish.',
      },
      5: {
        heading: '# VietQR Payments & Donations',
        intro:
          'Automated payment processing with VietQR (NAPAS 247) and donation support via PayOS gateway.',
        vietqr_title: '### Customer Orders & Invoices:',
        donate_title: '### Support Bot Development (Donate):',
        donate_desc:
          '• Run `/donate [amount]` to create a PayOS payment link to support bot infrastructure costs.',
      },
      6: {
        heading: '# Server Administration & Bot Operations',
        intro:
          'Administrative commands reserved for **Server Owners**, **Administrators**, and designated **Moderators**.',
      },
    },
  },

  // ─── Descriptions & Examples for End-User Commands ───
  commands: {
    'df.stats': {
      desc: 'Display combat identity card (K/D, extraction rate, rank tier, matches) & season selector.',
      example: '/df stats season:s4 player:123456789012345678',
    },
    'df.daily': {
      desc: 'Comprehensive summary report of your combat performance today.',
      example: '/df daily',
    },
    'df.history': {
      desc: 'View recent match history for the last 1–20 deployments (operator, map, extraction result).',
      example: '/df history limit:10',
    },
    'df.match': {
      desc: 'Inspect detailed results of a specific match (with auto-suggested recent 5 matches).',
      example: '/df match match_id:1234567890',
    },
    'df.vault': {
      desc: 'Red Item Trophy Hall — Showcase of rare treasures extracted & appraisal valuation.',
      example: '/df vault',
    },
    'df.map': {
      desc: 'Map tactical guides, safe locations, evacuation routes & 3D simulation links at deltaforcetools.gg.',
      example: '/df map map_name:zero_dam',
    },
    'df.build': {
      desc: 'Garena meta weapon build library with mode/class filtering and 1-tap code copy.',
      example: '/df build weapon:m4a1 mode:havoc',
    },
    'df.giftcode': {
      desc: 'Get 200+ starter giftcodes and tools to auto-redeem rewards on Garena.',
      example: '/df giftcode',
    },
    'df.code.show': {
      desc: 'Today’s safe vault combination codes for all 6 maps (auto-updated daily).',
      example: '/df code show page:1',
    },
    'df.code.status': {
      desc: 'Check the status of today’s safe vault codes synchronization.',
      example: '/df code status',
    },
    'df.market': {
      desc: 'Check market commodity prices & workbench crafting profit margins from the HQ API.',
      example: '/df market item:titanium',
    },
    'df.workshop': {
      desc: 'View optimal crafting recommendations at the Underground Base Workshop.',
      example: '/df workshop',
    },
    'df.link': {
      desc: 'Link your Delta Force HQ account and get DF Toolbox extension.',
      example: '/df link',
    },
    'df.unlink': {
      desc: 'Unlink your Delta Force HQ account from your Discord identity.',
      example: '/df unlink',
    },
    'df.help': {
      desc: 'Display the comprehensive user guide and help manual for Bot Delta.',
      example: '/df help',
    },
    team: {
      desc: 'Post or find squad recruitment for rank climb by map, mode & automated voice dispatch.',
      example: '/team',
    },
    'pay.create': {
      desc: 'Create an automated VietQR bank transfer payment invoice.',
      example: '/pay create amount:50000 description:ServiceInvoice',
    },
    'pay.history': {
      desc: 'View your VietQR transaction payment history in this server.',
      example: '/pay history',
    },
    'pay.top': {
      desc: 'View top spending and supporter leaderboards in this server.',
      example: '/pay top',
    },
    donate: {
      desc: 'Generate a PayOS payment link to support bot server operating costs.',
      example: '/donate amount:20000',
    },

    // ─── Administration & Configuration Commands (BM-01 & BM-02) ───
    'config.roles.set': {
      desc: 'Configure RBAC permissions for administrative and member roles.',
      example: '/config roles set role_type:bot_admin role:@AdminRole',
    },
    'config.roles.view': {
      desc: 'View current role-based access control (RBAC) configuration.',
      example: '/config roles view',
    },

    'config.welcome.setchannel': {
      desc: 'Select the channel for automated new member welcome messages.',
      example: '/config welcome setchannel channel:#welcome',
    },
    'config.welcome.setrole': {
      desc: 'Set the automatic role assigned to new members upon joining.',
      example: '/config welcome setrole role:@Member',
    },
    'config.welcome.toggle': {
      desc: 'Enable or disable the automated member welcome system.',
      example: '/config welcome toggle enabled:true',
    },
    'config.welcome.status': {
      desc: 'View current member welcome system configuration and status.',
      example: '/config welcome status',
    },
    'config.welcome.test': {
      desc: 'Send a test welcome message to preview layout and formatting.',
      example: '/config welcome test',
    },

    'config.leave.setchannel': {
      desc: 'Select the channel for member departure and farewell notices.',
      example: '/config leave setchannel channel:#farewell',
    },
    'config.leave.toggle': {
      desc: 'Enable or disable member departure notifications.',
      example: '/config leave toggle enabled:true',
    },
    'config.leave.status': {
      desc: 'View current member departure notification configuration.',
      example: '/config leave status',
    },
    'config.leave.test': {
      desc: 'Send a test farewell message to preview layout and formatting.',
      example: '/config leave test',
    },

    'config.booster.setchannel': {
      desc: 'Select the channel for server booster appreciation messages.',
      example: '/config booster setchannel channel:#boosters',
    },
    'config.booster.setrole': {
      desc: 'Set the designated reward role for server boosters.',
      example: '/config booster setrole role:@BoosterRole',
    },
    'config.booster.toggle': {
      desc: 'Enable or disable the server booster appreciation system.',
      example: '/config booster toggle enabled:true',
    },
    'config.booster.status': {
      desc: 'View current server booster configuration status.',
      example: '/config booster status',
    },
    'config.booster.test': {
      desc: 'Send a test booster appreciation message to preview layout.',
      example: '/config booster test',
    },

    'config.container.edit': {
      desc: 'Interactively edit Discord Components V2 message containers.',
      example: '/config container edit type:welcome',
    },
    'config.container.reset': {
      desc: 'Reset Discord Components V2 container layout to default templates.',
      example: '/config container reset type:welcome',
    },

    'config.bot.guilds': {
      desc: 'View list of all Discord servers the bot has joined (Bot Owner).',
      example: '/config bot guilds',
    },
    'config.bot.setannouncechannel': {
      desc: 'Set the designated channel to receive bot update announcements.',
      example: '/config bot setannouncechannel channel:#announcements',
    },
    'config.bot.announce': {
      desc: 'Broadcast feature update announcements to all servers (Bot Owner).',
      example: '/config bot announce preview:true',
    },

    'config.vietqr.set': {
      desc: 'Configure the receiving bank account for automated VietQR payments.',
      example: '/config vietqr set bank:MB account_no:0987654321 account_name:JohnDoe',
    },
    'config.vietqr.workflow': {
      desc: 'Configure payment approval workflow, staff role & feedback ratings.',
      example: '/config vietqr workflow staff_role:@Staff enable_rating:true',
    },
    'config.vietqr.status': {
      desc: 'View current receiving bank account details and payment status.',
      example: '/config vietqr status',
    },
    'config.vietqr.preview': {
      desc: 'Generate a sample VietQR code to preview and test bank scanning.',
      example: '/config vietqr preview amount:50000',
    },
    'config.vietqr.reset': {
      desc: 'Remove and reset all VietQR banking account configuration.',
      example: '/config vietqr reset',
    },

    'df.code.setchannel': {
      desc: 'Set the channel to auto-receive daily 6-map safe vault codes.',
      example: '/df code setchannel channel:#daily-codes',
    },
    'df.code.settime': {
      desc: 'Set daily scheduled time to post safe vault codes (default 08:00).',
      example: '/df code settime time:08:00',
    },
    'df.code.setadminchannel': {
      desc: 'Set the administrative channel for safe codes scheduler error logs.',
      example: '/df code setadminchannel channel:#bot-logs',
    },

    'df.autopost.set': {
      desc: 'Schedule auto-posting for map tactical guides or meta weapon builds.',
      example: '/df autopost set type:map interval_hours:6',
    },
    'df.autopost.toggle': {
      desc: 'Toggle automated tactical guide and weapon build broadcasting.',
      example: '/df autopost toggle',
    },
    'df.autopost.status': {
      desc: 'View auto-posting schedules and channel broadcast status.',
      example: '/df autopost status',
    },
    'df.autopost.run': {
      desc: 'Immediately trigger a tactical guide or weapon build broadcast.',
      example: '/df autopost run type:map',
    },
  },

  // ─── Subscription & VietQR Billing ───
  sub: {
    btn_buy: 'Extend Plan',
    btn_trial: '3-Day Free Trial',
    btn_trial_used: 'Trial Used',
    btn_key: 'Redeem Key',
    packages_title: '## Choose a subscription plan',
    packages_body:
      '• **1 Month (30 days):** 149,000 VND\n' +
      '• **3 Months (90 days):** 399,000 VND (save 10%)\n' +
      '• **6 Months (180 days):** 699,000 VND (save 22%)\n\n' +
      'Scan the VietQR code to transfer; your plan activates automatically.',
    pkg_1m: '1 Month (149k)',
    pkg_3m: '3 Months (399k)',
    pkg_6m: '6 Months (699k)',
    btn_back: 'Back',
    qr_title: '## Scan VietQR to pay',
    qr_meta: '**{amount} VND** ({days} days) • Expires <t:{expiry}:R>',
    qr_waiting: 'Waiting for bank transfer... (#{orderCode})',
    btn_recheck: 'Re-check',
    btn_open_checkout: 'Open checkout',
    key_modal_title: 'Redeem License Key',
    key_modal_label: 'License Key (KLB-XXXX-XXXX-XXXX-XXXX)',
    invalid_pkg: 'Invalid subscription package.',
    payos_create_failed: 'Could not create payment link ({error}). Please try again later.',
    trial_activated: '3-day free trial activated.\nExpires: <t:{expiry}:f> (<t:{expiry}:R>).',
    trial_already_used: 'This server has already used its 3-day free trial.',
    key_rate_limited: 'Too many failed key attempts. Please wait 15 minutes before trying again.',
    key_redeemed: 'Key redeemed (+{days} days).\nNew expiry: <t:{expiry}:f> (<t:{expiry}:R>).',
    key_invalid: 'Invalid license key. Please check and try again.',
    key_used: 'This key has already been used.',
    key_expired: 'This key has expired.',
    recheck_invalid: 'Invalid order code.',
    recheck_paid:
      'Payment confirmed for order #{orderCode} (+{days} days).\nNew expiry: <t:{expiry}:f> (<t:{expiry}:R>).',
    recheck_already: 'Order #{orderCode} was already activated.',
    recheck_pending:
      'Order #{orderCode} is still waiting for bank confirmation. Please wait 30 seconds and check again.',
    recheck_cancelled:
      'Order #{orderCode} expired or was cancelled. Please create a new order in /setup.',
    recheck_error:
      'Could not verify the order right now ({error}). The system will retry automatically.',
  },

  // ─── Carry Service ───
  keo: {
    expired_title: '## Carry Service Paused',
    expired_body:
      'Automated order creation is paused because this server subscription expired.\n' +
      'Server admins can run `/setup` to activate a trial or renew.',
    entitlement_blocked:
      'Carry service subscription has expired on this server. Admins can renew via `/setup`.',
  },
  // ─── Admin Console (/admin) ───
  admin: {
    test_card_sent: '✅ Successfully sent test {name} card to <#{channelId}>!',
    notice_channel_not_set:
      '⚠️ {name} announcement channel is not configured yet. Please select a channel first!',
    not_assigned: '*Not assigned*',
    enabled: '🟢 Enabled',
    disabled: '🔴 Disabled',
    not_configured: '*Not configured*',
    vietqr_not_configured: '*Not configured*',
    keo_not_configured: '*Not configured*',
    dispatch_channel: 'Dispatch channel',
    worker_role: 'Worker role',
    expired_not_activated: '🔴 Expired / Not activated',
    unlimited: '🟢 Unlimited',
    license: 'License',
    edit: 'Edit',
    set_up: 'Set Up',
    server_control_center: '## Server Control Center',
    refresh: 'Refresh',
    updated_at: 'Updated at',
    staff_permissions: 'Staff & Permissions',
    daily_vault_codes: 'Daily Vault Codes',
    channel: 'Channel',
    automated_notices: 'Automated Notices',
    welcome: 'Welcome',
    leave: 'Leave',
    vietqr_transfer: 'VietQR Transfer',
    carry_service_l_o_b: 'Carry Service (Lão Bản)',
    user_guide: '📖 User Guide',
    support_server: '💬 Support Server',
    welcome_2: '🎉 Welcome',
    leave_2: '👋 Leave',
    server_booster: '💎 Server Booster',
    automated_notices_hub: '## Automated Notices Hub',
    booster: '💎 Booster',
    select_channel_for: 'Select channel for {tabLabel}...',
    select_auto_role_for: 'Select auto-role for {tabLabel}...',
    edit_card: '🎨 Edit Card',
    test_send: '🚀 Test Send',
    back: '◀ Back',
    unset_chan: '🗑️ Unset Chan',
    header: '📌 Header',
    media_attached: '🖼️ Media ✓',
    media_empty: '🖼️ Media',
    hide_sep: '➖ Hide Sep',
    show_sep: '➖ Show Sep',
    save_card: '💾 Save Card',
    reset_default: '🔄 Reset Default',
    cancel: '◀ Cancel',
    text_lines_one_entry_per: 'Text Lines (one entry per line)',
    edit_message_lines: 'Edit Message Lines ({currentTab})',
    header_template: 'Header Template',
    edit_header: 'Edit Header ({currentTab})',
    accent_hex_color_e_g: 'Accent Hex Color (e.g. #5865F2)',
    edit_accent_color: 'Edit Accent Color ({currentTab})',
    image_gif_url: 'Image / GIF URL',
    media_alt_description: 'Media Alt Description',
    edit_media_gif: 'Edit Media / GIF ({currentTab})',
    daily_safe_vault_codes_channel: '## Daily Safe Vault Codes Channel',
    member_welcome_notice_channel: '## Member Welcome Notice Channel',
    channel_auto_posts_daily_safe:
      '**Channel**: {currentStatus}\n\nAuto-posts daily safe codes for 6 maps at {time} (UTC+7).',
    channel_sends_a_welcome_card:
      '**Channel**: {currentStatus}\n\nSends a welcome card with member avatar when joining.',
    back_to_console: '◀ Back to Console',
    unset_channel: '🗑️ Unset Channel',
    bot_management_permissions_rbac: '## Bot Management Permissions (RBAC)',
    bot_admin_full_authority_to:
      '**Bot Admin**: {adminRoleTag}\n*Full authority to configure and manage the bot.*\n\n**Moderator**: {modRoleTag}\n*Manage vault codes and verify VietQR payments.*',
    select_admin_role: '👑 Select server role to grant Bot Admin access...',
    select_mod_role: '🛡️ Select server role to grant Moderator access...',
    remove_admin: '🗑️ Remove Admin',
    remove_mod: '🗑️ Remove Mod',
    all_categories_not_set: '*All categories / Not set*',
    delta_force_carry_service_setup: '## Delta Force Carry Service Setup',
    select_dispatch_channel_for_carry: '🎯 Select dispatch channel for carry orders...',
    select_ticket_category_to_listen: '📁 Select ticket category to listen for new orders...',
    select_worker_role_authorized_to: '🛠️ Select Worker role authorized to claim orders...',
    vip_roles: '👑 VIP Roles',
    feedback_channel: '⭐ Feedback Channel',
    reset_carry_config: '🗑️ Reset Carry Config',
    vip_customer_roles_l_o: '## VIP Customer Roles (Lão Bản Tiers)',
    tier_1_500k_tier_2:
      '• **Tier 1 (>= 500k)**: {t1Tag}\n• **Tier 2 (>= 3,000k)**: {t2Tag}\n• **Tier 3 (>= 10,000k)**: {t3Tag}\n\n*Automatic tier upgrade when spending thresholds are met.*',
    select_role_for_tier_1: '🥉 Select role for Tier 1 (>= 500k)...',
    select_role_for_tier_2: '🥈 Select role for Tier 2 (>= 3,000k)...',
    select_role_for_tier_3: '🥇 Select role for Tier 3 (>= 10,000k)...',
    back_to_carry_setup: '◀ Back to Carry Setup',
    clear_vip_roles: '🗑️ Clear VIP Roles',
    not_configured_private_reply_only: '*Not configured (private reply only)*',
    vietqr_workflow_feedback_setup: '## VietQR Workflow & Feedback Setup',
    feedback_channel_where_customer_reviews:
      '**Feedback Channel**: {feedbackChanTag}\n*Where customer reviews and ratings are posted publicly.*\n\n**Staff Approver**: {staffRoleTag}\n*Authorized staff to confirm or cancel payments.*\n\n**Star Ratings**: {ratingStatus}\n*Allow customers to submit 1–5 star reviews after order completion.*',
    select_channel_to_receive_5: '⭐ Select channel to receive 5-star customer feedback...',
    select_staff_role_authorized_to: '🛡️ Select Staff role authorized to approve/cancel orders...',
    disable_ratings: '⭐ Disable Ratings',
    enable_ratings: '⭐ Enable Ratings',
    reset_workflow: '🗑️ Reset Workflow',
    cannot_access_channel_check_bot:
      '⚠️ Cannot access channel <#{channelId}>. Check bot permissions.',
    failed_to_send_test_message:
      '❌ Failed to send test message. Check bot permissions in target channel.',
    comprehensive_bot_delta_user_guide:
      '📖 **Comprehensive Bot Delta User Guide:**\n• Run `/df help` to open the full 6-page interactive handbook.',
    vietqr_features_require_an_active:
      '🔒 VietQR features require an active subscription (3-day Trial, License Key, or PayOS plan). Open **Carry Service (Lão Bản)** to activate.',
    only_the_server_owner_can:
      '🔒 Only the Server Owner can configure the VietQR receiving bank account.',
    configure_vietqr_banking: 'Configure VietQR Banking',
    bank_code_e_g_mb: 'Bank Code (e.g. MB, VCB, ACB, TPB)',
    bank_account_number: 'Bank Account Number',
    account_holder_name_optional: 'Account Holder Name (Optional)',
    vietqr_features_require_an_active_2:
      '🔒 VietQR features require an active subscription (3-day Trial, License Key, or PayOS plan).',
    invalid_or_unsupported_bank_code: '❌ Invalid or unsupported bank code: `{rawBank}`.',
    account_number_must_be_6:
      '❌ Account number must be 6–25 alphanumeric characters without spaces.',
    account_holder_name_must_be: '❌ Account holder name must be 2–50 alphanumeric characters.',
  },
} as const;
