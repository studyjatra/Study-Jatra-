/* sj-pwa.js — installs Study Jatra on phones (Android: one-tap button; iPhone: short guide).
   Loaded once from index.html. Does nothing if the app is already installed. */
(function () {
  'use strict';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  if (standalone) return;

  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  var deferred = null;

  function makeButton(text) {
    var b = document.createElement('button');
    b.id = 'sjInstall';
    b.type = 'button';
    b.textContent = text;
    b.setAttribute('style',
      'position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);' +
      'z-index:9999;padding:14px 16px;border:0;border-radius:14px;background:#1E3A8A;color:#fff;' +
      'font:500 15px system-ui,sans-serif;cursor:pointer;display:none');
    document.body.appendChild(b);
    return b;
  }

  if (isIOS) {
    var hint = makeButton('আইফোনে ইনস্টল: শেয়ার ➜ "হোম স্ক্রিনে যোগ করুন"');
    hint.style.display = 'block';
    hint.onclick = function () { hint.remove(); };
    return;
  }

  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    var b = document.getElementById('sjInstall') || makeButton('অ্যাপ হিসেবে ইনস্টল করুন');
    b.style.display = 'block';
    b.onclick = function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.finally(function () { deferred = null; b.remove(); });
    };
  });

  window.addEventListener('appinstalled', function () {
    var b = document.getElementById('sjInstall');
    if (b) b.remove();
  });
})();
