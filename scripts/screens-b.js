XA_SCREENS.entertainment = `
<section class="screen scroll-screen" data-screen="entertainment">
  <header class="page-head flat">
    <div class="head-title left"><h2 data-i18n="entertainment">Companion</h2><small data-i18n="entertainmentSub">Long night roads — let sound walk with you</small></div>
    <button class="icon-btn" data-action="ar-entry">${ic('glasses')}</button>
  </header>
  <button class="glasses-card glass" data-action="ar-entry">
    <span class="g-logo">${ic('glasses')}</span>
    <span><b>AnXing AR Glasses</b><small><i class="online-dot"></i>Connected · Battery 82%</small></span>
    <span class="g-modes">Glasses lyrics ${ic('chevron')}</span>
  </button>

  <div class="player-card glass">
    <div class="player-top"><span class="playing-tag" id="playingTag">${ic('music')} <span id="playingTagText">Not playing</span></span><span class="hires">HI-RES</span></div>
    <button class="source-row" data-action="music-source"><span>${ic('music')} <b data-i18n="musicSource">Audio Source</b></span><span id="musicSourceLabel">Import audio to play directly</span>${ic('chevron')}</button>
    <div class="track-row">
      <div class="track-info"><h3 id="trackTitle">GG Bond DJ (Orchestral)</h3><small id="trackArtist">Soda Music · Full song</small><em id="trackSubtitle">Import audio, tap play to hear it</em><div class="lyric-marquee"><span id="trackLyric">"GG Bond DJ (Orchestral)" — import audio · tap play in Audio Source</span></div></div>
      <div class="vinyl cover-fruity" id="vinyl"><span><b>GG Bond DJ</b><small>Companion Playlist</small></span></div>
    </div>
    <div class="progress"><span id="trackProgress" style="width:0%"></span></div>
    <div class="progress-time"><span id="trackCurrent">0:00</span><span id="trackDuration">--:--</span></div>
    <div class="player-controls">
      <button data-action="prev">${ic('prev')}</button>
      <button class="play-btn" data-action="play">${ic('play')}</button>
      <button data-action="next">${ic('next')}</button>
      <button class="vol-btn" data-action="volume">${ic('volume')}</button>
    </div>
    <div class="volume-row" id="volumeRow"><span>Volume</span><input type="range" min="0" max="100" value="60" id="volumeSlider"></div>
    <div class="player-foot"><span class="synced-dot" id="syncDot"></span><span id="syncLabel">Lyrics synced to glasses</span> <button data-action="lyric-sync" class="sync-btn">On</button></div>
  </div>

  <button class="bs-entry" data-action="open-bottom-sheet">
    <span class="bs-entry-ico">${ic('layers')}</span>
    <span class="bs-entry-txt"><b>Immersive Companion · Bottom Panel</b><small>Video / music · two-anchor gestures · SOS always on</small></span>
    ${ic('chevron', 'go')}
  </button>

  <div class="section-title"><h3 data-i18n="audioBook">Companion Audiobooks</h3><small data-i18n="bookSubtitle">Fanqie Novel integration — immersive listening inside AnXing</small></div>
  <div class="fanqie-account glass">
    <span class="fq-logo">${ic('play')}</span>
    <span><b data-i18n="fanqieQuickLogin">Fanqie Novel Quick Sign-in</b><small id="fanqieAccountSub" data-i18n="fanqieLoginSub">Sign in to listen to Fanqie featured novels</small></span>
    <button id="fanqieAccountBtn" data-action="fanqie-login" data-i18n="fanqieLogin">Sign in to Fanqie Novel</button>
  </div>
  <div class="book-toolbar">
    <div class="bk-tabs"><button class="active" data-action="book-tab" data-tab-type="featured" data-i18n="fanqieFeatured">Featured</button><button data-action="book-tab" data-tab-type="favorites" data-i18n="fanqieCustom">My Bookshelf</button></div>
    <button class="bk-refresh" data-action="book-refresh">${ic('settings')}<span data-i18n="refreshBooks">Refresh</span></button>
  </div>
  <div class="book-grid" id="fanqieBookGrid"></div>
  <button class="fanqie-add" data-action="fanqie-add">${ic('plus')}<span data-i18n="fanqieAdd">Sync My Bookshelf</span>${ic('chevron')}</button>

  <div class="playlists">
    <button class="playlist p1 active" data-playlist-card="night" data-action="open-playlist" data-playlist="night"><span>${ic('music')}</span><b data-i18n="playlistNight">Companion Playlist</b><small>3 songs · GG Bond / Boonie Bears / Military</small>${ic('chevron')}</button>
    <button class="playlist p2" data-playlist-card="rain" data-action="open-playlist" data-playlist="rain"><span>${ic('glasses')}</span><b data-i18n="playlistRain">Rainy Night White Noise</b><small>White noise · 2 ambient tracks</small>${ic('chevron')}</button>
  </div>
</section>`;

