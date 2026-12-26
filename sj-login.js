/* Study Jatra — sj-login.js
   লগইন পাতার চেহারা (সবুজ-টিল কাঁচ) + বাটনের সাজানো।
   কাজ বদলায় না। সামাজিক লগইন লগইন বাটনের নিচে: Google, Facebook, Apple।
   ফোন নাম্বার (OTP) পেন্ডিং হিসেবে সবার নিচে। */
(function () {
  if (window.__sjLogin) return; window.__sjLogin = 1;

  var S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  var ICON = {
    google: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6C4.8 19.8 8.2 22 12 22z"/><path fill="#FBBC05" d="M6.4 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.5H3.1C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.5l3.3-2.6z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 3.1 14.7 2 12 2 8.2 2 4.8 4.2 3.1 7.5l3.3 2.6C7.2 7.9 9.4 6.1 12 6.1z"/></svg>',
    mail: '<svg viewBox="0 0 24 24" width="18" height="18" ' + S + '><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" width="18" height="18" ' + S + '><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    key: '<svg viewBox="0 0 24 24" width="18" height="18" ' + S + '><circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M14 9l2 2"/></svg>',
    shield: '<svg viewBox="0 0 24 24" width="18" height="18" ' + S + '><path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/></svg>',
    send: '<svg viewBox="0 0 24 24" width="18" height="18" ' + S + '><path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/></svg>',
    refresh: '<svg viewBox="0 0 24 24" width="18" height="18" ' + S + '><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/></svg>',
    apple: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M16.4 12.6c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.8-.8-3-.8c-1.5 0-3 .9-3.8 2.3-1.6 2.8-.4 6.9 1.2 9.2.8 1.1 1.7 2.3 2.9 2.3 1.2 0 1.6-.8 3-.8s1.8.8 3 .8c1.2 0 2-1.1 2.8-2.3.9-1.3 1.2-2.5 1.2-2.6 0 0-2.4-.9-2.4-3.9zM14.1 5.5c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.7 1.4-.6.7-1.1 1.8-1 2.9 1 .1 2.1-.5 2.7-1.3z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg>'
  };

  function isLoginScreen() {
    var pw = document.querySelector('input[type="password"]');
    var bar = document.getElementById("sjbar");
    return !!pw && !(bar && bar.offsetParent !== null);
  }
  function txt(el) { return (el.textContent || "").replace(/\s+/g, " ").trim(); }
  function findBtn(re) {
    var list = document.querySelectorAll("button, a");
    for (var i = 0; i < list.length; i++) if (re.test(txt(list[i]))) return list[i];
    return null;
  }

  /* বাটনে আইকন (একবারই) */
  function iconButtons() {
    var rules = [
      [/পাসওয়ার্ড ভুলে/, "key"],
      [/আবার পাঠান|পুনরায় পাঠান/, "refresh"],
      [/ভেরিফাই|যাচাই করুন/, "shield"],
      [/ইমেইল পাঠান|লিংক পাঠান|পাঠান/, "send"]
    ];
    document.querySelectorAll("button, a").forEach(function (b) {
      if (b.dataset.sjl) return;
      var t = txt(b);
      for (var i = 0; i < rules.length; i++) {
        if (rules[i][0].test(t) && t.length < 40) {
          b.dataset.sjl = "1";
          b.classList.add("sjl-act");
          b.innerHTML = '<span class="sjl-ic">' + ICON[rules[i][1]] + '</span><span>' + t + '</span>';
          return;
        }
      }
    });
  }

  /* ইনপুটে আইকন */
  function fields() {
    document.querySelectorAll('input[type="email"], input[type="text"], input[type="password"]').forEach(function (i) {
      if (i.dataset.sjl) return;
      i.dataset.sjl = "1";
      var w = document.createElement("div");
      w.className = "sjl-field";
      i.parentNode.insertBefore(w, i);
      w.appendChild(i);
      w.insertAdjacentHTML("afterbegin", '<span class="sjl-fi">' + (i.type === "password" ? ICON.lock : ICON.mail) + '</span>');
    });
  }

  /* সামাজিক লগইন: লগইন বাটনের নিচে Google → Facebook → Apple; ফোন নাম্বার সবার নিচে */
  function arrange() {
    var pw = document.querySelector('input[type="password"]');
    if (!pw) return;
    var form = pw.closest("form") || pw.closest(".card") || pw.parentElement.parentElement;
    if (!form || form.querySelector(".sjl-socials")) return;

    var submit = form.querySelector('button[type="submit"]') || findBtn(/^লগইন/);
    var google = findBtn(/Google/i);
    var fb = findBtn(/Facebook/i);
    var apple = findBtn(/Apple/i);
    var phone = findBtn(/OTP|ফোন নাম্বার|মোবাইল নাম্বার/i);

    if (google) {
      google.dataset.sjl = "1";
      google.classList.add("sjl-social");
      if (!google.querySelector(".sjl-ic")) google.insertAdjacentHTML("afterbegin", '<span class="sjl-ic">' + ICON.google + '</span>');
    }
    if (fb && !fb.dataset.sjl) { fb.dataset.sjl = "1"; fb.innerHTML = '<span class="sjl-ic">' + ICON.facebook + '</span><span>Facebook</span>'; }
    if (apple && !apple.dataset.sjl) { apple.dataset.sjl = "1"; apple.innerHTML = '<span class="sjl-ic">' + ICON.apple + '</span><span>Apple</span>'; }

    var wrap = document.createElement("div");
    wrap.className = "sjl-socials";
    [google, fb, apple].forEach(function (b) { if (b) wrap.appendChild(b); });
    if (submit && submit.parentNode) submit.parentNode.insertBefore(wrap, submit.nextSibling);
    else form.appendChild(wrap);

    var pend = document.createElement("div");
    pend.className = "sjl-pending";
    pend.innerHTML = '<div class="sjl-ptitle">ফোন নাম্বার দিয়ে লগইন</div><div class="sjl-pnote">শীঘ্রই আসছে। চালু হলে এখানে দেখাবে।</div>';
    if (phone) pend.appendChild(phone);
    form.appendChild(pend);
  }

  function run() {
    var on = isLoginScreen();
    document.body.classList.toggle("sjlogin", on);
    if (!on) return;
    fields();
    iconButtons();
    arrange();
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
    "body.sjlogin button[type=submit]{height:54px;width:100%;border-radius:20px!important;background:linear-gradient(135deg,#1FB895,#0E7C6B)!important;color:#fff!important;font-size:15px;font-weight:700;box-shadow:0 14px 26px rgba(14,124,107,.35),inset 0 2px 0 rgba(255,255,255,.35)!important}" +
    "body.sjlogin .sjl-act{display:inline-flex!important;align-items:center;justify-content:center;gap:8px;min-height:48px;padding:10px 18px!important;border-radius:18px!important;background:#FFFFFF!important;color:#0E7C6B!important;font-weight:600;font-size:14px;box-shadow:0 6px 14px rgba(14,124,107,.12)!important;margin:6px 4px}" +
    "body.sjlogin .sjl-socials{display:flex;flex-direction:column;gap:10px;margin:14px 0 6px}" +
    "body.sjlogin .sjl-social,body.sjlogin .sjl-socials button{display:flex!important;align-items:center;justify-content:center;gap:10px;width:100%;height:54px;border-radius:20px!important;background:#FFFFFF!important;color:#0B3B36!important;font-weight:600;font-size:15px;box-shadow:0 8px 18px rgba(14,124,107,.12)!important;margin:0!important}" +
    "body.sjlogin .sjl-ic{display:inline-flex;align-items:center}" +
    "body.sjlogin .sjl-pending{margin-top:18px;padding:14px;border-radius:20px;background:rgba(255,255,255,.4);border:1px dashed rgba(14,124,107,.35);text-align:center}" +
    "body.sjlogin .sjl-ptitle{font-weight:700;font-size:14px;color:#0B3B36}" +
    "body.sjlogin .sjl-pnote{font-size:12px;color:#2C6B62;margin:4px 0 10px}" +
    "body.sjlogin .sjl-pending button{opacity:.6;cursor:not-allowed}" +
    "body.sjlogin a{color:#0E7C6B}";
  document.head.appendChild(st);

  new MutationObserver(run).observe(document.body, { childList: true, subtree: true });
  window.addEventListener("hashchange", run);
  run();
})();
