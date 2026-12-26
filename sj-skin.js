/* Study Jatra — sj-skin.js
   শুধু অ্যাডমিন পাতায় (#/admin) কাজ করে। বাটনের আসল কাজ (click) বদলায় না,
   শুধু দেখতে বদলায়: বিভাগগুলো আইকন-কার্ড গ্রিড হয়, কোর্সের বাটনে আইকন বসে। */
(function () {
  if (window.__sjSkin) return; window.__sjSkin = 1;

  var P = { // লাইন আইকন
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5"/><path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1"/><path d="M9 13l2 2 4-4"/>',
    photo: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/>',
    save: '<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 3v5h7V3M7 21v-6h10v6"/>',
    restore: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    speak: '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M17 8a5 5 0 0 1 0 8"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/>',
    archive: '<rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9M10 13h4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };
  function svg(k, s) {
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + P[k] + '</svg>';
  }

  var MENU = {
    "বিষয় ব্যবস্থাপনা": ["layers", "বিষয় ও ক্লাস সাজান", "#DCE4FF", "#17215E"],
    "প্রশ্নব্যাংক": ["db", "প্রশ্ন যোগ ও সম্পাদনা", "#FFE9A8", "#7A5200"],
    "নীতিমালা পাতা": ["file", "আইনি ও স্থায়ী পাতা", "#E4E0FF", "#3B2FA0"],
    "পরীক্ষা ব্যবস্থাপনা": ["clip", "MCQ ও CQ পরীক্ষা", "#D6F5EA", "#0F6B52"],
    "ছবি ব্যবস্থাপনা": ["photo", "ছবি আপলোড ও বদল", "#FFDCE6", "#8A1F45"],
    "ছাত্র তালিকা": ["users", "শিক্ষার্থী খোঁজা ও দেখা", "#DCE4FF", "#17215E"],
    "ব্যাকআপ": ["save", "ডেটার কপি রাখুন", "#D6F5EA", "#0F6B52"],
    "ব্যাকআপ ফেরত আনা": ["restore", "আগের কপি ফিরিয়ে আনুন", "#FFE9A8", "#7A5200"],
    "নোটিশ ব্যবস্থাপনা": ["speak", "নোটিশ যোগ ও মোছা", "#FFDCE6", "#8A1F45"],
    "অ্যাসাইনমেন্ট ও CQ ব্যবস্থাপনা": ["pen", "অ্যাসাইনমেন্ট ও CQ", "#E4E0FF", "#3B2FA0"]
  };
  var ACT = {
    "এডিট": ["pen", "এডিট", "#EAF0FF", "#2B37B8"],
    "ক্লাসগুলো": ["list", "ক্লাস", "#E6F8EF", "#0F6B52"],
    "আর্কাইভ": ["archive", "আর্কাইভ", "#FFF4DC", "#8A5A00"],
    "মুছুন": ["trash", "মুছুন", "#FDECEC", "#B3261E"]
  };

  function norm(t) { return String(t || "").replace(/[^\u0980-\u09FFA-Za-z ]/g, "").replace(/\s+/g, " ").trim(); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function decorate() {
    var app = document.getElementById("app");
    if (!app) return;
    var menuBtns = [];
    app.querySelectorAll("button").forEach(function (b) {
      if (b.dataset.sjd) return;
      var key = norm(b.textContent);
      if (MENU[key] && !b.closest(".sjgrid")) menuBtns.push({ b: b, key: key });
      else if (ACT[key] && !b.closest(".sjgrid")) {
        var a = ACT[key];
        b.dataset.sjd = "1";
        b.classList.add("sjbtn");
        b.style.background = a[2]; b.style.color = a[3];
        b.innerHTML = svg(a[0], 20) + '<span>' + a[1] + '</span>';
      }
    });
    if (menuBtns.length) {
      var first = menuBtns[0].b;
      var grid = document.createElement("div");
      grid.className = "sjgrid";
      first.parentNode.insertBefore(grid, first);
      menuBtns.forEach(function (m) {
        var v = MENU[m.key], b = m.b;
        b.dataset.sjd = "1";
        b.removeAttribute("style");
        b.classList.add("sjtile");
        b.innerHTML = '<span class="sjico" style="background:' + v[2] + ';color:' + v[3] + '">' + svg(v[0], 26) + '</span>' +
          '<b>' + esc(m.key) + '</b><small>' + esc(v[1]) + '</small>';
        grid.appendChild(b);
      });
    }
  }

  var pending = false;
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(function () {
      pending = false;
      if (document.body.classList.contains("sjk")) decorate();
    });
  }

  var st = document.createElement("style");
  st.textContent =
    "body.sjk{background:#F4F6FC!important}" +
    "body.sjk #app{max-width:720px;margin:0 auto;padding:18px 16px 120px}" +
    "body.sjk h1,body.sjk h2,body.sjk h3{color:#17215E;letter-spacing:.2px}" +
    "body.sjk .card,body.sjk section,body.sjk fieldset{border-radius:26px!important;background:#fff!important;border:0!important;box-shadow:0 8px 26px rgba(20,32,90,.08)!important;padding:20px!important;margin-bottom:18px!important}" +
    "body.sjk input,body.sjk select,body.sjk textarea{border-radius:16px!important;min-height:50px;font-family:inherit;border:1px solid #DDE2F2!important;padding:12px 14px;background:#fff;margin:6px 0 14px}" +
    "body.sjk input:focus,body.sjk select:focus,body.sjk textarea:focus{outline:none;border-color:#3F4FE0!important;box-shadow:0 0 0 4px rgba(63,79,224,.15)}" +
    "body.sjk label{font-weight:600;color:#17215E;font-size:14px}" +
    ".sjgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:6px 0 22px}" +
    ".sjtile{display:flex!important;flex-direction:column;align-items:flex-start;gap:10px;min-height:150px;width:100%;padding:18px!important;margin:0!important;border:0!important;border-radius:24px!important;background:#fff!important;color:#17215E!important;box-shadow:0 8px 22px rgba(20,32,90,.08)!important;text-align:left;font-family:inherit;cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}" +
    ".sjtile:hover{transform:translateY(-2px);box-shadow:0 12px 26px rgba(20,32,90,.14)!important}" +
    ".sjtile:active{transform:scale(.98)}" +
    ".sjtile b{font-size:15px;font-weight:700;line-height:1.35}" +
    ".sjtile small{color:#6B739C;font-size:12.5px;font-weight:400;line-height:1.5}" +
    ".sjico{width:52px;height:52px;border-radius:18px;display:grid;place-items:center;flex:0 0 auto}" +
    ".sjbtn{display:inline-flex!important;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-width:88px;min-height:72px!important;padding:12px 10px!important;margin:4px 6px 4px 0!important;border:0!important;border-radius:20px!important;font-size:12.5px!important;font-weight:700!important;font-family:inherit;cursor:pointer;box-shadow:0 4px 12px rgba(20,32,90,.08)!important}" +
    ".sjbtn svg{flex:0 0 auto}" +
    "@media (max-width:360px){.sjgrid{grid-template-columns:1fr}}" +
    "@media (prefers-reduced-motion:reduce){.sjtile{transition:none}}";
  document.head.appendChild(st);

  function sync() {
    var h = (location.hash || "").split("?")[0];
    document.body.classList.toggle("sjk", h === "#/admin");
    if (h === "#/admin") schedule();
  }
  window.addEventListener("hashchange", sync);
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
  sync();
})();