XA_SCREENS.community = `
<section class="screen scroll-screen" data-screen="community">
  <div class="cm-top-band">
    <header class="page-head flat">
      <div class="head-title left"><h2>Community</h2><small>Never walk the night alone</small></div>
      <button class="cm-profile-card" data-action="community-profile" aria-label="Tap to edit profile">
        <span class="cm-profile-meta"><b>AnXing User</b><small>ID 10086</small><em>Tap to edit profile</em></span>
        <span class="cm-profile-avatar">A</span>
        ${ic('chevron')}
      </button>
    </header>
  </div>

  <section class="cm-zone cm-zone-shop">
    <div class="cm-zone-head">
      <span class="cm-zone-no">01</span>
      <span class="cm-zone-title"><h3>AnXing Store</h3><small>Quality gear · Genuine brands</small></span>
    </div>
    <button class="cm-shop-entry" data-action="go-shop">
      <span class="cm-shop-entry-ico">${ic('moon')}</span>
      <span><b>Enter AnXing Store</b><small>Night gear & safety essentials · Separate page</small></span>
      ${ic('chevron')}
    </button>
  </section>
  <div class="cm-zone-divider"></div>

  <section class="cm-zone cm-zone-buddy" id="cmBuddy">
    <div class="cm-zone-head">
      <span class="cm-zone-no">02</span>
      <span class="cm-zone-title"><h3>Buddy Match</h3><small id="cmQuota">3 free trials</small></span>
    </div>
    <p class="cm-zone-desc">Find a night-walk buddy & book a companion walk · pre-booked, not instant matching</p>
    <div id="cmVerify"></div>
    <div class="cm-benefit"><span>${ic('shield')}</span><div><b>Same-route AI matching</b><small>Matches people walking the same stretch of route — exact start and end need not match</small></div></div>
    <button class="cm-primary" data-action="buddy-publish">${ic('plus')} Post a Buddy Booking</button>
  </section>
  <div class="cm-zone-divider"></div>

  <section class="cm-zone cm-zone-res">
    <div class="cm-zone-head">
      <span class="cm-zone-no">03</span>
      <span class="cm-zone-title"><h3>My Bookings</h3><small>View AI match results</small></span>
    </div>
    <div id="cmReservations"></div>
    <p class="cm-note">Navigation, music and audiobooks are free forever · Buddy Match includes <b>3 free trials</b>, then becomes a VIP premium benefit</p>
  </section>
</section>`;

XA_SCREENS.buddyProfile = `
<section class="screen scroll-screen" data-screen="buddyProfile">
  <header class="page-head">
    <button class="icon-btn" data-back="community">${ic('back')}</button>
    <div class="head-title"><h2>Personal Profile</h2><small>Public info · desensitized</small></div>
  </header>
  <div class="bp-card glass">
    <span class="bp-avatar">A</span>
    <span class="bp-main"><b>AnXing User</b><small>Night Walker Lv.3 · Canglong Island, Wuhan</small></span>
  </div>
  <div class="bp-verified">${ic('shield')}<span><b>Identity verified</b><small>ID check passed · required for Buddy Match</small></span></div>
  <div class="section-title"><h3>Public Information</h3><small>Desensitized only · privacy protected</small></div>
  <div class="menu-group bp-fields">
    <div><span class="menu-ico mint">${ic('user')}</span><span>Gender</span><small>Female</small></div>
    <div><span class="menu-ico amber">${ic('clock')}</span><span>Age Range</span><small>20–25</small></div>
    <div><span class="menu-ico blue">${ic('pin')}</span><span>Usual Area</span><small>Canglong Island, Wuhan</small></div>
    <div><span class="menu-ico mint">${ic('route')}</span><span>Walking Preference</span><small>Lit main roads · 21:00–23:00</small></div>
  </div>
  <div class="bp-privacy">${ic('lock')}<span><b>Privacy Notice</b><small>Real name, phone number, home address and live location are never shown publicly; only desensitized fields such as gender and age range are displayed, and identity verification shows only the pass result.</small></span></div>
  <button class="primary-btn" data-action="go-community">Back to Community</button>
</section>`;

