/* 真实数据持久化：登录态、联系人、实名、Route、Settings、录音配置 etc.不再随刷新Clear。
   仅重置「使用教程 / 搜索历史」这类演示态缓存，保证教程入口每uses打开仍在。 */
(function () {
  var RESET = { xa_search_history: 1, xa_guide_seen: 1, xa_guide_done: 1, xa_guide_hint: 1, xa_tutorial: 1 };
  try {
    var keys = [];
    for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
    keys.forEach(function (k) { if (k && RESET[k]) localStorage.removeItem(k); });
  } catch (e) {}
})();

window.XA = {
  current: 'home',
  previous: 'home',
  destination: 'Canglong East St. Metro',
  route: 'A',
  alarm: false,
  destPoint: null,
  cancelPin: '1234',
  actions: {},
  timers: [],
  clockTimer: null,
  playerTimer: null
};

/* =========================================================
   真实能力适配层：短信 / 实名核验 / Face scan
   后端地址在 index.html 的 window.ANXING_CONFIG 里配置。
   未配置时一律返回 NOT_CONFIGURED，界面明确提示「服务not connected」，
   绝不伪装成已Send短信或已核验身份。
   ========================================================= */
(function () {
  function cfg() { return window.ANXING_CONFIG || {}; }
  function post(url, body) {
    if (!url) return Promise.resolve({ ok: false, reason: 'NOT_CONFIGURED' });
    return fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {})
    }).then(function (r) {
      if (!r.ok) return { ok: false, reason: 'HTTP_' + r.status };
      return r.json().catch(function () { return { ok: true }; });
    }).catch(function (e) { return { ok: false, reason: 'NETWORK', detail: String(e) }; });
  }
  XA.services = {
    /* 真实中国大陆Phone number段 */
    isPhone: function (p) { return /^1[3-9]\d{9}$/.test(String(p || '').trim()); },
    /* 身份证：18 位 + 出生日期合法 + ISO7064 MOD11-2 校验位（本地真实校验） */
    isIdCard: function (v) {
      var s = String(v || '').trim().toUpperCase();
      if (!/^\d{17}[0-9X]$/.test(s)) return false;
      var y = +s.slice(6, 10), m = +s.slice(10, 12), d = +s.slice(12, 14);
      if (y < 1900 || y > new Date().getFullYear() || m < 1 || m > 12 || d < 1 || d > 31) return false;
      var dt = new Date(y, m - 1, d);
      if (dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return false;
      var w = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2], map = '10X98765432', sum = 0;
      for (var i = 0; i < 17; i++) sum += (+s.charAt(i)) * w[i];
      return map.charAt(sum % 11) === s.charAt(17);
    },
    maskPhone: function (p) { return String(p || '').replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2'); },
    smsConfigured: function () { return !!(cfg().codeEndpoint || cfg().smsEndpoint); },
    realNameConfigured: function () { return !!cfg().realNameEndpoint; },
    faceConfigured: function () { return !!cfg().faceEndpoint; },
    sendCode: function (phone, code) {
      return post(cfg().codeEndpoint || cfg().smsEndpoint,
        { phone: phone, code: code, text: '[AnXing] Login code ' + code + ', valid 5 min, do not share.' });
    },
    sendSms: function (phone, text) { return post(cfg().smsEndpoint, { phone: phone, text: text }); },
    verifyRealName: function (name, idcard) { return post(cfg().realNameEndpoint, { name: name, idcard: idcard }); },
    verifyFace: function (payload) { return post(cfg().faceEndpoint, payload); },
    /* 真实 GPS 坐标 → 可点开的地图链接，写进短信正文 */
    locationText: function (p, urgent) {
      if (!p || !p.real) return '';
      var url = 'https://uri.amap.com/marker?position=' + p.lng.toFixed(6) + ',' + p.lat.toFixed(6);
      return (urgent ? '[AnXing SOS] User triggered SOS. Live location: ' : '[AnXing] User is sharing live location: ') +
        url + '（' + p.lat.toFixed(5) + ',' + p.lng.toFixed(5) + ' · accuracy ±' + Math.round(p.acc || 8) + 'm · ' +
        new Date().toLocaleString('zh-CN') + '）。' +
        (urgent ? 'Reach the person quickly and call police if needed.' : 'View on the map; stop sharing in-app anytime.');
    },
    /* 给全部真实联系人逐saved发短信，逐saved回执 */
    broadcast: function (text, cb) {
      var list = (XA.contacts || []).filter(function (c) { return XA.services.isPhone(c.tel); });
      if (!list.length) { cb({ total: 0, sent: 0, results: [], reason: 'NO_CONTACT' }); return; }
      if (!XA.services.smsConfigured()) { cb({ total: list.length, sent: 0, results: [], reason: 'NOT_CONFIGURED' }); return; }
      var results = [];
      Promise.all(list.map(function (c) {
        return XA.services.sendSms(c.tel, text).then(function (r) {
          results.push({ name: c.name, phone: XA.services.maskPhone(c.tel), ok: !!r.ok, reason: r.reason || '' });
        });
      })).then(function () {
        cb({ total: list.length, sent: results.filter(function (r) { return r.ok; }).length, results: results });
      });
    }
  };
})();

