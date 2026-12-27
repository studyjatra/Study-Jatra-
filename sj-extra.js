/* Study Jatra — sj-extra.js
   1) PDF নোট: সাইট থেকে বের না হয়ে ভেতরে PDF দেখা + ডাউনলোড
   2) ভাসমান গোল সাহায্য বাটন (ডান নিচে) — লিংক অ্যাডমিন প্যানেল থেকে বদলানো যায় */
(function () {
  if (window.__sjExtra) return; window.__sjExtra = 1;

  var FB = "https://www.gstatic.com/firebasejs/10.12.2/";
  var loaded = null;
  function load() {
    if (loaded) return loaded;
    loaded = window.sjhLoad ? window.sjhLoad() :
      Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")])
      .then(function (r) {
        var a = r[0].getApp(), au = r[1].getAuth(a);
        return au.authStateReady().then(function () { return { db: r[2].getFirestore(a), user: au.currentUser, f: r[2] }; });
      });
    return loaded;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var st = document.createElement("style");
  st.textContent =
    ".sjx-ov{position:fixed;inset:0;background:rgba(10,14,40,.55);z-index:9000;display:flex;align-items:flex-end;justify-content:center}" +
    ".sjx-sh{background:#fff;color:#141A3D;width:100%;max-width:560px;max-height:88vh;border-radius:28px 28px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -8px 30px rgba(20,30,90,.25);font-family:'Hind Siliguri',Inter,sans-serif}" +
    ".sjx-sh.big{height:92vh;max-width:900px}" +
    ".sjx-hd{display:flex;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid #EEF1F8}" +
    ".sjx-hd b{flex:1;font-size:1.05rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".sjx-btn{border:0;border-radius:16px;padding:12px 16px;min-height:48px;font-weight:600;font-size:.92rem;background:#3F4FE0;color:#fff;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:8px;font-family:inherit}" +
    ".sjx-btn.g{background:#F1F4FC;color:#17215E}" +
    ".sjx-x{width:44px;height:44px;border-radius:50%;border:0;background:#F1F4FC;color:#17215E;font-size:1.1rem;cursor:pointer;flex:0 0 auto}" +
    ".sjx-fr{flex:1;border:0;width:100%;background:#F3F6FD;min-height:70vh}" +
    ".sjx-msg{padding:28px;text-align:center;color:#5C6485}" +
    ".sjx-bd{padding:18px;overflow:auto}" +
    ".sjx-bd h3{margin:14px 0 10px;font-size:1rem}" +
    ".sjx-links{display:grid;grid-template-columns:1fr 1fr;gap:12px}" +
    ".sjx-link{display:flex;align-items:center;gap:12px;padding:14px;border-radius:20px;background:#F7F9FF;text-decoration:none;color:#17215E;box-shadow:0 2px 8px rgba(20,32,90,.06);min-height:72px}" +
    ".sjx-link .ic{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:1rem;flex:0 0 auto;box-shadow:inset 0 -3px 8px rgba(255,255,255,.25)}" +
    ".sjx-link b{font-size:.92rem;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".sjx-link small{color:#6B739C;font-size:.76rem}" +
    ".sjx-bd details{border-radius:18px;background:#F7F9FF;padding:12px 14px;margin:8px 0}" +
    ".sjx-bd summary{font-weight:600;cursor:pointer;min-height:36px}" +
    ".sjx-bd details p{color:#3A4370;font-size:.9rem;line-height:1.7}" +
    "#sjx-help{position:fixed;right:18px;bottom:118px;z-index:850;width:62px;height:62px;border-radius:50%;border:0;padding:0;cursor:pointer;" +
      "background:radial-gradient(circle at 30% 25%,#FFE08A,#FF8A00 38%,#E0147A 72%,#7A1FD6);color:#fff;" +
      "box-shadow:inset 0 -5px 12px rgba(255,255,255,.3),0 0 0 4px rgba(255,138,0,.25),0 12px 26px rgba(224,20,122,.5);display:grid;place-items:center;animation:sjxFloat 3.2s ease-in-out infinite}" +
    "#sjx-help svg{width:28px;height:28px;stroke:#fff;fill:none;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}" +
    "@keyframes sjxFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}" +
    "@media (prefers-reduced-motion:reduce){#sjx-help{animation:none}}" +
    "@media (min-width:900px){#sjx-help{bottom:26px;right:26px}}";
  document.head.appendChild(st);

  function overlay(html, big) {
    var ov = document.createElement("div");
    ov.className = "sjx-ov";
    ov.innerHTML = html;
    if (big) ov.firstElementChild.classList.add("big");
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
    var x = ov.querySelector(".sjx-x");
    if (x) x.onclick = function () { ov.remove(); };
    return ov;
  }

  /* ---------- 1) PDF viewer ---------- */
  function driveId(url) {
    var m = url.match(/\/d\/([\w-]+)/) || url.match(/[?&]id=([\w-]+)/);
    return m ? m[1] : "";
  }
  function openPdf(url, title) {
    var id = driveId(url);
    var preview = id ? "https://drive.google.com/file/d/" + id + "/preview" : url;
    var dl = id ? "https://drive.google.com/uc?export=download&id=" + id : url;
    var body = id
      ? '<iframe class="sjx-fr" src="' + esc(preview) + '" title="PDF"></iframe>'
      : '<div class="sjx-msg"><p>এই PDF সরাসরি সাইটে দেখানো যাচ্ছে না।</p><a class="sjx-btn" href="' + esc(url) + '" target="_blank" rel="noopener">খুলুন</a></div>';
    overlay('<div class="sjx-sh big"><div class="sjx-hd"><b>' + esc(title || "PDF নোট") + '</b>' +
      '<a class="sjx-btn" href="' + esc(dl) + '" target="_blank" rel="noopener" download>ডাউনলোড</a>' +
      '<button class="sjx-x" aria-label="বন্ধ করুন">✕</button></div>' + body + '</div>', true);
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var txt = a.textContent || "", h = a.getAttribute("href") || "";
    if (!/PDF/i.test(txt) || !/^https:\/\//.test(h)) return;
    e.preventDefault(); e.stopPropagation();
    openPdf(h, txt.replace(/^[^\w\u0980-\u09FF]+/, "").trim());
  }, true);

  /* ---------- 2) সাহায্য: লিংক ---------- */
  var COL = {
    facebook: ["#1877F2", "f"], whatsapp: ["#25D366", "W"], messenger: ["#0084FF", "M"],
    youtube: ["#FF0000", "Y"], phone: ["#3F4FE0", "☎"], email: ["#B3261E", "@"],
    telegram: ["#229ED9", "T"], instagram: ["#E1306C", "I"], tiktok: ["#111111", "T"],
    web: ["#17215E", "W"]
  };
  var TYPE_NAME = { facebook: "Facebook", whatsapp: "WhatsApp", messenger: "Messenger", youtube: "YouTube",
    phone: "ফোন", email: "ইমেইল", telegram: "Telegram", instagram: "Instagram", tiktok: "TikTok", web: "ওয়েবসাইট" };

  function href(it) {
    var v = String(it.value || "").trim();
    if (it.type === "phone") return "tel:" + v.replace(/\s/g, "");
    if (it.type === "email") return "mailto:" + v;
    if (it.type === "whatsapp") return "https://wa.me/" + v.replace(/\D/g, "");
    return v;
  }

  function linksHtml(items) {
    if (!items || !items.length) return '<p>যোগাযোগের তথ্য এখনো যোগ করা হয়নি।</p>';
    return '<div class="sjx-links">' + items.map(function (it) {
      var c = COL[it.type] || COL.web;
      return '<a class="sjx-link" href="' + esc(href(it)) + '"' + (/^https?:/.test(href(it)) ? ' target="_blank" rel="noopener"' : '') + '>' +
        '<span class="ic" style="background:' + c[0] + '">' + c[1] + '</span>' +
        '<span style="min-width:0"><b>' + esc(it.label || TYPE_NAME[it.type]) + '</b><small>' + esc(TYPE_NAME[it.type] || "") + '</small></span></a>';
    }).join("") + '</div>';
  }

  function helpSheet() {
    var ov = overlay('<div class="sjx-sh"><div class="sjx-hd"><b>সাহায্য ও যোগাযোগ</b><button class="sjx-x" aria-label="বন্ধ করুন">✕</button></div>' +
      '<div class="sjx-bd" id="sjx-body"><p>লোড হচ্ছে...</p></div></div>');
    load().then(function (L) {
      return L.f.getDoc(L.f.doc(L.db, "settings", "help"));
    }).then(function (snap) {
      var items = snap.exists() && snap.data().items ? snap.data().items : [];
      ov.querySelector("#sjx-body").innerHTML =
        '<h3>যোগাযোগ করুন</h3>' + linksHtml(items) +
        '<h3>সাধারণ প্রশ্ন</h3>' +
        '<details><summary>PDF নোট কীভাবে দেখব?</summary><p>ক্লাসের “PDF নোট” চাপলে সাইটের ভেতরেই খুলবে। উপরের “ডাউনলোড” চাপলে ফাইল নামবে।</p></details>' +
        '<details><summary>পরীক্ষা কীভাবে দেব?</summary><p>“শেখা” থেকে বিষয় ও ক্লাস বেছে পরীক্ষায় ঢুকুন।</p></details>' +
        '<details><summary>ফলাফল কোথায় দেখব?</summary><p>নিচের মেনুর “আমি” থেকে ফলাফল দেখা যাবে।</p></details>' +
        '<details><summary>সমস্যা হলে কী করব?</summary><p>স্ক্রিনের ছবি ও কী করছিলেন লিখে উপরের যোগাযোগ মাধ্যমে জানান।</p></details>';
      // শুধু অ্যাডমিন: সাহায্য লিংক সম্পাদনার পাতায় যাওয়ার বোতাম
      load().then(function (L) {
        if (!L.user) return null;
        return L.f.getDoc(L.f.doc(L.db, "users", L.user.uid)).then(function (us) {
          return us.exists() && us.data().role === "admin";
        });
      }).then(function (isAdmin) {
        if (!isAdmin) return;
        var body = ov.querySelector("#sjx-body");
        if (!body) return;
        body.insertAdjacentHTML("afterbegin",
          '<div class="sjx-links"><a class="sjx-link" href="#/adminpanel" data-sjx-adm>' +
          '<span class="ic" style="background:#E0147A">⚙️</span>' +
          '<span style="min-width:0"><b>লিংক যোগ/সম্পাদনা (অ্যাডমিন)</b><small>মেসেঞ্জার, ফেসবুক, WhatsApp যোগ করুন</small></span></a></div>');
        var ab = ov.querySelector("[data-sjx-adm]");
        if (ab) ab.onclick = function () { var x = ov.querySelector(".sjx-x"); if (x) x.click(); };
      }).catch(function () {});
    }).catch(function () {
      ov.querySelector("#sjx-body").innerHTML = '<p>তথ্য লোড করা যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।</p>';
    });
  }

  function addHelp() {
    if (document.getElementById("sjx-help")) return;
    var b = document.createElement("button");
    b.id = "sjx-help";
    b.setAttribute("aria-label", "সাহায্য ও যোগাযোগ");
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><path d="M12 17.5h.01"/></svg>';
    b.onclick = helpSheet;
    document.body.appendChild(b);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addHelp);
  else addHelp();
})();