XA_SCREENS.shop = `
<section class="screen scroll-screen" data-screen="shop">
  <header class="page-head">
    <button class="icon-btn" data-back="community">${ic('back')}</button>
    <div class="head-title"><h2>AnXing Store</h2><small>Quality gear · Genuine brands</small></div>
  </header>
  <div class="cm-panel" id="cmShop">
    <div class="cm-benefit shop"><span>${ic('shield')}</span><div><b>Genuine guarantee · 7-day free returns</b><small>Concept demo store · no real orders or charges</small></div></div>
    <div class="cm-section-head"><h3>Night Essentials</h3><small>Built for night safety</small></div>
    <div class="cm-goods" id="cmGoods"></div>
    <p class="cm-note">All items above are concept demos — no real orders or charges.</p>
  </div>
</section>`;

XA_SCREENS.ar = `
<section class="screen scroll-screen" data-screen="ar">
  <header class="page-head">
    <button class="icon-btn" data-back="entertainment">${ic('back')}</button>
    <div class="head-title"><h2>AnXing AR</h2><small><span data-i18n="arSub">Glasses Console</span> · XA-0281</small></div>
    <button class="icon-btn" data-action="ar-settings">${ic('settings')}</button>
  </header>
  <div class="ar-device glass">
    <div class="ar-device-top"><span class="g-logo sm">${ic('glasses')}</span><span><b>AnXing AR Glasses</b><small>Night-enhanced edition · Frame XA-0281</small></span><span class="connected">Connected</span></div>
    <div class="ar-preview">
      <img src="assets/ar-preview.jpg" alt="AR glasses live lens view">
      <button class="ar-full" data-action="ar-full">1080P ⛶</button>
    </div>
    <div class="ar-device-status"><span>82% <small>Battery</small></span><span class="wear-status">${ic('check')} Wearing <small>Tap</small></span><span>${ic('wifi')} Strong <small>Signal</small></span></div>
    <p class="ar-hint">Double-tap temple to switch mode · hold 3 s for SOS <span>v1.4.2</span></p>
  </div>

  <div class="section-title"><h3>Usage Modes</h3><small>Synced on glasses</small></div>
  <div class="mode-grid">
    <button class="mode-card active" data-mode="3D Navigation"><span class="mode-ico mint">${ic('navigation')}</span><b>3D Navigation</b><small>Heads-up guidance</small><span class="on-tag">ON</span></button>
    <button class="mode-card" data-mode="Lyrics Mode"><span class="mode-ico amber">${ic('music')}</span><b>Lyrics Mode</b><small>Synced with music</small><span class="on-tag">3 songs</span></button>
    <button class="mode-card" data-mode="Games"><span class="mode-ico blue">${ic('plus')}</span><b>Games</b><small>Night mini-games</small><span class="on-tag">2 titles</span></button>
  </div>

  <div class="section-title"><h3>Navigation Controls</h3><small>Same button system as Home</small></div>
  <div class="ar-nav-actions">
    <button class="primary-btn" data-action="start-ar-nav">${ic('navigation')}Start AR Navigation<small>~18 min</small></button>
    <button class="ghost-btn ar-end" data-action="end-nav" hidden>${ic('close')}Exit Navigation</button>
    <button class="square-btn" data-action="find-glasses" aria-label="Find glasses">${ic('pin')}</button>
  </div>

  <div class="section-title"><h3>Safety Sensing</h3><small id="armedText">Auto-alarm ready</small></div>
  <div class="sensing-card glass">
    <div class="sensing-head"><span class="mint">${ic('shield')}</span><span><b>Safety sensing ON</b><small>All sensors working normally</small></span><span class="armed">ARMED</span></div>
    <div class="sensing-grid">
      <button class="sense on" data-sense="Motion"><span>${ic('navigation')} Motion Detection</span><small>Falls / violent motion</small><i></i></button>
      <button class="sense on" data-sense="Drop"><span>${ic('glasses')} Drop Detection</span><small>Frame off face</small><i></i></button>
      <button class="sense on" data-sense="Cry"><span>${ic('siren')} Call-for-help Detection</span><small>Voice keywords</small><i></i></button>
    </div>
    <p class="sensing-foot">Before any auto action triggers, it sends your location and alerts your emergency contacts</p>
  </div>

  <div class="audio-card glass"><span class="audio-ico">${ic('volume')}</span><span><b>Open-ear audio</b><small>Non-in-ear · you can hear your surroundings</small></span><input type="range" min="0" max="100" value="65" id="arVolume"></div>
  <p class="ar-connected">${ic('check')} Paired · protecting for 1 h 12 min</p>
</section>`;

