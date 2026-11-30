/* 英文版 ↔ 内置中文版 无缝切换：地址栏始终是英文版网址，中文界面与
   https://tuotuo-yyds.github.io/anxing-app/?safearea=1 完全一致。 */
(function () {
  var FRAME_ID = 'xaZhFrame';

  XA.switchToChinese = function () {
    if (document.getElementById(FRAME_ID)) return;
    var f = document.createElement('iframe');
    f.id = FRAME_ID;
    f.src = 'zh/index.html?safearea=1';
    f.setAttribute('title', '安星APP 中文版');
    f.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;z-index:100000;background:#05070d';
    document.body.appendChild(f);
    try { localStorage.setItem('xa_language', 'zh'); } catch (e) {}
  };

  XA.switchToEnglish = function () {
    var f = document.getElementById(FRAME_ID);
    if (f && f.parentNode) f.parentNode.removeChild(f);
    try { localStorage.setItem('xa_language', 'en'); } catch (e) {}
  };

  /* 中文版 iframe 内的「返回英文版」按钮通过 postMessage 通知父页面 */
  window.addEventListener('message', function (e) {
    if (e.data && e.data.type === 'xa-switch-en') XA.switchToEnglish();
  });

  /* 用 ?lang=zh 直达中文模式（方便验证与分享，地址栏仍在英文版域名下） */
  if (new URLSearchParams(location.search).get('lang') === 'zh') {
    window.addEventListener('load', function () { setTimeout(XA.switchToChinese, 100); });
  }
})();