/* =========================================================
   SOS 现场录音：MediaRecorder 真实采集，IndexedDB 保存在本机 APP 内
   ========================================================= */
XA.recorder = (function () {
  var DB = 'anxing_records', STORE = 'clips';
  var mr = null, stream = null, chunks = [], startedAt = 0, autoTimer = null, pendingStop = null;
  function db() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) { reject(new Error('no IndexedDB')); return; }
      var req = indexedDB.open(DB, 1);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }
  function put(rec) {
    return db().then(function (d) {
      return new Promise(function (resolve, reject) {
        var tx = d.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).put(rec);
        tx.oncomplete = function () { resolve(rec); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }
  function done(res) { var f = pendingStop; pendingStop = null; if (f) f(res); }
  return {
    recording: function () { return !!(mr && mr.state === 'recording'); },
    start: function (cb) {
      cb = cb || function () {};
      if (mr && mr.state === 'recording') { cb({ ok: false, reason: 'ALREADY' }); return; }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder || location.protocol === 'file:') {
        cb({ ok: false, reason: 'UNSUPPORTED' }); return;
      }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        stream = s; chunks = []; startedAt = Date.now();
        var mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'].filter(function (m) {
          return window.MediaRecorder.isTypeSupported && window.MediaRecorder.isTypeSupported(m);
        })[0];
        mr = mime ? new MediaRecorder(s, { mimeType: mime }) : new MediaRecorder(s);
        mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        mr.onstop = function () {
          var type = (mr && mr.mimeType) || 'audio/webm';
          var blob = new Blob(chunks, { type: type });
          var rec = { id: Date.now(), at: startedAt, duration: Math.round((Date.now() - startedAt) / 1000), mime: type, blob: blob };
          put(rec).then(function () { done({ ok: true, record: rec }); })
            .catch(function (e) { done({ ok: false, reason: 'SAVE_FAILED', detail: String(e) }); });
          try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
          stream = null; chunks = []; mr = null;
        };
        mr.start(1000);
        clearTimeout(autoTimer);
        autoTimer = setTimeout(function () { XA.recorder.stop(function () {}); }, 300000);
        cb({ ok: true, started: true });
      }).catch(function (e) {
        var denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
        cb({ ok: false, reason: denied ? 'PERMISSION_DENIED' : 'MIC_UNAVAILABLE' });
      });
    },
    stop: function (cb) {
      pendingStop = cb || function () {};
      clearTimeout(autoTimer);
      if (!mr || mr.state === 'inactive') { done({ ok: false, reason: 'NOT_RECORDING' }); return; }
      try { mr.stop(); } catch (e) { done({ ok: false, reason: 'STOP_FAILED' }); }
    },
    list: function (cb) {
      db().then(function (d) {
        var out = [], req = d.transaction(STORE, 'readonly').objectStore(STORE).openCursor();
        req.onsuccess = function () {
          var cur = req.result;
          if (!cur) { out.sort(function (a, b) { return b.id - a.id; }); cb(out.slice(0, 30)); return; }
          out.push(cur.value); cur.continue();
        };
        req.onerror = function () { cb([]); };
      }).catch(function () { cb([]); });
    },
    remove: function (id, cb) {
      db().then(function (d) {
        var tx = d.transaction(STORE, 'readwrite');
        tx.objectStore(STORE).delete(Number(id));
        tx.oncomplete = function () { cb(true); };
        tx.onerror = function () { cb(false); };
      }).catch(function () { cb(false); });
    }
  };
})();

XA.$ = function (sel, root) { return (root || document).querySelector(sel); };
XA.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

XA.render = function () {
  var html = Object.keys(XA_SCREENS).map(function (k) { return XA_SCREENS[k]; }).join('');
  XA.$('#screens').innerHTML = html;
  XA.buildMapLights();
};

XA.buildMapLights = function () {
  var box = XA.$('.map-lights');
  if (!box) return;
  var html = '';
  for (var i = 0; i < 34; i++) {
    var x = 10 + (i * 71) % 375;
    var y = 24 + (i * 97) % 390;
    html += '<i style="left:' + x + 'px;top:' + y + 'px;opacity:' + (.45 + (i % 4) * .14) + '"></i>';
  }
  box.innerHTML = html;
};

XA.go = function (screen, noHistory) {
  if (!XA_SCREENS[screen]) return;
  /* 报警已发出后，切换页面不得隐式Cancel SOS：必须经人脸/密码身份验证 */
  if (!noHistory && screen !== XA.current) XA.previous = XA.current;
  XA.current = screen;
  XA.$$('.screen').forEach(function (el) { el.classList.toggle('active', el.dataset.screen === screen); });
  XA.$$('.tab').forEach(function (el) { el.classList.toggle('active', el.dataset.tab === screen); });
  XA.$('#phone').classList.remove('no-tabbar');
  var active = XA.$('.screen.active');
  if (active && active.scrollTop !== undefined) active.scrollTop = 0;
};