XA_SCREENS.profile = `
<section class="screen scroll-screen" data-screen="profile">
  <header class="page-head flat"><div class="head-title left"><h2 data-i18n="profile">Profile</h2><small data-i18n="profileSub">Guard settings & night logs</small></div><button class="icon-btn" data-action="settings-appearance" aria-label="Personalization">${ic('palette')}</button></header>
  <div class="profile-card glass"><span class="profile-avatar">A</span><span><b>AnXing User</b><small>Guarding for 3 nights · Canglong Island, Wuhan</small></span><span class="level">Night Walker Lv.3</span></div>
  <div class="stats-row"><div><b>18</b><small>Safe Trips</small></div><div><b>92</b><small>Avg Safety Score</small></div><div><b id="statContacts">0</b><small>Emergency Contacts</small></div></div>
  <button class="vip-card" data-action="vip-open" id="vipCard">
    <span class="vip-crown">${ic('shield')}</span>
    <span class="vip-copy"><b>AnXing VIP · Premium Benefits</b><small id="vipStatus">Tap to see member perks</small></span>
    ${ic('chevron')}
  </button>
  <div class="profile-divider"><b>Guardian Management</b><small>Contacts · Routes · Records</small></div>
  <div class="menu-group">
    <button data-action="contacts-manage"><span class="menu-ico mint">${ic('users')}</span><span data-i18n="contacts">Emergency Contacts</span><small id="contactsCount">0 added</small>${ic('chevron')}</button>
    <button data-action="routes-manage"><span class="menu-ico amber">${ic('route')}</span><span data-i18n="routes">My Safe Routes</span><small id="routesCount">2 saved</small>${ic('chevron')}</button>
    <button data-menu="history"><span class="menu-ico blue">${ic('clock')}</span><span data-i18n="history">Guard Logs</span>${ic('chevron')}</button>
    <button data-action="recordings"><span class="menu-ico coral">${ic('mic')}</span><span>Guardian Recordings</span><small id="recordCount">0 clips</small>${ic('chevron')}</button>
  </div>
  <div class="section-title profile-section"><h3 data-i18n="settings">Settings</h3><small data-i18n="settingsSub">Guard preferences & account</small></div>
  <div class="menu-group">
    <button data-action="settings"><span class="menu-ico mint">${ic('settings')}</span><span data-i18n="settings">Settings</span><small data-i18n="settingsPageSub">Personal, safety & device</small>${ic('chevron')}</button>
    <button data-action="open-guide"><span class="menu-ico blue">${ic('glasses')}</span><span>User Guide</span><small>Feature guide & demos</small>${ic('chevron')}</button>
  </div>
  <div class="menu-group">
    <button data-action="feedback"><span class="menu-ico amber">${ic('comment')}</span><span data-i18n="feedback">Feedback</span><small data-i18n="feedbackSub">Contact support</small>${ic('chevron')}</button>
  </div>
  <div class="menu-group account-actions">
    <button data-action="switch-account"><span class="menu-ico blue">${ic('users')}</span><span data-i18n="switchAccount">Switch Account</span>${ic('chevron')}</button>
    <button data-action="logout-confirm" class="logout-row"><span class="menu-ico coral">${ic('close')}</span><span data-i18n="logout">Sign Out</span>${ic('chevron')}</button>
  </div>
  <p class="version">AnXing · Night-Walk Safety System V3.0 · Eight-Principles Edition</p>
</section>`;

XA_SCREENS.guard = `
<section class="screen scroll-screen settings-screen" data-screen="guard">
  <header class="page-head">
    <button class="icon-btn" data-back="settings">${ic('back')}</button>
    <div class="head-title"><h2>Guardian Features</h2><small>Location follow, radar scan & voice alerts</small></div>
  </header>

  <div class="pz-hero glass">
    <span class="pz-hero-ico">${ic('shield')}</span>
    <span><b>Night Guard Switches</b><small>Toggle as needed — all settings stay on this device</small></span>
  </div>

  <div class="pz-block">
    <div class="pz-block-head"><div><b>Safety & Location</b><small>SOS buffer & 4 real-time guard abilities</small></div></div>
    <div class="pz-body guard-settings" id="guardSettings"></div>
  </div>
  <p class="version">AnXing · Night-Walk Safety System V3.0 · Eight-Principles Edition</p>
</section>`;

