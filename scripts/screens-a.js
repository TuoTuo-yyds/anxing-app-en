window.XA_SCREENS = window.XA_SCREENS || {};
window.ic = function (name, cls) {
  return '<svg class="ico' + (cls ? ' ' + cls : '') + '"><use href="#i-' + name + '"/></svg>';
};

XA_SCREENS.home = `
<section class="screen active state-default" data-screen="home">
  <div class="home-map" id="homeMap" aria-label="Draggable and zoomable map"></div>
  <div class="home-search" id="homeSearch">
    ${ic('search')}<input id="homeSearchInput" placeholder="Search a place or brand, e.g. Canglong East St. Metro" autocomplete="off">
    <button id="homeSearchBtn" class="home-search-btn" data-action="do-search">Search</button>
  </div>
  <div class="poi-suggest" id="poiSuggest" aria-label="Nearby place suggestions"></div>

  <!-- 3.0 · 可见性 / 反馈：定位状态常驻可见，失败可一键重试，不再靠一闪而过的提示 -->
  <button class="loc-status" id="locStatus" data-action="locate-me" role="status" aria-label="View or retry live location">
    <span class="loc-dot"></span>
    <span class="loc-text" id="locText">Getting your live location…</span>
    <span class="loc-retry" id="locRetry">Retry</span>
  </button>

  <div class="home-floats">
    <button class="float-btn" data-action="risk-popover" aria-label="View risk spots & tips · tap again to hide">${ic('warning')}</button>
    <button class="float-btn" data-action="recenter" aria-label="Back to my location">${ic('pin')}</button>
    <span class="float-state" id="pointsState" role="status">Risk spots hidden</span>
  </div>

  <!-- 3.0 · 可见性 / 社区支持网络：让「附近有人」始终可见 -->
  <button class="nearby-chip" data-tab="community" aria-label="See nearby walkers & guard resources">
    <span class="nearby-pulse"></span>
    <span class="nearby-main"><b>12 nearby</b><small>3 walking the same route · demo data</small></span>
    <span class="nearby-cta">View ↗</span>
  </button>

  <!-- 位置共享状态：默认隐藏，确认共享后常驻可见，点「停止」立即结束。
       兑现「随时可停止」的承诺（可见性 / 反馈 / 用户控制）。 -->
  <div class="share-state is-hidden" id="shareState" role="status" aria-label="Location sharing status">
    <span class="share-state-dot"></span>
    <span class="share-state-copy"><b>Sharing location</b><small id="shareStateCopy">No alarm</small></span>
    <button class="share-state-stop" data-action="help-share-end">Stop</button>
  </div>

  <!-- 使用教程入口：静态元素，页面一打开就存在，不依赖延迟调度或登录状态。
       点「查看」打开 5 步教程；看完或点 × 后本次会话收起，下次打开重新出现。 -->
  <div class="guide-hint" id="guideHint" role="status">
    <span class="guide-hint-ico">${ic('glasses')}</span>
    <span class="guide-hint-copy"><b>New to AnXing?</b><small>5 steps: real GPS · real places · tiered SOS</small></span>
    <button class="guide-hint-go" data-action="open-guide">View</button>
    <button class="guide-hint-x" data-action="dismiss-guide-hint" aria-label="Dismiss guide">${ic('close')}</button>
  </div>

  <div class="risk-popover" id="riskPopover">
    <div class="rp-head"><b>Night-walk tips nearby</b><button data-action="close-risk" aria-label="Close tips & hide spots">${ic('close')}</button></div>
    <div class="risk-item"><span class="risk-dot amber"></span><span><b>Prefer lit main roads</b><small>Lighting data from public maps & route estimation</small></span></div>
    <div class="risk-item"><span class="risk-dot coral"></span><span><b>Conditions may change</b><small>Check your surroundings again before setting out</small></span></div>
  </div>

  <section class="poi-results" id="poiResults" aria-label="Place search results">
    <div class="poi-head"><b id="poiTitle">Place Search</b><button data-action="close-search" aria-label="Close search results">${ic('close')}</button></div>
    <div class="poi-list" id="poiList"></div>
  </section>

  <div class="side-drawer" id="sideDrawer">
    <div class="drawer-head"><b>AnXing · Night Safety</b><small>Night guardian</small><button data-action="close-drawer" aria-label="Close side menu">${ic('close')}</button></div>
    <button data-tab="home">${ic('navigation')}Navigate</button>
    <button data-action="open-route">${ic('route')}Route Safety Analysis</button>
    <button data-tab="community">${ic('users')}Community</button>
    <button data-tab="entertainment">${ic('music')}Companion</button>
    <button data-action="open-ar">${ic('glasses')}AR Glasses</button>
    <button data-tab="profile">${ic('user')}Profile</button>
  </div>
</section>`;