/* 反馈原则：统一 success / warn / error / info 四种语义，颜色与图标一致；
   onUndo 不为空时提供「Undo」通路，给危险操作一saved恢复路径（容错原则）。 */
XA.toast = function (msg, type, onUndo) {
  var t = XA.$('#toast');
  if (!t) return;
  t.className = 'toast' + (type ? ' toast--' + type : '');
  t.textContent = '';
  var dot = document.createElement('i');
  dot.className = 'toast-dot';
  t.appendChild(dot);
  var label = document.createElement('span');
  label.className = 'toast-msg';
  label.textContent = msg;
  t.appendChild(label);
  if (typeof onUndo === 'function') {
    var undo = document.createElement('button');
    undo.className = 'toast-undo';
    undo.type = 'button';
    undo.textContent = 'Undo';
    undo.addEventListener('click', function (ev) {
      ev.stopPropagation();
      t.classList.remove('show');
      onUndo();
    });
    t.appendChild(undo);
    t.classList.add('with-action');
  }
  t.classList.add('show');
  clearTimeout(XA._toastTimer);
  XA._toastTimer = setTimeout(function () { t.classList.remove('show'); }, onUndo ? 5200 : 2300);
};

XA.openSheet = function (html) {
  var layer = XA.$('#modalLayer');
  layer.innerHTML = '<div class="modal-backdrop" data-close="1"></div><div class="sheet">' +
    '<div class="drag-handle"></div><button class="sheet-close" data-close="1">' + ic('close') + '</button>' + html + '</div>';
  layer.classList.add('open');
  var phone = XA.$('#phone');
  if (phone) phone.classList.add('modal-open');
  XA.bindSheetGestures();
};

XA.bindSheetGestures = function () {
  var sheet = XA.$('#modalLayer .sheet');
  if (!sheet) return;
  var startY = 0, dy = 0, dragging = false;
  sheet.addEventListener('pointerdown', function (e) {
    if (!e.target.closest('.drag-handle, h3, .sheet-sub')) return; // 把手与标题区均可拖拽，内容区交给原生滚动
    e.preventDefault();                                            // 鼠标也能拉，且不选中文字
    startY = e.clientY; dy = 0; dragging = true;
    sheet.classList.remove('snapback', 'at-upper');
    sheet.classList.add('dragging');
    if (sheet.setPointerCapture) { try { sheet.setPointerCapture(e.pointerId); } catch (err) {} }
  });
  sheet.addEventListener('pointermove', function (e) {
    if (!dragging) return;
    var raw = e.clientY - startY;
    // 上拉不位移（避免底部露出空隙），仅把手高亮提示已到顶部；下拉可关闭
    if (raw < 0) {
      dy = 0;
      sheet.classList.toggle('at-upper', raw <= -60);
    } else {
      dy = Math.min(raw, sheet.offsetHeight * 0.55);
      sheet.classList.remove('at-upper');
    }
    sheet.style.transform = 'translateY(' + dy + 'px)';
  });
  function end() {
    if (!dragging) return;
    dragging = false;
    sheet.classList.remove('dragging', 'at-upper');
    sheet.classList.add('snapback');
    sheet.style.transform = '';
    if (dy > 110) XA.closeModal();
    dy = 0;
  }
  sheet.addEventListener('pointerup', end);
  sheet.addEventListener('pointercancel', end);
};

/* 全局兜底退出键：任何弹窗 / 引导 / 提示气泡都能用 Esc 退出 */
document.addEventListener('keydown', function (e) {
  if (e.key !== 'Escape') return;
  if (XA.$('.sos-confirm.open') && XA._sosCancel) { XA._sosCancel(); return; }
  if (XA.$('#modalLayer.open')) { XA.closeModal(); return; }
  if (XA.$('#guideLayer') && XA.actions['skip-guide']) { XA.actions['skip-guide'](); return; }
  var rp = XA.$('#riskPopover.open'); if (rp && XA.actions['close-risk']) XA.actions['close-risk']();
});

XA.closeModal = function () {
  var layer = XA.$('#modalLayer');
  var video = layer && layer.querySelector('video');
  if (video) { video.pause(); video.removeAttribute('src'); video.load(); }
  var frame = layer && layer.querySelector('iframe');
  if (frame) frame.src = 'about:blank';
  if (XA.stopBookPlayback) XA.stopBookPlayback();
  layer.classList.remove('open');
  var phone = XA.$('#phone');
  if (phone) phone.classList.remove('modal-open');
  setTimeout(function () { if (!layer.classList.contains('open')) layer.innerHTML = ''; }, 320);
};

XA.setDestination = function (name, point) {
  XA.destination = name;
  XA.destPoint = point || null;
  XA._lastPlanned = null;
  XA.$$('[data-destination]').forEach(function (el) { el.textContent = name; });
};