XA_SCREENS.settings = `
<section class="screen scroll-screen settings-screen" data-screen="settings">
  <header class="page-head">
    <button class="icon-btn" data-back="profile">${ic('back')}</button>
    <div class="head-title"><h2 data-i18n="settings">Settings</h2><small data-i18n="settingsPageSub">Personal, safety & device</small></div>
  </header>

  <div class="settings-hero glass">
    <span class="profile-avatar">A</span>
    <span><b>AnXing User</b><small data-i18n="settingsSub">Guard preferences & account</small></span>
    <span class="level">Lv.3</span>
  </div>

  <div class="settings-block" id="settingsPersonalize">
    <div class="settings-block-head"><span><b>Personalization</b><small>Appearance, dark mode, theme color & map marker style</small></span></div>
    <div class="pz-block">
      <div class="pz-block-head"><div><b>Appearance</b><small id="appearanceLabel">System / Dark / Light</small></div></div>
      <div class="pz-body" id="pzAppearance"></div>
    </div>
    <div class="pz-block">
      <div class="pz-block-head"><div><b>Theme Color</b><small>Accent color only — does not affect light/dark mode</small></div></div>
      <div class="pz-body" id="pzTheme"></div>
    </div>
    <div class="pz-block">
      <div class="pz-block-head"><div><b>Map Markers</b><small>Streetlights / CCTV / safe spots / poor lighting</small></div></div>
      <div class="pz-body" id="pzMarkers"></div>
    </div>
    <div class="menu-group">
      <button data-action="settings-language"><span class="menu-ico blue">${ic('glasses')}</span><span data-i18n="language">Language</span><small data-i18n="languageName">English</small>${ic('chevron')}</button>
    </div>
  </div>

  <div class="settings-block">
    <div class="settings-block-head"><span><b>Guardian Features</b><small>Location follow, radar scan, voice alerts & alarm buffer</small></span></div>
    <div class="menu-group">
      <button data-action="guard-settings"><span class="menu-ico mint">${ic('shield')}</span><span>Guardian Feature Settings</span><small>4 switches · alarm buffer</small>${ic('chevron')}</button>
    </div>
  </div>

  <div class="settings-block">
    <div class="settings-block-head"><span><b data-i18n="securityPrivacySettings">Security & Privacy</b><small data-i18n="securityPrivacySub">Permissions, account & access</small></span></div>
    <div class="menu-group">
      <button data-action="privacy-settings"><span class="menu-ico mint">${ic('lock')}</span><span data-i18n="privacyManage">Privacy & Permissions</span><small>4 switches</small>${ic('chevron')}</button>
      <button data-action="route-pref"><span class="menu-ico blue">${ic('navigation')}</span><span>Route Preference</span><small id="routePrefLabel">Night-first · Safety first</small>${ic('chevron')}</button>
      <button data-action="account-security"><span class="menu-ico amber">${ic('users')}</span><span data-i18n="accountSecurity">Account & Security</span><small data-i18n="deviceBound">Device bound</small>${ic('chevron')}</button>
    </div>
  </div>

  <div class="settings-block">
    <div class="settings-block-head"><span><b>Real Map Service</b><small>Real China-wide place search · meter-level coordinates</small></span></div>
    <div class="menu-group">
      <button data-action="geo-key"><span class="menu-ico mint">${ic('pin')}</span><span>Map Service Status</span><small id="geoKeyState">Enabled · meter-level accuracy</small>${ic('chevron')}</button>
      <button data-action="geo-locate"><span class="menu-ico blue">${ic('navigation')}</span><span>My Live Location</span><small id="geoLocState">GPS / BeiDou live fix</small>${ic('chevron')}</button>
    </div>
  </div>

  <div class="settings-block">
    <div class="settings-block-head"><span><b data-i18n="otherSettings">Other Settings</b><small data-i18n="otherSub">About, device & help</small></span></div>
    <div class="menu-group">
      <button data-menu="about"><span class="menu-ico blue">${ic('shield')}</span><span data-i18n="about">About AnXing</span>${ic('chevron')}</button>
      <button data-menu="device"><span class="menu-ico amber">${ic('glasses')}</span><span data-i18n="device">AR Glasses Device</span><small>Connected</small>${ic('chevron')}</button>
      <button data-action="feedback"><span class="menu-ico mint">${ic('comment')}</span><span data-i18n="feedback">Feedback</span><small data-i18n="contactService">Contact online support</small>${ic('chevron')}</button>
    </div>
  </div>

  <div class="menu-group account-actions">
    <button data-action="switch-account"><span class="menu-ico blue">${ic('users')}</span><span data-i18n="switchAccount">Switch Account</span>${ic('chevron')}</button>
    <button data-action="logout-confirm" class="logout-row"><span class="menu-ico coral">${ic('close')}</span><span data-i18n="logout">Sign Out</span>${ic('chevron')}</button>
  </div>
  <p class="version">AnXing · Night-Walk Safety System V3.0 · Eight-Principles Edition</p>
</section>`;
