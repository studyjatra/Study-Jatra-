/* Study Jatra — sj-login.js
   লগইন পাতার চেহারা: সবুজ-টিল কাঁচ (অপশন খ)। শুধু দেখতে বদলায়, লগইনের কাজ বদলায় না।
   লগইন পাতা দেখা গেলে body-তে "sjlogin" ক্লাস বসে; নিচের নেভিগেশন থাকলে বা পাসওয়ার্ড ফিল্ড না থাকলে কিছু হয় না। */
(function () {
  if (window.__sjLogin) return; window.__sjLogin = 1;

  var ICON = {
    google: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6C4.8 19.8 8.2 22 12 22z"/><path fill="#FBBC05" d="M6.4 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.5H3.1C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.5l3.3-2.6z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 3.1 14.7 2 12 2 8.2 2 4.8 4.2 3.1 7.5l3.3 2.6C7.2 7.9 9.4 6.1 12 6.1z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>'
  };

  function isLoginScreen() {
    var pw = document.querySelector('input[type="password"]');
    var bar = document.getElementById("sjbar");
    return !!pw && !(bar && bar.offsetParent !== null);
  }

  function decorate() {
    var on = isLoginScreen();
    document.body.classList.toggle("sjlogin", on);
    if (!on) return;
    document.querySelectorAll("button, a").forEach(function (b) {
      if (b.dataset.sjl) return;
      var t = (b.textContent || "").trim();
      if (/Google/i.test(t) && !/Facebook|Apple/i.test(t)) {
        b.dataset.sjl = "1"; b.classList.add("sjl-social");
        b.insertAdjacentHTML("afterbegin", '<span class="sjl-ic">' + ICON.google + '</span>');
      }
    });
    document.querySelectorAll('input[type="email"], input[type="text"]').forEach(function (i) {
      if (i.dataset.sjl) return;
      i.dataset.sjl = "1";
      var w = document.createElement("div");
      w.className = "sjl-field";
      i.parentNode.insertBefore(w, i);
      w.appendChild(i);
      w.insertAdjacentHTML("afterbegin", '<span class="sjl-fi">' + ICON.mail + '</span>');
    });
    document.querySelectorAll('input[type="password"]').forEach(function (i) {
      if (i.dataset.sjl) return;
      i.dataset.sjl = "1";
      var w = document.createElement("div");
      w.className = "sjl-field";
      i.parentNode.insertBefore(w, i);
      w.appendChild(i);
      w.insertAdjacentHTML("afterbegin", '<span class="sjl-fi">' + ICON.lock + '</span>');
    });
  }

  var st = document.createElement("style");
  st.textContent =
    "body.sjlogin{margin:0;min-height:100vh;background:linear-gradient(180deg,#E9FBF6 0%,#C8F1E4 60%,#A7E6D4 100%)!important;color:#0B3B36!important}" +
    "body.sjlogin main,body.sjlogin #app,body.sjlogin .login,body.sjlogin form{max-width:440px;margin:0 auto;font-family:'Hind Siliguri',Inter,sans-serif}" +
    "body.sjlogin h1,body.sjlogin h2{color:#0B3B36;text-align:center;font-weight:700}" +
    "body.sjlogin .card,body.sjlogin form{background:rgba(255,255,255,.55)!important;border:1px solid rgba(255,255,255,.85)!important;border-radius:28px!important;box-shadow:0 16px 36px rgba(14,124,107,.18)!important;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);padding:22px!important}" +
    "body.sjlogin .sjl-field{display:flex;align-items:center;gap:10px;height:54px;border-radius:18px;background:rgba(255,255,255,.85);border:1px solid rgba(14,124,107,.16);padding:0 14px;margin:0 0 12px}" +
    "body.sjlogin .sjl-field:focus-within{border-color:#1FB895;box-shadow:0 0 0 4px rgba(31,184,149,.18)}" +
    "body.sjlogin .sjl-field input{flex:1;min-width:0;border:0!important;background:transparent!important;outline:none;font-size:15px;font-family:inherit;color:#0B3B36;height:100%}" +
    "body.sjlogin .sjl-fi{color:#0E7C6B;display:flex}" +
    "body.sjlogin button{font-family:inherit;border:0;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}" +
    "body.sjlogin button:active{transform:scale(.98)}" +
    "body.sjlogin button[type=submit],body.sjlogin .primary{height:54px;width:100%;border-radius:20px!important;background:linear-gradient(135deg,#1FB895,#0E7C6B)!important;color:#fff!important;font-size:15px;font-weight:700;box-shadow:0 14px 26px rgba(14,124,107,.35),inset 0 2px 0 rgba(255,255,255,.35)!important}" +
    "body.sjlogin .sjl-social{display:flex!important;align-items:center;justify-content:center;gap:10px;width:100%;height:54px;border-radius:20px!important;background:#FFFFFF!important;color:#0B3B36!important;font-weight:600;font-size:15px;box-shadow:0 8px 18px rgba(14,124,107,.12)!important;margin-bottom:12px}" +
    "body.sjlogin .sjl-ic{display:inline-flex}" +
    "body.sjlogin a{color:#0E7C6B}" +
    "@media (prefers-reduced-motion:reduce){body.sjlogin button{transition:none}}";
  document.head.appendChild(st);

  new MutationObserver(decorate).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", decorate);
  decorate();
})();