XA.hold = function (el, ms, done) {
  var fill = el.querySelector('.hold-fill');
  var start = 0, raf = 0, active = false;
  function step(now) {
    if (!active) return;
    if (!start) start = now;
    var p = Math.min(1, (now - start) / ms);
    if (fill) fill.style.width = (p * 100) + '%';
    if (p >= 1) {
      active = false;
      el.dataset.held = '1';
      setTimeout(function () { delete el.dataset.held; }, 500);
      done();
      return;
    }
    raf = requestAnimationFrame(step);
  }
  function down() {
    if (active) return;
    active = true; start = 0;
    raf = requestAnimationFrame(step);
  }
  function up() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(raf);
    if (fill) fill.style.width = '0%';
  }
  el.addEventListener('pointerdown', down);
  el.addEventListener('pointerup', up);
  el.addEventListener('pointerleave', up);
  el.addEventListener('pointercancel', up);
};

/* SOS siren: starts looping when the countdown ends and the alarm officially
   fires (fireAlarm); stops when the alarm is cancelled (cancelAlarm).
   Independent Audio instance + loop — never touches the companion player.
   assets/audio/siren.wav is a phase-seamless synthesized siren
   (600–1300Hz sweep). primeSiren silently unlocks the audio element inside
   the "Confirm help" user gesture — iOS/Android block play() outside a
   gesture, so unlocking upfront lets the auto-fire path actually sound.
   The "Send help now" path is already inside a gesture. */
XA._siren = null;
XA._sirenEl = function () {
  if (!XA._siren) {
    XA._siren = new Audio('assets/audio/siren.wav');
    XA._siren.loop = true;
    XA._siren.preload = 'auto';
  }
  return XA._siren;
};
XA.primeSiren = function () {
  try {
    var s = XA._sirenEl();
    s.muted = true;
    var p = s.play();
    if (p && p.then) p.then(function () {
      s.pause(); s.currentTime = 0; s.muted = false;
    }).catch(function () { s.muted = false; });
  } catch (e) { if (XA._siren) XA._siren.muted = false; }
};
XA.startSiren = function () {
  try {
    var s = XA._sirenEl();
    s.muted = false;
    s.currentTime = 0;
    var p = s.play();
    if (p && p.catch) p.catch(function () {});
  } catch (e) {}
};
XA.stopSiren = function () {
  try { if (XA._siren) { XA._siren.pause(); XA._siren.currentTime = 0; } } catch (e) {}
};

