/* Study Jatra — sj-admin-panel.js
   শুধু #/adminpanel পাতায় কাজ করে। অন্য কোনো পাতায় কিছু বদলায় না।
   শুধু users/{uid}.role === "admin" ব্যবহারকারী খুলতে পারবেন। */
(function () {
  if (window.__sjAP) return; window.__sjAP = 1;

  var FB = "https://www.gstatic.com/firebasejs/10.12.2/";
  var loaded = null;

  function load() {
    if (loaded) return loaded;
    loaded = window.sjhLoad ? window.sjhLoad() :
      Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")])
      .then(function (r) {
        var a = r[0].getApp(), au = r[1].getAuth(a);
        return au.authStateReady().then(function () {
          return { db: r[2].getFirestore(a), user: au.currentUser, f: r[2] };
        });
      });
    return loaded;
  }

  /* ---- আইকন (একই ধরনের লাইন আইকন) ---- */
  var IC = {
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2z"/><path d="M4 20V5"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17l-5.5 2.9 1-6.2-4.5-4.4 6.2-.9z"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    back: '<path d="M15 6l-6 6 6 6"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>'
  };
  function svg(p, s) {
    return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }

  /* ---- বিভাগ: প্রতিটির কী রাখবেন / কী রাখবেন না ---- */
  var SECS = [
    { k: "courses", t: "কোর্স", i: IC.book, bg: "#DCE4FF", fg: "#17215E", sub: "lessons", subName: "সব পাঠ (lesson)",
      d: "কোর্স তৈরি ও মোছা। ভুল করে যোগ করা কোর্স এখান থেকে মুছুন।",
      yes: "কোর্সের নাম, ক্লাস, পাঠ ও ভিডিও/PDF লিংক।",
      no: "শিক্ষার্থীর ফল, পেমেন্ট বা ব্যক্তিগত তথ্য এখানে নয়।" },
    { k: "subjects", t: "বিষয়", i: IC.layers, bg: "#FFE9A8", fg: "#7A5200",
      d: "বিষয় যোগ ও মোছা। বিষয়ের অধীনে কোর্স থাকলে আগে সেগুলো মুছুন।",
      yes: "বিষয়ের নাম ও ক্রম।",
      no: "বিষয়ের ভেতরে প্রশ্ন বা পরীক্ষা বসাবেন না, সেগুলো পরীক্ষা বিভাগে।" },
    { k: "exams", t: "পরীক্ষা", i: IC.file, bg: "#D6F5EA", fg: "#0F6B52", sub: "qs", subName: "সব প্রশ্ন",
      d: "MCQ ও CQ পরীক্ষা মোছা। পরীক্ষার প্রশ্নসহ মুছে যাবে।",
      yes: "পরীক্ষার নাম, সময়, নম্বর ও প্রশ্ন।",
      no: "শিক্ষার্থীর উত্তর ও ফলাফল এখান থেকে মোছা হয় না।" },
    { k: "pages", t: "ব্লগ ও পাতা", i: IC.pen, bg: "#FFDCE6", fg: "#8A1F45",
      d: "ব্লগ পোস্ট ও স্থায়ী পাতা।",
      yes: "পড়াশোনার পরামর্শ, নোটিশ ও লেখা।",
      no: "আইনি নীতিমালা (Privacy, Terms) এখানে রাখবেন না।" },
    { k: "posts", t: "ফিড পোস্ট", i: IC.chat, bg: "#E4E0FF", fg: "#3B2FA0",
      d: "শিক্ষার্থীদের ফিড পোস্ট। অনুপযুক্ত পোস্ট মুছুন।",
      yes: "শিক্ষামূলক আলোচনা ও প্রশ্ন।",
      no: "শিক্ষার্থীর ব্যক্তিগত তথ্য বা ফোন নম্বর এখানে নয়।" },
    { k: "reviews", t: "রিভিউ", i: IC.star, bg: "#FFF0C7", fg: "#7A5200",
      d: "কোর্স রিভিউ। স্প্যাম বা অনুপযুক্ত রিভিউ মুছুন।",
      yes: "শিক্ষার্থীর সৎ মতামত ও রেটিং।",
      no: "রিভিউ সম্পাদনা করে রেটিং বদলাবেন না।" },
    { k: "help", t: "সাহায্য ও লিংক", i: IC.chat, bg: "#E4F4FF", fg: "#0B4F8A",
      d: "ফেসবুক, WhatsApp, YouTube ও অন্য লিংক।",
      yes: "পেজের লিংক, WhatsApp নাম্বার, ফোন, ইমেইল, সোশ্যাল মিডিয়ার লিংক।",
      no: "পাসওয়ার্ড বা ব্যক্তিগত তথ্য এখানে নয়।" }
  ];
  var MAIN = "অ্যাডমিন প্যানেল";
  var state = { sec: null, items: [] };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function root() {
    var r = document.getElementById("sjap");
    if (!r) {
      r = document.createElement("div");
      r.id = "sjap"; r.className = "ap";
      document.body.appendChild(r);
      r.addEventListener("click", onClick);
    }
    return r;
  }
  function toast(t) {
    var m = document.createElement("div");
    m.className = "msg"; m.textContent = t;
    document.body.appendChild(m);
    setTimeout(function () { m.remove(); }, 2600);
  }
  function close() { location.hash = "#/"; }

  function header(title, back) {
    return '<div class="top"><button class="ib" data-act="back" aria-label="ফিরে যান">' + svg(IC.back, 22) + '</button>' +
      '<h1>' + esc(title) + '</h1>' +
      '<button class="ib" data-act="refresh" aria-label="নতুন করে লোড">' + svg(IC.refresh, 20) + '</button></div>';
  }

  /* ---- হোম: বিভাগের বড় বোতাম ---- */
  function home() {
    state.sec = null;
    root().innerHTML = header(MAIN) +
      '<div class="guide"><h3>এখানে কী করবেন</h3>' +
      '<p>একটি বিভাগ বেছে নিন। প্রতিটি আইটেমের পাশে <b>ট্র্যাশ</b> আইকন দিয়ে মুছতে পারবেন। মোছার আগে নিশ্চিত করতে একটি শব্দ লিখতে হবে।</p>' +
      '<p class="no">শিক্ষার্থীর ফল, পেমেন্ট ও ব্যক্তিগত তথ্য এখান থেকে মোছা হয় না।</p></div>' +
      '<div class="tiles">' + SECS.map(function (s) {
        return '<button class="tile" data-act="sec" data-k="' + s.k + '">' +
          '<span class="ico" style="background:' + s.bg + ';color:' + s.fg + '">' + svg(s.i, 26) + '</span>' +
          '<b>' + esc(s.t) + '</b><small>' + esc(s.d) + '</small></button>';
      }).join("") + '</div>';
  }

  /* ---- বিভাগের পাতা: কী রাখবেন, তালিকা, মোছা ---- */
  function section(k) {
    var s = SECS.filter(function (x) { return x.k === k; })[0];
    if (!s) return home();
    if (s.k === "help") return helpEditor();
    state.sec = s; state.items = [];
    root().innerHTML = header(s.t) +
      '<div class="guide"><h3>' + esc(s.t) + ' বিভাগে</h3>' +
      '<p class="ok">✔ ' + esc(s.yes) + '</p>' +
      '<p class="no">✖ ' + esc(s.no) + '</p>' +
      (s.sub ? '<p>মুছলে ভেতরের ' + esc(s.subName) + ' ও মুছে যাবে।</p>' : '') + '</div>' +
      '<input class="search" id="apq" placeholder="খুঁজুন (নাম বা আইডি)" aria-label="খুঁজুন">' +
      '<div id="aplist"><div class="empty">লোড হচ্ছে...</div></div>';
    document.getElementById("apq").addEventListener("input", function () { render(); });
    refresh();
  }

  function title(d, id) { return d.title || d.name || d.q || d.text || d.displayName || id; }

  function refresh() {
    var s = state.sec; if (!s) return;
    if (s.k === "help") return helpEditor();
    load().then(function (L) {
      return L.f.getDocs(L.f.collection(L.db, s.k)).then(function (snap) {
        state.items = snap.docs.map(function (d) { return { id: d.id, ref: d.ref, d: d.data() }; });
        render();
      });
    }).catch(function (e) {
      document.getElementById("aplist").innerHTML =
        '<div class="empty">লোড হয়নি। ' + esc(e.code || e.message) + '<br>ইন্টারনেট ও অ্যাডমিন অনুমতি দেখুন।</div>';
    });
  }

  function render() {
    var list = document.getElementById("aplist"); if (!list) return;
    var q = (document.getElementById("apq") || { value: "" }).value.trim().toLowerCase();
    var rows = state.items.filter(function (it) {
      return !q || (String(title(it.d, it.id)).toLowerCase().indexOf(q) > -1 || it.id.toLowerCase().indexOf(q) > -1);
    });
    if (!rows.length) { list.innerHTML = '<div class="empty">কোনো আইটেম নেই।</div>'; return; }
    list.innerHTML = rows.map(function (it) {
      return '<div class="item"><div class="m"><b>' + esc(title(it.d, it.id)) + '</b><small>আইডি: ' + esc(it.id) + '</small></div>' +
        '<button class="del" data-act="del" data-id="' + esc(it.id) + '" aria-label="এটি মুছুন">' + svg(IC.trash, 20) + '</button></div>';
    }).join("");
  }

  /* ---- মোছার নিশ্চিতকরণ: "মুছুন" লিখলে তবেই বোতাম চালু ---- */
  function askDelete(it) {
    var s = state.sec;
    var sc = document.createElement("div");
    sc.className = "scrim";
    sc.innerHTML = '<div class="box" role="dialog" aria-modal="true">' +
      '<h3>মুছে ফেলতে চান?</h3>' +
      '<p><b>' + esc(title(it.d, it.id)) + '</b></p>' +
      '<p>' + (s.sub ? 'এর ভেতরের ' + esc(s.subName) + ' সহ ' : '') + 'এটি স্থায়ীভাবে মুছে যাবে। ফেরত আনা যাবে না।</p>' +
      '<p>নিশ্চিত হতে নিচের ঘরে <b>মুছুন</b> লিখুন:</p>' +
      '<input id="apc" placeholder="মুছুন" autocomplete="off" aria-label="নিশ্চিত করার শব্দ">' +
      '<div class="row"><button class="btn gh" id="apno">বাতিল</button>' +
      '<button class="btn dn" id="apyes" disabled>মুছে ফেলুন</button></div></div>';
    document.body.appendChild(sc);
    var inp = sc.querySelector("#apc"), yes = sc.querySelector("#apyes");
    inp.addEventListener("input", function () { yes.disabled = inp.value.trim() !== "মুছুন"; });
    sc.querySelector("#apno").onclick = function () { sc.remove(); };
    sc.addEventListener("click", function (e) { if (e.target === sc) sc.remove(); });
    yes.onclick = function () {
      yes.disabled = true; yes.textContent = "মুছছে...";
      doDelete(it).then(function () {
        sc.remove(); toast("মুছে ফেলা হয়েছে");
        refresh();
      }).catch(function (e) {
        sc.remove(); toast("মোছা যায়নি: " + (e.code || e.message));
      });
    };
    setTimeout(function () { inp.focus(); }, 50);
  }

  function doDelete(it) {
    var s = state.sec;
    return load().then(function (L) {
      var f = L.f, db = L.db;
      var kids = s.sub ? f.getDocs(f.collection(db, s.k, it.id, s.sub)).then(function (sn) {
        return Promise.all(sn.docs.map(function (d) { return f.deleteDoc(d.ref); }));
      }) : Promise.resolve();
      return kids.then(function () { return f.deleteDoc(f.doc(db, s.k, it.id)); });
    });
  }

  /* ---- সাহায্য ও লিংক: যোগ, মোছা ---- */
  var HTYPES = [["facebook","Facebook"],["whatsapp","WhatsApp"],["messenger","Messenger"],["youtube","YouTube"],
    ["phone","ফোন নাম্বার"],["email","ইমেইল"],["telegram","Telegram"],["instagram","Instagram"],["tiktok","TikTok"],["web","ওয়েবসাইট"]];
  var HLIST = [];
  function helpEditor() {
    state.sec = SECS.filter(function (x) { return x.k === "help"; })[0];
    var r = root();
    r.innerHTML = header("সাহায্য ও লিংক") +
      '<div class="guide"><h3>এখানে কী করবেন</h3>' +
      '<p>এখানে যোগ করা লিংক বা নাম্বার সাইটের গোল ❓ সাহায্য বাটনে দেখাবে। যেকোনো লিংক যোগ বা মুছতে পারবেন।</p>' +
      '<p class="no">পাসওয়ার্ড বা ব্যক্তিগত তথ্য এখানে দেবেন না।</p></div>' +
      '<div id="aplist"><div class="empty">লোড হচ্ছে...</div></div>' +
      '<div class="guide"><h3>নতুন লিংক যোগ করুন</h3>' +
      '<select id="hty" class="search">' + HTYPES.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join("") + '</select>' +
      '<input id="hlb" class="search" placeholder="নাম, যেমন: আমাদের Facebook পেজ">' +
      '<input id="hvl" class="search" placeholder="লিংক বা নাম্বার">' +
      '<button class="hbtn" data-act="hadd">+ যোগ করুন</button></div>';
    load().then(function (L) {
      return L.f.getDoc(L.f.doc(L.db, "settings", "help"));
    }).then(function (snap) {
      HLIST = snap.exists() && snap.data().items ? snap.data().items : [];
      renderLinks();
    }).catch(function (e) {
      document.getElementById("aplist").innerHTML = '<div class="empty">লোড হয়নি: ' + esc(e.code || e.message) + '</div>';
    });
  }
  function renderLinks() {
    var list = document.getElementById("aplist"); if (!list) return;
    if (!HLIST.length) { list.innerHTML = '<div class="empty">এখনো কোনো লিংক নেই।</div>'; return; }
    list.innerHTML = HLIST.map(function (it) {
      var name = (HTYPES.filter(function (t) { return t[0] === it.type; })[0] || [0, "লিংক"])[1];
      return '<div class="item"><div class="m"><b>' + esc(it.label || name) + '</b><small>' + esc(name) + ' · ' + esc(it.value) + '</small></div>' +
        '<button class="del" data-act="hdel" data-id="' + esc(it.id) + '" aria-label="এটি মুছুন">' + svg(IC.trash, 20) + '</button></div>';
    }).join("");
  }
  function saveLinks(items) {
    return load().then(function (L) {
      return L.f.setDoc(L.f.doc(L.db, "settings", "help"), { items: items }, { merge: true });
    });
  }
  function addLink() {
    var type = document.getElementById("hty").value;
    var label = document.getElementById("hlb").value.trim();
    var value = document.getElementById("hvl").value.trim();
    if (!value) { toast("লিংক বা নাম্বার লিখুন"); return; }
    var item = { id: Date.now().toString(36), type: type, label: label, value: value };
    var next = HLIST.concat([item]);
    saveLinks(next).then(function () { toast("যোগ হয়েছে"); helpEditor(); })
      .catch(function (e) { toast("সেভ হয়নি: " + (e.code || e.message)); });
  }
  function removeLink(id) {
    if (!window.confirm("এই লিংকটি মুছবেন?")) return;
    var next = HLIST.filter(function (x) { return x.id !== id; });
    saveLinks(next).then(function () { toast("মুছে ফেলা হয়েছে"); helpEditor(); })
      .catch(function (e) { toast("মোছা যায়নি: " + (e.code || e.message)); });
  }

  function onClick(e) {
    var t = e.target.closest && e.target.closest("[data-act]");
    if (!t) return;
    var a = t.getAttribute("data-act");
    if (a === "sec") return section(t.getAttribute("data-k"));
    if (a === "del") {
      var it = state.items.filter(function (x) { return x.id === t.getAttribute("data-id"); })[0];
      if (it) askDelete(it);
      return;
    }
    if (a === "hadd") return addLink();
    if (a === "hdel") return removeLink(t.getAttribute("data-id"));
    if (a === "back") return state.sec ? home() : close();
    if (a === "refresh") return state.sec ? refresh() : home();
  }

  /* ---- খোলা ও অনুমতি যাচাই ---- */
  function open() {
    var r = root();
    r.innerHTML = '<div class="empty" style="padding-top:40vh">যাচাই হচ্ছে...</div>';
    load().then(function (L) {
      if (!L.user) { r.innerHTML = gate("আগে লগইন করুন।"); return; }
      return L.f.getDoc(L.f.doc(L.db, "users", L.user.uid)).then(function (snap) {
        var ok = snap.exists() && snap.data().role === "admin";
        if (!ok) { r.innerHTML = gate("এই পাতা শুধু অ্যাডমিনের জন্য।"); return; }
        home();
      });
    }).catch(function (e) {
      r.innerHTML = gate("যাচাই হয়নি: " + esc(e.code || e.message));
    });
  }
  function gate(msg) {
    return header(MAIN) + '<div class="guide"><p>' + msg + '</p></div>';
  }

  function route() {
    var h = (location.hash || "").split("?")[0];
    var r = document.getElementById("sjap");
    if (h !== "#/adminpanel") { if (r) r.remove(); return; }
    open();
  }

  var st = document.createElement("style");
  st.textContent =
    ".ap{position:fixed;inset:0;z-index:950;overflow:auto;background:#F4F6FC;font-family:'Hind Siliguri',Inter,sans-serif;color:#17215E;padding:16px 16px 40px}" +
    ".ap *{box-sizing:border-box}" +
    ".ap .top{display:flex;align-items:center;gap:12px;margin-bottom:14px}" +
    ".ap h1{font-size:20px;margin:0;flex:1}" +
    ".ap .ib{width:48px;height:48px;border-radius:16px;border:0;background:#fff;color:#17215E;display:grid;place-items:center;cursor:pointer;box-shadow:0 2px 8px rgba(20,32,90,.08)}" +
    ".ap .tiles{display:grid;grid-template-columns:1fr 1fr;gap:14px}" +
    ".ap .tile{background:#fff;border:0;border-radius:22px;padding:18px 14px;text-align:left;cursor:pointer;min-height:140px;display:flex;flex-direction:column;gap:10px;box-shadow:0 4px 14px rgba(20,32,90,.07);color:#17215E;font-family:inherit}" +
    ".ap .tile .ico{width:52px;height:52px;border-radius:18px;display:grid;place-items:center}" +
    ".ap .tile b{font-size:16px}" +
    ".ap .tile small{color:#6B739C;font-size:12px;line-height:1.5}" +
    ".ap .guide{background:#fff;border-radius:20px;padding:16px;margin:0 0 16px;box-shadow:0 4px 14px rgba(20,32,90,.07)}" +
    ".ap .guide h3{margin:0 0 8px;font-size:15px}" +
    ".ap .guide p{margin:6px 0;font-size:14px;line-height:1.7;color:#3A4370}" +
    ".ap .ok{color:#0F6B52}.ap .no{color:#A32D2D}" +
    ".ap .search{width:100%;min-height:48px;border-radius:16px;border:1px solid #D8DCEC;padding:0 16px;font-size:15px;margin-bottom:14px;background:#fff;color:#17215E;font-family:inherit}" +
    ".ap .item{background:#fff;border-radius:18px;padding:14px;display:flex;align-items:center;gap:12px;margin-bottom:10px}" +
    ".ap .item .m{flex:1;min-width:0}" +
    ".ap .item .m b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".ap .item .m small{color:#7A82A6;font-size:12px}" +
    ".ap .del{width:46px;height:46px;border-radius:16px;border:0;background:#FDECEC;color:#A32D2D;display:grid;place-items:center;cursor:pointer;flex:0 0 auto}" +
    ".ap .empty{text-align:center;color:#6B739C;padding:30px 10px;font-size:14px}" +
    ".scrim{position:fixed;inset:0;background:rgba(10,14,40,.5);z-index:980;display:flex;align-items:center;justify-content:center;padding:18px}" +
    ".scrim .box{background:#fff;color:#17215E;border-radius:24px;padding:22px 20px;max-width:420px;width:100%;font-family:'Hind Siliguri',Inter,sans-serif}" +
    ".scrim h3{margin:0 0 8px;font-size:18px}" +
    ".scrim p{font-size:14px;line-height:1.7;color:#3A4370;margin:6px 0}" +
    ".scrim input{width:100%;min-height:48px;border-radius:14px;border:1px solid #D8DCEC;padding:0 14px;font-size:15px;margin:10px 0;font-family:inherit}" +
    ".scrim .row{display:flex;gap:10px;margin-top:10px}" +
    ".scrim .btn{flex:1;min-height:50px;border-radius:16px;border:0;font-size:15px;font-weight:600;cursor:pointer;font-family:inherit}" +
    ".scrim .btn.gh{background:#EEF1FB;color:#17215E}" +
    ".scrim .btn.dn{background:#B3261E;color:#fff}" +
    ".scrim .btn:disabled{opacity:.45;cursor:not-allowed}" +
    ".ap .hbtn{width:100%;min-height:52px;border-radius:16px;border:0;background:#3F4FE0;color:#fff;font-size:15px;font-weight:600;cursor:pointer;margin-top:6px;font-family:inherit}" +
    ".ap select.search{appearance:auto}" +
    ".msg{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#17215E;color:#fff;padding:12px 18px;border-radius:16px;font-size:14px;z-index:990}";
  document.head.appendChild(st);

  window.addEventListener("hashchange", route);
  route();
})();