XA_SCREENS.route = `
<section class="screen scroll-screen" data-screen="route">
  <header class="page-head">
    <button class="icon-btn" data-back="home">${ic('back')}</button>
    <div class="head-title"><h2 data-i18n="routeAnalysis">Route Safety Analysis</h2><small data-i18n="routeSub">Sorted by safety first</small></div>
    <button class="icon-btn" data-action="share-trip" aria-label="Share trip">${ic('share')}</button>
  </header>
  <div class="route-dest">${ic('route')}<span>From Hubei Institute of Fine Arts (Canglong Island) to <b data-destination>Canglong East St. Metro Station</b> · Gate A</span><span class="sep">|</span><span>3 routes</span></div>

  <div class="route-map glass">
    <div class="rm-top"><span class="ai-sort">${ic('navigation')} AI safety sort</span><span class="rm-time">1.2 km · 18 min</span></div>
    <svg viewBox="0 0 350 170" class="route-mapsvg">
      <path class="rm-road" d="M-10 145 C90 130 140 80 210 55 S300 30 365 20"/>
      <path class="rm-road" d="M-10 100 C80 110 160 120 230 145 S310 165 365 170"/>
      <path class="rm-line" data-line="A" d="M14 142 C80 128 132 84 198 58 S280 34 336 26"/>
      <path class="rm-line" data-line="B" d="M14 142 C90 140 150 120 210 102 S285 72 336 26"/>
      <path class="rm-line" data-line="C" d="M14 142 C70 160 140 160 200 146 S290 90 336 26"/>
      <g class="rm-marker active" data-route="A"><circle cx="198" cy="58" r="10"/><text x="198" y="62">A</text></g>
      <g class="rm-marker" data-route="B"><circle cx="220" cy="98" r="10"/><text x="220" y="102">B</text></g>
      <g class="rm-marker" data-route="C"><circle cx="258" cy="120" r="10"/><text x="258" y="124">C</text></g>
      <circle class="rm-start" cx="14" cy="142" r="4"/>
    </svg>
    <span class="rm-pin">${ic('pin')}</span>
    <div class="rm-bottom"><span class="rec-chip"><i></i>Recommended Route A</span><span class="lamp-chip">${ic('warning')}Lights 86%</span></div>
  </div>

  <button class="advice-card" data-action="ai-suggest">
    <span class="ai-face small">☺</span>
    <span><b>AnXing Tip</b> Route A adds 3 min for fully lit streets &amp; <em>+28</em> safety</span>
    <small>Updated 21:35</small>
  </button>

  <div class="section-title"><h3>Recommended Routes</h3><small>Safety score computed live</small></div>
  <div class="route-list">
    <button class="route-card selected" data-route="A">
      <span class="route-letter">A<small>Top</small></span>
      <span class="route-info">
        <b>Limiao Rd main line <em>fully lit</em></b>
        <span class="route-meta">${ic('clock')}18 min <i>·</i> 1.2 km <i>·</i> Walk</span>
        <span class="route-tags"><span class="tag mint">Lights 86%</span><span class="tag">CCTV 12</span><span class="tag">Incidents 2</span></span>
        <span class="route-start" data-action="start-nav">${ic('navigation')} Start Navigation</span>
      </span>
      <span class="score-ring sm" style="--p:92;--ring:#7ff0d4" data-action="score-detail"><span>92</span><small>Safety</small></span>
    </button>
    <button class="route-card" data-route="B">
      <span class="route-letter">B</span>
      <span class="route-info"><b>Canglong Branch shortcut</b>
        <span class="route-meta">${ic('clock')}22 min <i>·</i> 1.4 km <i>·</i> Walk</span>
        <span class="route-tags"><span class="tag amber">Lights 61%</span><span class="tag amber">3 alleys</span><span class="tag">Incidents 4</span></span>
        <span class="route-start" data-action="start-nav">${ic('navigation')} Start Navigation</span>
      </span>
      <span class="score-ring sm amber-ring" style="--p:78;--ring:#ffc46b" data-action="score-detail"><span>78</span><small>Safety</small></span>
    </button>
    <button class="route-card" data-route="C">
      <span class="route-letter">C</span>
      <span class="route-info"><b>Canglong Ave. Night Market</b>
        <span class="route-meta">${ic('clock')}15 min <i>·</i> 1.1 km <i>·</i> Walk</span>
        <span class="route-tags"><span class="tag coral">Lights 43%</span><span class="tag coral">Crowded flow</span><span class="tag">Incidents 7</span></span>
        <span class="route-start" data-action="start-nav">${ic('navigation')} Start Navigation</span>
      </span>
      <span class="score-ring sm gray-ring" style="--p:64;--ring:#93a0b5" data-action="score-detail"><span>64</span><small>Safety</small></span>
    </button>
  </div>
  <button class="event-strip glass" data-action="event-detail"><span class="live-dot"></span>Streetlight maintenance on Canglong Branch Rd, 300 m ahead — Route A unaffected ${ic('chevron')}</button>
</section>`;