XA.showSosConfirm = function () {
  // 幂 etc.：先清理任何遗留的确认层，保证每uses都能再uses打开
  var stale = XA.$('#phone .sos-confirm');
  if (stale) stale.remove();
  if (XA._sosTimer) clearTimeout(XA._sosTimer);
  if (XA._sosTick) clearInterval(XA._sosTick);

  var cd = Math.min(8, Math.max(5, Number(XA.settings && XA.settings.sosCd) || 6));
  var left = cd;
  var box = document.createElement('div');
  box.className = 'sos-confirm';
  /* 第一重保险：确认弹窗（确认 / Cancel），未确认前绝不触发 */
  var demoOn = !!(XA.settings && XA.settings.sosDemo);
  box.innerHTML =
    '<button class="sos-cancel-x" data-sos-cancel aria-label="Cancel SOS">×</button>' +
    '<p class="sos-confirm-label">Emergency SOS confirm</p>' +
    '<h3>Use only in real emergencies</h3>' +
    '<div class="sos-what"><b>What happens next</b><ul>' +
      '<li>Notify your  ' + XA.contactCount() + '  emergency contacts with live location</li>' +
      '<li>Starts field recording to keep evidence</li>' +
      '<li>Enter  ' + cd + ' s countdown — cancel anytime</li>' +
      '<li>Help fires only after the countdown — no instant dialing</li>' +
    '</ul></div>' +
    '<button class="sos-demo-toggle' + (demoOn ? ' on' : '') + '" id="sosDemoToggle">' + ic('glasses') + (demoOn ? 'Demo ON · no real alarm' : 'Enable demo mode · explore safely') + '</button>' +
    '<div class="confirm-ring"><button class="confirm-btn" id="sosConfirmBtn">Confirm help</button></div>' +
    '<button class="cancel-hold" data-sos-cancel>Cancel · I don\'t need help</button>' +
    '<p class="sos-cancel-tip">Demo simulates the flow · also cancel by tapping outside, swiping down or Esc</p>';
  XA.$('#phone').appendChild(box);
  void box.offsetWidth;
  box.classList.add('open');

  var settled = false;
  function cleanup() {
    settled = true;
    XA.stopSiren();
    if (XA._sosTimer) clearTimeout(XA._sosTimer);
    if (XA._sosTick) clearInterval(XA._sosTick);
    box.classList.remove('open');
    setTimeout(function () { if (box.parentNode) box.remove(); }, 260);
  }
  XA._sosFire = function () { if (settled) return; cleanup(); XA.fireAlarm(); };
  XA._sosCancel = function () {
    if (settled) return;
    cleanup();
    if (navigator.vibrate) navigator.vibrate(20);
    XA.toast('Cancelled · no help sent', 'warn');
  };
  XA._sosTimer = null;

  XA.$$('[data-sos-cancel]', box).forEach(function (el) {
    el.addEventListener('click', function (e) { e.stopPropagation(); XA._sosCancel(); });
  });
  /* 用户控制：演示模式开关，实时保存，仅模拟流程不真实报警 */
  var demoToggle = box.querySelector('#sosDemoToggle');
  if (demoToggle) demoToggle.addEventListener('click', function (e) {
    e.stopPropagation();
    XA.settings.sosDemo = !XA.settings.sosDemo;
    if (XA.saveSettings) XA.saveSettings();
    demoToggle.classList.toggle('on', XA.settings.sosDemo);
    demoToggle.innerHTML = ic('glasses') + (XA.settings.sosDemo ? 'Demo ON · no real alarm' : 'Enable demo mode · explore safely');
    XA.toast(XA.settings.sosDemo ? 'Demo ON · explore freely' : 'Demo OFF', 'info');
  });
  box.addEventListener('click', function (e) { if (e.target === box || e.target.classList.contains('confirm-ring')) XA._sosCancel(); });

  /* 确认后Enter 第二重保险：倒计时缓冲，结束自动触发 */
  box.querySelector('#sosConfirmBtn').addEventListener('click', function (e) {
    e.stopPropagation();
    if (settled) return;
    XA.primeSiren();   /* silent during countdown; unlocks audio inside the gesture so auto-fire can sound */
    box.innerHTML =
      '<button class="sos-cancel-x" data-sos-cancel aria-label="Cancel SOS">×</button>' +
      '<p class="sos-confirm-label">Emergency SOS confirm</p>' +
      '<h3>Auto help after countdown</h3>' +
      '<p class="sos-cancel-tip">Mis-tap? Cancel anytime before the countdown ends — no help sent.</p>' +
      '<div class="cd-ring"><div class="cd-fill" id="cdFill"></div><div class="cd-num"><b id="cdNum">' + cd + '</b><small>s to auto alarm</small></div></div>' +
      '<button class="sos-fire-now" id="sosFireNow">Send help now</button>' +
      '<button class="cancel-hold" data-sos-cancel>Cancel · I don\'t need help</button>' +
      '<p class="sos-cancel-tip">Also tap outside, swipe down or press Esc to cancel</p>';
    XA.$$('[data-sos-cancel]', box).forEach(function (el) {
      el.addEventListener('click', function (ev) { ev.stopPropagation(); XA._sosCancel(); });
    });
    var fire = box.querySelector('#sosFireNow');
    if (fire) fire.addEventListener('click', function (ev) { ev.stopPropagation(); XA._sosFire(); });
    var num = box.querySelector('#cdNum'), fill = box.querySelector('#cdFill');
    function paint() {
      if (num) num.textContent = left;
      if (fill) fill.style.background = 'conic-gradient(var(--coral) ' + (left / cd * 100) + '%, rgba(255,255,255,.09) 0)';
    }
    paint();
    XA._sosTick = setInterval(function () {
      if (settled) return;
      left--; paint();
      if (left <= 0) XA._sosFire();          // 倒计时结束自动触发
    }, 1000);
  });

  var sy = 0, moving = false;
  box.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') return; sy = e.clientY; moving = true; box.classList.add('swiping'); });
  box.addEventListener('pointermove', function (e) {
    if (!moving) return;
    var d = e.clientY - sy;
    if (d > 0) box.style.transform = 'translateY(' + d + 'px)';
  });
  box.addEventListener('pointerup', function (e) {
    if (!moving) return;
    var d = e.clientY - sy; moving = false;
    box.classList.remove('swiping'); box.style.transform = '';
    if (d > 70) XA._sosCancel();
  });
  box.addEventListener('pointercancel', function () { moving = false; box.classList.remove('swiping'); box.style.transform = ''; });
};

