/* Study Jatra — sj-login.js
   লগইন পাতা: শুধু Continue with Google সক্রিয়। বাকি পদ্ধতি "শীঘ্রই আসছে"। */
(function () {
  if (window.__sjLg) return; window.__sjLg = 1;
  var FB = "https://www.gstatic.com/firebasejs/10.12.2/";
  function waitApp(A) {
    return new Promise(function (res, rej) {
      var t0 = Date.now();
      (function tick() {
        try { res(A.getApp()); }
        catch (e) {
          if (Date.now() - t0 > 15000) return rej(new Error("Firebase চালু হয়নি। পেজ রিফ্রেশ করো।"));
          setTimeout(tick, 250);
        }
      })();
    });
  }

  var E = null;
  function env() {
    if (E) return Promise.resolve(E);
    return Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js")]).then(function (r) {
      return waitApp(r[0]).then(function (app) {
      E = { A: r[1], auth: r[1].getAuth(app) };
      return E;
        });
    });
  }
  var GI = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="#4285F4" d="M21.6 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.4c-.2 1.2-.9 2.3-2 3v2.5h3.2c1.9-1.7 3-4.3 3-7.3z"/><path fill="#34A853" d="M12 22c2.7 0 5-.9 6.6-2.4l-3.2-2.5c-.9.6-2 1-3.4 1-2.6 0-4.8-1.8-5.6-4.1H3.1v2.6C4.8 19.8 8.2 22 12 22z"/><path fill="#FBBC05" d="M6.4 13.9c-.2-.6-.3-1.2-.3-1.9s.1-1.3.3-1.9V7.5H3.1C2.4 8.9 2 10.4 2 12s.4 3.1 1.1 4.5l3.3-2.6z"/><path fill="#EA4335" d="M12 6.1c1.5 0 2.8.5 3.8 1.5l2.9-2.9C17 3.1 14.7 2 12 2 8.2 2 4.8 4.2 3.1 7.5l3.3 2.6C7.2 7.9 9.4 6.1 12 6.1z"/></svg>';
  var MI = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 7l9 6 9-6"/></svg>';
  var PH = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="2" width="10" height="20" rx="3"/><path d="M11 18h2"/></svg>';

  var CSS =
    "#sjg{position:fixed;inset:0;z-index:940;overflow:auto;background:linear-gradient(180deg,#E9FBF6 0%,#C8F1E4 60%,#A7E6D4 100%);display:flex;align-items:center;justify-content:center;padding:24px 18px;font-family:'Hind Siliguri',Inter,sans-serif;color:#0B3B36}" +
    "#sjg *{box-sizing:border-box;outline:none!important;box-shadow:none;-webkit-tap-highlight-color:transparent}" +
    "#sjg .c{width:100%;max-width:400px;background:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.9);border-radius:28px;padding:26px 22px;box-shadow:0 16px 36px rgba(14,124,107,.18);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}" +
    "#sjg .logo{width:72px;height:72px;margin:4px auto 14px;border-radius:24px;background:linear-gradient(145deg,#2EC4A0,#0E7C6B);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:24px;box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 14px 26px rgba(14,124,107,.3)}" +
    "#sjg h2{margin:0;text-align:center;font-size:23px;font-weight:700}" +
    "#sjg .p{margin:6px 0 20px;text-align:center;font-size:13px;color:#2C6B62}" +
    "#sjg .btn{width:100%;height:56px;border-radius:20px;border:0;display:flex;align-items:center;justify-content:center;gap:10px;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer;background:#FFFFFF;color:#0B3B36;box-shadow:0 10px 20px rgba(14,124,107,.14);transition:transform .15s ease}" +
    "#sjg .btn:active{transform:scale(.98)}" +
    "#sjg .btn:disabled{opacity:.55;cursor:not-allowed}" +
    "#sjg .msg{min-height:20px;text-align:center;font-size:13px;margin:10px 0 0;color:#B3261E}" +
    "#sjg .soon{margin-top:22px;text-align:center;font-size:12px;color:#2C6B62;font-weight:600}" +
    "#sjg .row{display:flex;flex-direction:column;gap:10px;margin-top:10px}" +
    "#sjg .dis{display:flex;align-items:center;justify-content:center;gap:10px;height:50px;border-radius:18px;border:1px dashed rgba(14,124,107,.35);font-size:14px;color:#4A7A74;background:rgba(255,255,255,.35)}";

  function msg(t) { var m = document.getElementById("sjgM"); if (m) m.textContent = t; }
  function errText(e) {
    var c = (e && e.code) || "";
    if (c === "auth/popup-closed-by-user" || c === "auth/cancelled-popup-request") return "লগইন বাতিল হয়েছে। আবার চেষ্টা করো।";
    if (c === "auth/network-request-failed") return "ইন্টারনেট সংযোগ দেখো।";
    if (c === "auth/popup-blocked") return "পপআপ বন্ধ আছে। ব্রাউজারে পপআপ চালু করে আবার চেষ্টা করো।";
    return (e && e.message) ? e.message.replace(/^Firebase: /, "") : "কিছু একটা সমস্যা হয়েছে।";
  }

  function google() {
    var b = document.getElementById("sjgG"); if (b) b.disabled = true;
    env().then(function (e) {
      return e.A.signInWithPopup(e.auth, new e.A.GoogleAuthProvider());
    }).catch(function (e) { msg(errText(e)); if (b) b.disabled = false; });
  }

  function mount() {
    if (document.getElementById("sjg")) return;
    if (!document.getElementById("sjgcss")) {
      var st = document.createElement("style"); st.id = "sjgcss"; st.textContent = CSS; document.head.appendChild(st);
    }
    var o = document.createElement("div");
    o.id = "sjg";
    o.innerHTML =
      '<div class="c">' +
        '<div class="logo">SJ</div>' +
        '<h2>স্বাগতম</h2>' +
        '<p class="p">স্টাডি যাত্রায় লগইন করো</p>' +
        '<div class="row">' +
          '<button class="btn" id="sjgG">' + GI + '<span>Continue with Google</span></button>' +
        '</div>' +
        '<div class="msg" id="sjgM" role="status"></div>' +
        '<div class="soon">আরও পদ্ধতি শীঘ্রই আসছে</div>' +
        '<div class="row" style="margin-top:10px">' +
          '<div class="dis">' + MI + '<span>Email OTP দিয়ে লগইন, শীঘ্রই আসছে</span></div>' +
          '<div class="dis">' + PH + '<span>ফোন নাম্বার দিয়ে লগইন, শীঘ্রই আসছে</span></div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(o);
    document.getElementById("sjgG").onclick = google;
  }
  function unmount() { var o = document.getElementById("sjg"); if (o) o.remove(); }

  env().then(function (e) {
    e.A.onAuthStateChanged(e.auth, function (u) { if (u) unmount(); else mount(); });
  });
})();
