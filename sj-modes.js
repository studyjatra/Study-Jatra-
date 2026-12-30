/*! sj-modes.js — একই সাইট তিন রূপে:
 *  • ইনস্টল করা অ্যাপ (standalone): পূর্ণ স্ক্রিন, নিচের বার
 *  • ডেস্কটপ ব্রাউজার (বড় পর্দা): বাঁ দিকে মেনু, নিচের বার লুকানো
 *  • মোবাইল ব্রাউজার: আগের মতো
 *  শুধু দেখানো বদলায়; ডেটা, অপশন বা লগইনে কোনো পরিবর্তন নেই। */
(function () {
  'use strict';
  var root = document.documentElement;
  var deferredInstall = null;

  // 1) ম্যানিফেস্ট, থিম রং ও সার্ভিস ওয়ার্কার (একবারই)
  function head() {
    if (!document.querySelector('link[rel="manifest"]')) {
      var l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.appendChild(l);
    }
    if (!document.querySelector('meta[name="theme-color"]')) {
      var m = document.createElement('meta'); m.name = 'theme-color'; m.content = '#1E1B4B'; document.head.appendChild(m);
    }
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }
  }

  // 2) কোন রূপ চলছে
  function isStandalone() {
    return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  }
  function applyMode() {
    var app = isStandalone();
    var wide = window.innerWidth >= 960;
    root.classList.toggle('sj-app', app);
    root.classList.toggle('sj-desk', !app && wide);
    root.classList.toggle('sj-mob', !app && !wide);
  }

  // 3) নিচের বার খুঁজে চিহ্নিত করা, এবং ডেস্কটপের জন্য বাঁ দিকের মেনু বানানো
  function markBottomBar() {
    // নিচে স্থির (fixed, bottom:0) এবং ভেতরে একাধিক পাতার লিংক থাকলে সেটিই নিচের বার
    var cands = document.querySelectorAll('body div, body nav, body footer');
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      var cs = getComputedStyle(el);
      if (cs.position !== 'fixed' || cs.bottom !== '0px') continue;
      var n = el.querySelectorAll('a[href^="#/"]').length;
      if (n >= 3) { el.classList.add('sj-bottom'); return el; }
    }
    return null;
  }
  function buildSide(bar) {
    if (!bar || document.getElementById('sj-side')) return;
    var side = document.createElement('aside');
    side.id = 'sj-side';
    var h = document.createElement('div'); h.className = 'sj-side-brand'; h.textContent = 'স্টাডি যাত্রা';
    side.appendChild(h);
    var seen = {};
    bar.querySelectorAll('a[href^="#/"]').forEach(function (a) {
      var href = a.getAttribute('href');
      if (seen[href]) return; seen[href] = true;
      var item = document.createElement('a');
      item.href = href;
      item.textContent = (a.textContent || href).replace(/\s+/g, ' ').trim();
      side.appendChild(item);
    });
    document.body.appendChild(side);
  }
  function refreshSide() {
    var bar = markBottomBar();
    if (bar) buildSide(bar);
    var cur = location.hash || '#/';
    document.querySelectorAll('#sj-side a').forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('href') === cur);
    });
  }

  // 4) "অ্যাপ ইনস্টল" বাটন (শুধু যখন ইনস্টল সম্ভব ও এখনো ইনস্টল হয়নি)
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredInstall = e;
    showInstall(true);
  });
  function showInstall(show) {
    var b = document.getElementById('sj-install');
    if (!b && show) {
      b = document.createElement('button'); b.id = 'sj-install'; b.type = 'button';
      b.textContent = '📲 অ্যাপ ইনস্টল করো';
      b.onclick = function () {
        if (!deferredInstall) return;
        deferredInstall.prompt();
        deferredInstall.userChoice.finally(function () { deferredInstall = null; showInstall(false); });
      };
      document.body.appendChild(b);
    }
    if (b) b.style.display = show && !isStandalone() ? 'block' : 'none';
  }
  window.addEventListener('appinstalled', function () { showInstall(false); });

  // ---- CSS ----
  var css = [
    '#sj-side{display:none}',
    '.sj-desk #sj-side{display:flex;flex-direction:column;gap:4px;position:fixed;left:0;top:0;bottom:0;width:230px;padding:18px 14px;background:#fff;border-right:1px solid #E6E3F5;z-index:900;overflow:auto;font-family:inherit}',
    '.sj-desk #sj-side a{display:block;padding:11px 14px;border-radius:12px;color:#14113A;text-decoration:none;font-weight:600;font-size:14.5px}',
    '.sj-desk #sj-side a:hover{background:#F0EEFF}',
    '.sj-desk #sj-side a.on{background:#1E1B4B;color:#fff}',
    '.sj-side-brand{font-weight:800;color:#1E1B4B;font-size:18px;padding:6px 10px 14px}',
    '.sj-desk .sj-bottom{display:none!important}',
    '.sj-desk body{padding-left:230px!important}',
    '.sj-app body{-webkit-user-select:none;user-select:none}',
    '.sj-app .sj-bottom{padding-bottom:env(safe-area-inset-bottom,0px)}',
    '#sj-install{position:fixed;right:14px;bottom:172px;z-index:880;padding:11px 16px;border:0;border-radius:999px;background:#FF9F1C;color:#1E1B4B;font-weight:800;font-size:14px;box-shadow:0 10px 24px rgba(255,159,28,.35);cursor:pointer;display:none}',
    '.sj-app #sj-install{display:none!important}'
  ].join('');
  var st = document.createElement('style'); st.id = 'sj-modes-css'; st.textContent = css;
  document.head.appendChild(st);

  // ---- চালু ----
  var t = null;
  function run() { applyMode(); refreshSide(); }
  function debounced() { clearTimeout(t); t = setTimeout(run, 120); }
  head(); run();
  window.addEventListener('resize', debounced);
  window.addEventListener('hashchange', debounced);
  new MutationObserver(debounced).observe(document.body, { childList: true, subtree: false });
  if (window.matchMedia) matchMedia('(display-mode: standalone)').addEventListener && matchMedia('(display-mode: standalone)').addEventListener('change', debounced);
})();