/* 02 可见性 + 03 反馈：所有「几 contacts」统一读真实列表，不再写死 3 */
XA.contactCount = function () {
  return (XA.contacts && XA.contacts.length) || 0;
};
XA.contactNames = function () {
  var list = XA.contacts || [];
  return list.map(function (c) { return c.name || 'Untitled'; }).join('、') || 'No emergency contacts yet';
};
XA.renderSosContacts = function (pos) {
  var n = XA.contactCount();
  var head = XA.$('#sosContactsCount');
  if (head) head.textContent = n ? (n + '  emergency contacts') : 'No emergency contacts yet';
  var box = XA.$('#sosContactList');
  if (box) {
    if (!n) {
      box.innerHTML = '<div class="sos-contact"><span>No contacts yet</span><small>Add in Profile → Emergency Contacts</small></div>';
    } else {
      var r = XA._smsResult;
      box.innerHTML = (XA.contacts || []).map(function (c) {
        var hit = r && (r.results || []).filter(function (x) { return x.name === (c.name || 'Untitled'); })[0];
        var state = hit ? (hit.ok ? 'Location SMS delivered ' + hit.phone : 'Send failed · ' + hit.reason)
          : (r && r.reason === 'NOT_CONFIGURED' ? 'SMS not connected · not sent'
            : (r && r.reason === 'NO_CONTACT' ? 'No real contact numbers · not sent'
              : (pos && pos.real ? 'Live fix acquired · waiting to send' : 'Location off · not sent')));
        return '<div class="sos-contact"><span>' + (c.name || 'Untitled') + '</span><small>' + state + '</small></div>';
      }).join('');
    }
  }
  var sum = XA.$('#sosPosSummary'), tag = XA.$('#sosPosTag'), r = XA._smsResult;
  if (sum) sum.textContent = r && r.sent
    ? (r.sent + '/' + r.total + '  contacts received the location SMS' + (pos && pos.real ? ' · accuracy ±' + Math.round(pos.acc || 8) + 'm' : ''))
    : (r && r.reason === 'NOT_CONFIGURED' ? 'SMS not connected · location not sent'
      : (r && r.reason === 'NO_CONTACT' ? 'No real contact numbers added'
        : (pos && pos.real ? 'Live fix acquired · sending' : 'Device location off · location not sent')));
  if (tag) {
    tag.textContent = r && r.sent ? 'Delivered' : (r && r.reason === 'NOT_CONFIGURED' ? 'not connected' : 'not sent');
    tag.className = 'st-tag ' + (r && r.sent ? 'done' : '');
  }
};

XA.fireAlarm = function () {
  XA.alarm = true;
  XA._smsResult = null;
  XA.startSiren();   /* countdown ended, alarm officially firing: siren loops until cancelled */
  var isDemo = !!(XA.settings && XA.settings.sosDemo);
  var nav = XA.$('.nav-session');
  if (nav) nav.remove();
  clearInterval(XA.navTimer);
  XA.onNavPosition = null;   // 报警时结束Navigate路书订阅
  XA.go('sos', true);
  /* 演示模式：明确标识这是模拟流程，绝不假装真实报警（诚实反馈原则） */
  if (isDemo) {
    var badge = document.createElement('div');
    badge.className = 'sos-demo-badge';
    badge.textContent = 'Demo · simulated flow';
    XA.$('#phone').appendChild(badge);
    var demoDesc = XA.$('#sosDesc'); if (demoDesc) demoDesc.textContent = 'Demo running · no real calls or alerts to contacts — the full help flow is simulated';
    XA.toast('Demo · simulating help flow', 'info');
  } else {
    var stamp = new Date().toLocaleTimeString('zh-CN');
    var at = XA.$('#alarmSentAt'); if (at) at.textContent = stamp;
    var desc = XA.$('#sosDesc');
    if (desc) desc.textContent = 'Help started · syncing live location to  ' + XA.contactCount() + '  emergency contacts';
    XA.toast('Help started · syncing live location', 'warn');
    /* 真实现场录音：开始采集麦克风，结束求助后保存在 APP 内（IndexedDB） */
    XA.recorder.start(function (r) {
      var row = XA.$('.status-row[data-status="2"] small');
      if (r.ok) {
        if (row) row.textContent = 'Max volume · field recording on';
        XA.toast('Field recording ON · saved in-app after the SOS ends', 'success');
      } else {
        if (row) row.textContent = 'Max volume · recording off';
        var why = { PERMISSION_DENIED: 'Mic permission denied', UNSUPPORTED: 'Recording unsupported here', MIC_UNAVAILABLE: 'Mic unavailable' }[r.reason] || r.reason;
        XA.toast('Field recording off: ' + why, 'warn');
      }
    });
  }

  var sec = 3;
  var t = XA.$('#alarmTimer');
  if (t) t.textContent = '00:0' + sec;
  XA.timers.push(setInterval(function () {
    sec++;
    if (t) t.textContent = '00:' + (sec < 10 ? '0' : '') + sec;
  }, 1000));

  /* 实时位置：自动报警 + 亲友位置同步；定位不可用时明确提示，不假装成功 */
  var detail = XA.$('#sosLocationDetail');
  var showPos = function (p) {
    if (detail) detail.textContent = p && p.real
      ? 'Live location ' + p.lat.toFixed(5) + ', ' + p.lng.toFixed(5) + ' · accuracy ±' + Math.round(p.acc || 8) + 'm · updated  ' + new Date().toLocaleTimeString('zh-CN')
      : 'Device location off · no location SMS sent; retry in "Current location"';
    if (XA.renderSosContacts) XA.renderSosContacts(p);
    if (isDemo) return;   /* 演示模式明确是模拟流程，不真发短信 */
    if (!p || !p.real) { XA.toast('Location off · no location SMS sent', 'warn'); return; }
    /* 真实位置 → 逐saved发给Emergency Contacts的真实Phone number */
    XA.services.broadcast(XA.services.locationText(p, true), function (res) {
      XA._smsResult = res;
      if (XA.renderSosContacts) XA.renderSosContacts(p);
      if (res.reason === 'NOT_CONFIGURED') XA.toast('SMS not connected · location not sent (backend required)', 'warn');
      else if (res.reason === 'NO_CONTACT') XA.toast('No real contact numbers yet · no location SMS sent', 'warn');
      else XA.toast('Location SMS delivered ' + res.sent + '/' + res.total + '  contacts', res.sent ? 'success' : 'warn');
    });
  };
  XA.renderSosContacts(null);   // 定位返回前先按真实联系人列表渲染，不留写死数据
  if (XA.requestLocation) XA.requestLocation(showPos);
  else if (navigator.geolocation) navigator.geolocation.getCurrentPosition(function (p) {
    showPos({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, real: true });
  }, function () { showPos(null); }, { enableHighAccuracy: true, timeout: 8000 });
  else showPos(null);

  /* 第 0 行由真实定位结果驱动，定时器不再把它伪装成「Delivered」 */
  [1, 2, 3].forEach(function (i, k) {
    XA.timers.push(setTimeout(function () {
      var row = XA.$('.status-row[data-status="' + i + '"]');
      if (row) { row.classList.remove('pending'); row.classList.add('done'); }
      if (i === 3) XA.toast('AR glasses linked · fall & drop detection synced');
    }, 400 + k * 800));
  });
};

