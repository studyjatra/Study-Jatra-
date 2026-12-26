/* Study Jatra — sj-login.js
   নতুন লগইন পাতা (তিনটি পদ্ধতি): Continue with Google, Continue with Email OTP (Gmail),
   ফোন নাম্বার (শীঘ্রই)। লগইন না থাকলে পুরো পাতা এটিই দেখাবে। */
(function () {
  if (window.__sjLg) return; window.__sjLg = 1;
  var FB = "https://www.gstatic.com/firebasejs/10.12.2/";
  var E = null;

  function env() {
    if (E) return Promise.resolve(E);
    return Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-functions.js")])
      .then(function (r) {
        var app = r[0].getApp();
        E = { A: r[1], F: r[2], auth: r[1].getAuth(app), fn: r[2].getFunctions(app, "asia-south1") };
        return E;
      });
  }

  var GI = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6C4.8 19.8 8.2 22 12 22z"/><path fill="#FBBC05" d="M6.4 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.5H3.1C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.5l3.3-2.6z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 3.1 14.7 2 12 2 8.2 2 4.8 4.2 3.1 7.5l3.3 2.6C7.2 7.9 9.4 6.1 12 6.1z"/></svg>';
  var MI = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/></svg>';
  var PH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="3"/><path d="M11 18h2"/></svg>';

  var CSS =
    "#sjg{position:fixed;inset:0;z-index:940;overflow:auto;background:linear-gradient(180deg,#E9FBF6 0%,#C8F1E4 60%,#A7E6D4 100%);display:flex;align-items:center;justify-content:center;padding:24px 18px;font-family:'Hind Siliguri',Inter,sans-serif;color:#0B3B36;-webkit-tap-highlight-color:transparent}" +
    "#sjg *{-webkit-tap-highlight-color:transparent;box-sizing:border-box}" +
    "#sjg button,#sjg input{outline:none!important;box-shadow:none}" +
    "#sjg .sjg-card{width:100%;max-width:400px;background:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.9);border-radius:28px;padding:26px 22px;box-shadow:0 16px 36px rgba(14,124,107,.18);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}" +
    "#sjg .sjg-logo{width:72px;height:72px;margin:4px auto 14px;border-radius:24px;background:linear-gradient(145deg,#2EC4A0,#0E7C6B);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:24px;box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 14px 26px rgba(14,124,107,.3)}" +
    "#sjg .sjg-h{margin:0;text-align:center;font-size:23px;font-weight:700}" +
    "#sjg .sjg-p{margin:6px 0 18px;text-align:center;font-size:13px;color:#2C6B62}" +
    "#sjg .sjg-btn{width:100%;height:54px;border-radius:20px;border:0;display:flex;align-items:center;justify-content:center;gap:10px;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer;margin:0 0 12px;transition:transform .15s ease}" +
    "#sjg .sjg-btn:active{transform:scale(.98)}" +
    "#sjg .sjg-btn:disabled{opacity:.5;cursor:not-allowed}" +
    "#sjg .sjg-g{background:#FFFFFF;color:#0B3B36;box-shadow:0 8px 18px rgba(14,124,107,.12)}" +
    "#sjg .sjg-pr{background:linear-gradient(135deg,#1FB895,#0E7C6B);color:#fff;box-shadow:0 14px 26px rgba(14,124,107,.32)}" +
    "#sjg .sjg-or{display:flex;align-items:center;gap:10px;margin:8px 0 14px;font-size:12px;color:#2C6B62}" +
    "#sjg .sjg-or::before,#sjg .sjg-or::after{content:'';flex:1;height:1px;background:rgba(14,124,107,.25)}" +
    "#sjg .sjg-l{display:block;font-size:13px;font-weight:600;margin:0 2px 4px}" +
    "#sjg .sjg-in{width:100%;height:52px;border-radius:16px;border:1px solid rgba(14,124,107,.18);background:#fff;padding:0 16px;font-size:15px;font-family:inherit;color:#0B3B36;margin:0 0 12px;-webkit-appearance:none;appearance:none}" +
    "#sjg .sjg-code{text-align:center;font-size:22px;letter-spacing:8px;font-weight:700}" +
    "#sjg .sjg-otp{margin-top:4px}" +
    "#sjg .sjg-rs{display:flex;justify-content:space-between;align-items:center;font-size:13px;margin:4px 2px 10px}" +
    "#sjg .sjg-link{background:none;border:0;color:#0E7C6B;font-family:inherit;font-size:13px;font-weight:600;cursor:pointer;padding:6px 2px}" +
    "#sjg .sjg-link:disabled{color:#8AA8A3;cursor:not-allowed}" +
    "#sjg .sjg-msg{min-height:20px;text-align:center;font-size:13px;margin:6px 0;color:#B3261E}" +
    "#sjg .sjg-msg.ok{color:#0E7C6B}" +
    "#sjg .sjg-dis{display:flex;align-items:center;justify-content:center;gap:8px;height:46px;border-radius:16px;border:1px dashed rgba(14,124,107,.35);font-size:13px;color:#4A7A74;margin-top:8px}" +
    "#sjg .sjg-links{display:flex;justify-content:space-between;gap:8px;margin-top:14px;flex-wrap:wrap}";

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function msg(t, ok) {
    var m = document.getElementById("sjgM"); if (!m) return;
    m.textContent = t; m.className = "sjg-msg" + (ok ? " ok" : "");
  }
  function errText(e) {
    var c = e && e.code || "";
    if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "লগইন বাতিল হয়েছে।";
    if (c === "auth/account-exists-with-different-credential") return "এই ইমেইল দিয়ে Email OTP থেকে লগইন করুন।";
    if (c === "auth/network-request-failed") return "ইন্টারনেট সংযোগ দেখুন।";
    if (c === "functions/unavailable" || c === "functions/internal") return "OTP সেবা এখনো চালু হয়নি। একটু পরে চেষ্টা করুন।";
    return (e && e.message) ? e.message.replace(/^Firebase: /, "") : "কিছু একটা সমস্যা হয়েছে।";
  }
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

  var timer = null;
  function startCooldown(sec) {
    var btn = document.getElementById("sjgR"), t = document.getElementById("sjgT");
    clearInterval(timer); btn.disabled = true;
    var left = sec;
    function tick() {
      if (left <= 0) { clearInterval(timer); t.textContent = ""; btn.disabled = false; return; }
      t.textContent = left + " সেকেন্ড পর আবার পাঠাতে পারবেন";
      left--;
    }
    tick(); timer = setInterval(tick, 1000);
  }

  function sendOtp() {
    var email = document.getElementById("sjgE").value.trim().toLowerCase();
    if (!validEmail(email)) return msg("সঠিক ইমেইল লিখুন।");
    var b = document.getElementById("sjgS"); b.disabled = true;
    env().then(function (e) {
      return e.F.httpsCallable(e.fn, "requestEmailOtp")({ email: email });
    }).then(function (res) {
      document.getElementById("sjgO").hidden = false;
      document.getElementById("sjgC").focus();
      msg("কোড পাঠানো হয়েছে। ইনবক্স ও Spam ফোল্ডার দেখুন।", true);
      startCooldown((res.data && res.data.retryAfter) || 60);
    }).catch(function (e) { msg(errText(e)); })
      .finally(function () { b.disabled = false; });
  }

  function verifyOtp() {
    var email = document.getElementById("sjgE").value.trim().toLowerCase();
    var code = document.getElementById("sjgC").value.trim();
    if (!/^\d{6}$/.test(code)) return msg("৬ সংখ্যার কোড লিখুন।");
    var b = document.getElementById("sjgV"); b.disabled = true;
    env().then(function (e) {
      return e.F.httpsCallable(e.fn, "verifyEmailOtp")({ email: email, code: code })
        .then(function (res) { return e.A.signInWithCustomToken(e.auth, res.data.token); });
    }).then(function () {
      msg("লগইন হয়েছে।", true);
    }).catch(function (e) { msg(errText(e)); })
      .finally(function () { b.disabled = false; });
  }

  function google() {
    env().then(function (e) {
      return e.A.signInWithPopup(e.auth, new e.A.GoogleAuthProvider());
    }).catch(function (e) { msg(errText(e)); });
  }

  function forgot() {
    var email = document.getElementById("sjgE").value.trim().toLowerCase();
    if (!validEmail(email)) return msg("পাসওয়ার্ড রিসেটের জন্য ইমেইল লিখুন।");
    env().then(function (e) {
      return e.A.sendPasswordResetEmail(e.auth, email);
    }).then(function () { msg("রিসেট লিংক ইমেইলে পাঠানো হয়েছে।", true); })
      .catch(function (e) { msg(errText(e)); });
  }

  function mount() {
    if (document.getElementById("sjg")) return;
    if (!document.getElementById("sjgcss")) {
      var st = document.createElement("style"); st.id = "sjgcss"; st.textContent = CSS; document.head.appendChild(st);
    }
    var o = document.createElement("div");
    o.id = "sjg";
    o.innerHTML =
      '<div class="sjg-card">' +
        '<div class="sjg-logo">SJ</div>' +
        '<h2 class="sjg-h">স্বাগতম</h2>' +
        '<p class="sjg-p">স্টাডি যাত্রায় লগইন করো</p>' +
        '<button class="sjg-btn sjg-g" id="sjgG">' + GI + '<span>Continue with Google</span></button>' +
        '<div class="sjg-or">অথবা</div>' +
        '<label class="sjg-l" for="sjgE">Gmail / ইমেইল</label>' +
        '<input id="sjgE" class="sjg-in" type="email" inputmode="email" autocomplete="email" placeholder="you@gmail.com">' +
        '<button class="sjg-btn sjg-pr" id="sjgS">' + MI + '<span>Continue with Email OTP</span></button>' +
        '<div id="sjgO" class="sjg-otp" hidden>' +
          '<label class="sjg-l" for="sjgC">৬ সংখ্যার কোড</label>' +
          '<input id="sjgC" class="sjg-in sjg-code" inputmode="numeric" maxlength="6" placeholder="------" autocomplete="one-time-code">' +
          '<button class="sjg-btn sjg-pr" id="sjgV">যাচাই করে লগইন</button>' +
          '<div class="sjg-rs"><span id="sjgT"></span><button class="sjg-link" id="sjgR" disabled>আবার পাঠান</button></div>' +
        '</div>' +
        '<div id="sjgM" class="sjg-msg" role="status"></div>' +
        '<div class="sjg-dis">' + PH + '<span>ফোন নাম্বার দিয়ে লগইন, শীঘ্রই আসছে</span></div>' +
        '<div class="sjg-links">' +
          '<button class="sjg-link" id="sjgF">পাসওয়ার্ড ভুলে গেছেন?</button>' +
          '<button class="sjg-link" id="sjgU">নতুন অ্যাকাউন্ট / সাইন আপ</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(o);
    document.getElementById("sjgG").onclick = google;
    document.getElementById("sjgS").onclick = sendOtp;
    document.getElementById("sjgV").onclick = verifyOtp;
    document.getElementById("sjgR").onclick = sendOtp;
    document.getElementById("sjgF").onclick = forgot;
    document.getElementById("sjgU").onclick = function () {
      document.getElementById("sjgE").focus();
      msg("ইমেইল লিখে Continue with Email OTP চাপুন। নতুন হলে অ্যাকাউন্ট নিজে থেকেই তৈরি হবে।", true);
    };
    document.getElementById("sjgE").onkeydown = function (ev) { if (ev.key === "Enter") sendOtp(); };
    document.getElementById("sjgC").onkeydown = function (ev) { if (ev.key === "Enter") verifyOtp(); };
  }
  function unmount() {
    var o = document.getElementById("sjg"); if (o) o.remove();
    clearInterval(timer);
  }

  env().then(function (e) {
    e.A.onAuthStateChanged(e.auth, function (u) { if (u) unmount(); else mount(); });
  });
})();