XA_SCREENS.sos = `
<section class="screen scroll-screen" data-screen="sos">
  <div class="sos-bg"></div>
  <header class="page-head light">
    <button class="icon-btn" data-back="home">${ic('back')}</button>
    <div class="head-title"><h2>Emergency SOS</h2><small>EMERGENCY · One-tap alarm</small></div>
    <button class="sos-cancel-top" data-action="cancel-alarm">${ic('close')} Cancel</button>
  </header>
  <div class="sos-content">
    <div class="alarm-state"><span class="pulse-dot"></span>Alarm sent <i id="alarmSentAt">--:--:--</i></div>
    <h2 class="sos-title">Alarm Activated</h2>
    <p class="sos-desc" id="sosDesc">Help flow started · syncing live location</p>
    <div class="sos-orb-wrap">
      <div class="orb-rings"><i></i><i></i><i></i></div>
      <div class="sos-orb"><b>SOS</b><span id="alarmTimer">00:03</span><small>· sounding ·</small><div class="wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div></div>
      <span class="orb-check">${ic('check')}</span>
    </div>
    <div class="status-card glass">
      <div class="status-row pending" data-status="0"><span class="st-ico mint">${ic('pin')}</span><span><b>Location Sync</b><small id="sosPosSummary">Getting device location…</small></span><span class="st-tag" id="sosPosTag">Working</span></div>
      <div class="status-row pending" data-status="1"><span class="st-ico coral">${ic('phone')}</span><span><b>Calling 110</b><small>Call 00:07 · keep your phone open</small></span><span class="st-tag live">Connecting</span></div>
      <div class="status-row pending" data-status="2"><span class="st-ico amber">${ic('siren')}</span><span><b>Siren Sounding</b><small>Max volume · preparing field recording</small></span><span class="st-tag">Sounding</span></div>
      <div class="status-row pending" data-status="3"><span class="st-ico blue">${ic('glasses')}</span><span><b>AR Glasses Linked</b><small>Violent motion & glasses drop detected — auto alarm</small></span><span class="st-tag done">Triggered</span></div>
    </div>
    <button class="location-card glass" data-action="location-detail" id="sosLocationCard">
      ${ic('pin')}<span><b>Current location · syncing live</b><small id="sosLocationDetail">Getting device location…</small></span>
      <span class="loc-btn">View ${ic('chevron')}</span>
    </button>
    <div class="sos-contacts glass">
      <div class="sos-contacts-head"><b>Contact location sharing</b><small id="sosContactsCount">—</small></div>
      <div id="sosContactList"></div>
    </div>
    <button class="cancel-alarm" data-action="cancel-alarm"><span class="hold-fill"></span>${ic('shield')} I'm safe · Cancel alarm<small>Face scan or passcode required</small></button>
    <p class="sos-footnote">False alarms require identity verification to cancel · field recordings stay in-app · 110 dialing is a demo and will not place a real call</p>
  </div>
</section>`;