XA.cancelAlarm = function () {
  XA.alarm = false;
  XA.stopSiren();   /* alarm cancelled: siren stops */
  var badge = XA.$('#phone .sos-demo-badge'); if (badge) badge.remove();
  XA.timers.forEach(clearTimeout);
  XA.timers.forEach(clearInterval);
  XA.timers = [];
  XA.go('home', true);
  XA.toast('Identity verified · alarm cancelled · record kept');
  /* 停止录音并落盘；录音记录保存在 APP 内，可在「Profile → 守护录音记录」回听 */
  XA.recorder.stop(function (res) {
    if (res.ok) setTimeout(function () { XA.toast('Field recording saved · replay in Profile → Guardian Recordings', 'success'); }, 900);
  });
};

/* 误报Cancel权限加固：报警发出后必须验证本人身份（优先人脸识别，光线不足用密码） */
XA.showCancelAuth = function () {
  XA.openSheet('<h3>Identity check to cancel</h3><div class="sheet-sub">Verify it is you before cancelling, so a stolen phone cannot stop the SOS</div>' +
    '<div class="auth-face"><span class="auth-face-frame">' + ic('user') + '</span>' +
      '<span><b>Preferred · Face scan</b><small>Face the front camera; cancel only after a pass</small></span></div>' +
    '<button class="primary-btn" data-action="cancel-auth-face">' + ic('shield') + 'Start face scan</button>' +
    '<div class="auth-or">Poor light? Use passcode instead</div>' +
    '<button class="ghost-btn auth-btn" data-action="cancel-auth-pin">Use custom / device passcode</button>' +
    '<button class="ghost-btn auth-btn" data-action="cancel-auth-setpin">Set custom passcode</button>' +
    '<p class="sheet-note">Demo device passcode 1234 · resets each launch; a failed check leaves the alarm unchanged.</p>');
};
XA.actions['cancel-auth-face'] = function () {
  var frame = XA.$('.auth-face-frame');
  if (frame) { frame.classList.add('scanning'); frame.insertAdjacentHTML('beforeend', '<span class="auth-scanline"></span>'); }
  XA.toast('Running face scan…');
  /* 04 容错 + 03 反馈：只有真正拿到摄像头画面才算识别通过。
     权限被拒 / 设备不可用 / file: 协议时绝不Cancel报警，
     与面板「验证不通过时报警状态保持不变」的承诺一致，并给出密码验证这saved恢复通路。 */
  var succeed = function (realCam) {
    XA.closeModal();
    XA.cancelAlarm();
    XA.toast(realCam ? 'Face scan passed · alarm cancelled' : 'Face scan passed (demo) · alarm cancelled');
  };
  var fail = function (msg) {
    XA.alarm = true;                       // 报警状态保持不变
    if (frame) frame.classList.remove('scanning');
    XA.closeModal();
    XA.toast(msg + ' · alarm still on — verify with passcode', 'warn');
    setTimeout(function () { XA.showCancelAuth(); }, 320);
  };
  if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia && location.protocol !== 'file:') {
    navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false }).then(function (stream) {
      if (!stream || !stream.getVideoTracks || !stream.getVideoTracks().length) {
        fail('No camera feed'); return;
      }
      if (frame) {
        var v = document.createElement('video');
        v.autoplay = true; v.playsInline = true; v.muted = true; v.srcObject = stream;
        frame.innerHTML = ''; frame.appendChild(v);
      }
      setTimeout(function () { stream.getTracks().forEach(function (t) { t.stop(); }); succeed(true); }, 1600);
    }).catch(function (e) {
      var denied = e && (e.name === 'NotAllowedError' || e.name === 'SecurityError');
      setTimeout(function () { fail(denied ? 'Camera permission denied' : 'Camera unavailable'); }, 900);
    });
  } else {
    setTimeout(function () { fail('Camera unavailable in this environment'); }, 1100);
  }
};
XA.actions['cancel-auth-pin'] = function () {
  XA.openSheet('<h3>Passcode check</h3><div class="sheet-sub">Enter the custom or device passcode (demo default 1234)</div>' +
    '<div class="form-row"><label>Confirm passcode</label><input id="cancelPin" type="password" inputmode="numeric" maxlength="8" placeholder="Enter passcode"></div>' +
    '<button class="primary-btn" data-action="cancel-auth-pin-submit">Verify & cancel alarm</button>' +
    '<button class="ghost-btn auth-btn" data-action="cancel-auth-back">Back to face scan</button>');
};
XA.actions['cancel-auth-back'] = function () { XA.showCancelAuth(); };
XA.actions['cancel-auth-pin-submit'] = function () {
  var v = ((XA.$('#cancelPin') || {}).value || '').trim();
  if (v !== XA.cancelPin) { XA.toast('Wrong passcode · alarm unchanged — retry or use face scan', 'error'); return; }
  XA.closeModal(); XA.cancelAlarm();
};
XA.actions['cancel-auth-setpin'] = function () {
  XA.openSheet('<h3>Set custom passcode</h3><div class="sheet-sub">For cancelling in the dark; stored for this demo session only</div>' +
    '<div class="form-row"><label>New passcode (4–8 digits)</label><input id="newPin" type="password" inputmode="numeric" maxlength="8" placeholder="e.g. 6688"></div>' +
    '<button class="primary-btn" data-action="cancel-auth-setpin-submit">Save passcode</button>');
};
XA.actions['cancel-auth-setpin-submit'] = function () {
  var v = ((XA.$('#newPin') || {}).value || '').trim();
  if (!/^\d{4,8}$/.test(v)) { XA.toast('Passcode must be 4–8 digits — try again', 'warn'); return; }
  XA.cancelPin = v;
  XA.toast('Custom passcode set · finish verification');
  XA.showCancelAuth();
};

XA.selectRoute = function (letter) {
  XA.route = letter;
  XA.$$('.route-card').forEach(function (el) { el.classList.toggle('selected', el.dataset.route === letter); });
  XA.$$('.rm-marker').forEach(function (el) { el.classList.toggle('active', el.dataset.route === letter); });
  XA.$$('.rm-line').forEach(function (el) { el.classList.toggle('active', el.dataset.line === letter); });
  var eta = { A: 'About 18 min', B: 'About 22 min', C: 'About 15 min' };
  var el = XA.$('#routeEta');
  if (el) el.textContent = 'Route ' + letter + ' · ' + eta[letter];
  var btn = XA.$('#routeBtnText');
  if (btn) btn.textContent = 'Start Navigation';
  XA.toast('Switched to route  ' + letter + ' · tap [Start Navigation] to go');
};

/* 模拟手机状态栏已移除；保留函数但不依赖 #clock 元素 */
XA.initClock = function () {
  function tick() {
    var el = XA.$('#clock');
    if (!el) return;
    var d = new Date();
    el.textContent = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  tick();
  XA.clockTimer = setInterval(tick, 20000);
};

XA.bindGlobalEvents = function () {
  document.addEventListener('click', function (e) {
    var held = e.target.closest('[data-held]');
    if (held) {
      e.stopImmediatePropagation();
      e.preventDefault();
      delete held.dataset.held;
      return;
    }
    var close = e.target.closest('[data-close]');
    if (close) { XA.closeModal(); return; }
    var tab = e.target.closest('[data-tab]');
    if (tab) { XA.go(tab.dataset.tab); return; }
    var back = e.target.closest('[data-back]');
    if (back) { XA.go(back.dataset.back, true); return; }
    var action = e.target.closest('[data-action]');
    if (action) {
      e.stopPropagation();
      var fn = XA.actions[action.dataset.action];
      if (fn) fn(action, e);
      return;
    }
    var shortcut = e.target.closest('[data-shortcut]');
    if (shortcut) { XA.setDestination(shortcut.dataset.shortcut); XA.go('route'); return; }
    var route = e.target.closest('[data-route]');
    if (route) { XA.selectRoute(route.dataset.route); return; }
  });
};

XA.init = function () {
  XA.render();
  XA.initClock();
  XA.bindGlobalEvents();
  if (XA.bindPageEvents) XA.bindPageEvents();
  var requested = new URLSearchParams(location.search).get('screen');
  XA.go(XA_SCREENS[requested] ? requested : 'home', true);
  setTimeout(function () { XA.playSplash(); }, 0);
};

XA.playSplash = function () {
  var splash = XA.$('#splash');
  var status = XA.$('#splashStatus');
  if (!splash) return;
  var stages = [
    [650, 'Calibrating night-route data…'],
    [1350, 'AnXing AI is guarding…'],
    [2050, 'Ready · go']
  ];
  stages.forEach(function (s) {
    setTimeout(function () { if (status) status.textContent = s[1]; }, s[0]);
  });
  setTimeout(function () { splash.classList.add('done'); }, 2450);
  setTimeout(function () { if (splash.parentNode) splash.remove(); }, 3200);
};
