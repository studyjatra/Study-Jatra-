/* Study Jatra — sj-notify.js
   1) নোটিফিকেশন চালু (ছাত্রের অনুমতি) ও ডিভাইস টোকেন সংরক্ষণ
   2) অ্যাপের ভেতরে অ্যালার্ম (#/alarm): একাধিক, নির্দিষ্ট দিন, বন্ধ/চালু, স্নুজ
   3) অ্যাডমিন নোটিশ (#/broadcast, শুধু অ্যাডমিন): লেখা সেভ হয়, সব ছাত্রের ফোনে নোটিফিকেশন যায়
   নোট: VAPID_KEY ও firebase-messaging-sw.js-এর config বসানো লাগবে। */
(function () {
  if (window.__sjNotify) return; window.__sjNotify = 1;

  var VAPID_KEY = "PASTE_VAPID_PUBLIC_KEY"; // Firebase Console > Project settings > Cloud Messaging > Web Push certificates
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

  var E = null, USER = null, ALARMS = [], TIMER = null, SNOOZE = {};

  function env() {
    if (E) return Promise.resolve(E);
    return Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js"), import(FB + "firebase-messaging.js")])
      .then(function (r) {
        return waitApp(r[0]).then(function (app) {
        E = { A: r[1], S: r[2], M: r[3], auth: r[1].getAuth(app), db: r[2].getFirestore(app), app: app };
        return E;
        });
      });
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var CSS =
    "#sjn-css{}" +
    ".sjn{position:fixed;inset:0;z-index:960;background:rgba(10,20,25,.5);display:flex;align-items:center;justify-content:center;padding:18px;font-family:'Hind Siliguri',Inter,sans-serif}" +
    ".sjn .b{width:100%;max-width:380px;background:#fff;color:#0B3B36;border-radius:28px;padding:24px 22px;box-shadow:0 20px 50px rgba(0,0,0,.25);text-align:center}" +
    ".sjn .ic{width:68px;height:68px;margin:0 auto 14px;border-radius:24px;background:linear-gradient(145deg,#2EC4A0,#0E7C6B);color:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;box-shadow:0 12px 24px rgba(14,124,107,.3)}" +
    ".sjn h3{margin:0 0 6px;font-size:19px}" +
    ".sjn p{margin:6px 0;font-size:14px;line-height:1.6;color:#2C6B62}" +
    ".sjn .row{display:flex;gap:10px;margin-top:16px}" +
    ".sjn button{flex:1;height:50px;border-radius:18px;border:0;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer}" +
    ".sjn .p{background:linear-gradient(135deg,#1FB895,#0E7C6B);color:#fff}" +
    ".sjn .g{background:#EEF6F3;color:#0B3B36}" +
    ".sjn .t{position:fixed;top:14px;left:50%;transform:translateX(-50%);width:calc(100% - 28px);max-width:420px;z-index:961;background:#0E1A24;color:#fff;border-radius:20px;padding:14px 16px;box-shadow:0 12px 30px rgba(0,0,0,.3);font-family:'Hind Siliguri',Inter,sans-serif;font-size:14px;cursor:pointer}" +
    ".sjn .t b{display:block;margin-bottom:3px}" +
    "#sjalw{max-width:720px;margin:0 auto;padding:16px 16px 120px;font-family:'Hind Siliguri',Inter,sans-serif;color:#0B3B36}" +
    "#sjalw h2{margin:6px 0 4px;font-size:21px}" +
    "#sjalw .card{background:#fff;border-radius:22px;padding:16px;margin:12px 0;box-shadow:0 8px 22px rgba(14,124,107,.1)}" +
    "#sjalw .al{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid #EEF3F1}" +
    "#sjalw .al:last-child{border-bottom:0}" +
    "#sjalw .tm{font-size:26px;font-weight:700;min-width:96px}" +
    "#sjalw .lb{flex:1;font-size:13.5px;color:#2C6B62}" +
    "#sjalw .lb b{display:block;color:#0B3B36;font-size:14px}" +
    "#sjalw .dl{font-size:12px;color:#6E8F8A}" +
    "#sjalw input,#sjalw select,#sjalw textarea{width:100%;border-radius:16px;border:1px solid rgba(14,124,107,.2);padding:12px 14px;font-size:15px;font-family:inherit;background:#fff;margin:4px 0 12px;color:#0B3B36}" +
    "#sjalw .days{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}" +
    "#sjalw .dy{width:44px;height:40px;border-radius:14px;border:1px solid rgba(14,124,107,.2);background:#fff;font-family:inherit;font-size:13px;cursor:pointer;color:#0B3B36}" +
    "#sjalw .dy.on{background:linear-gradient(135deg,#1FB895,#0E7C6B);color:#fff;border-color:transparent}" +
    "#sjalw .btn{width:100%;height:52px;border-radius:18px;border:0;font-family:inherit;font-size:15px;font-weight:700;background:linear-gradient(135deg,#1FB895,#0E7C6B);color:#fff;cursor:pointer;margin-top:4px}" +
    "#sjalw .btn.g{background:#EEF6F3;color:#0B3B36}" +
    "#sjalw .sw{width:50px;height:30px;border-radius:20px;border:0;background:#CFE3DE;position:relative;cursor:pointer;flex:0 0 auto}" +
    "#sjalw .sw.on{background:#1FB895}" +
    "#sjalw .sw::after{content:'';position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:left .2s}" +
    "#sjalw .sw.on::after{left:23px}" +
    "#sjalw .del{background:none;border:0;color:#B3261E;font-family:inherit;font-size:13px;cursor:pointer;padding:6px}" +
    "#sjalw .m{font-size:13px;color:#6E8F8A;margin-top:8px}";

  function ensureCss() {
    if (!document.getElementById("sjn-style")) {
      var s = document.createElement("style"); s.id = "sjn-style"; s.textContent = CSS; document.head.appendChild(s);
    }
  }
  function toast(title, body, link) {
    ensureCss();
    var t = document.createElement("div"); t.className = "t";
    t.innerHTML = "<b>" + esc(title) + "</b>" + esc(body);
    t.onclick = function () { t.remove(); if (link) location.href = link; };
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 6000);
  }

  /* ---------- 1) নোটিফিকেশন চালু ও টোকেন সংরক্ষণ ---------- */
  function enablePush() {
    if (!("Notification" in window) || !("serviceWorker" in navigator)) { toast("সমস্যা", "এই ব্রাউজারে নোটিফিকেশন সমর্থিত নয়।"); return Promise.resolve(); }
    return Notification.requestPermission().then(function (p) {
      if (p !== "granted") { toast("অনুমতি দেওয়া হয়নি", "ব্রাউজার সেটিংস থেকে অনুমতি দিন।"); return; }
      return navigator.serviceWorker.register("./firebase-messaging-sw.js").then(function (reg) {
        return env().then(function (e) {
          return e.M.getMessaging(e.app) && e.M.getToken(e.M.getMessaging(e.app), { vapidKey: VAPID_KEY, serviceWorkerRegistration: reg });
        }).then(function (token) {
          if (!token || !USER) return;
          return env().then(function (e) {
            return e.S.setDoc(e.S.doc(e.db, "fcm_tokens", token), { uid: USER.uid, updatedAt: e.S.serverTimestamp(), ua: navigator.userAgent.slice(0, 120) });
          });
        }).then(function () {
          toast("চালু হয়েছে", "এখন থেকে নোটিশ ও অ্যালার্ম পাবে।");
          listenForeground();
        });
      });
    }).catch(function (e) { toast("সমস্যা", (e && e.message) || "নোটিফিকেশন চালু হয়নি।"); });
  }

  function listenForeground() {
    env().then(function (e) {
      var m = e.M.getMessaging(e.app);
      e.M.onMessage(m, function (p) {
        var n = p.notification || {};
        toast(n.title || "নতুন বার্তা", n.body || "", (p.fcmOptions && p.fcmOptions.link) || null);
      });
    });
  }

  /* ---------- 2) অ্যালার্ম ---------- */
  var DAYS = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহ", "শুক্র", "শনি"];
  function loadAlarms() {
    return env().then(function (e) {
      return e.S.getDoc(e.S.doc(e.db, "users", USER.uid)).then(function (snap) {
        ALARMS = (snap.exists() && snap.data().alarms) || [];
      });
    });
  }
  function saveAlarms() {
    return env().then(function (e) {
      return e.S.setDoc(e.S.doc(e.db, "users", USER.uid), { alarms: ALARMS }, { merge: true });
    });
  }
  function nowHM() { var d = new Date(); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); }
  function ring(a) {
    ensureCss();
    var o = document.createElement("div"); o.className = "sjn";
    o.innerHTML = '<div class="b"><div class="ic">⏰</div><h3>' + esc(a.label || "অ্যালার্ম") + '</h3><p>' + esc(a.time) + ' — পড়ার সময় হয়েছে।</p>' +
      '<div class="row"><button class="g" id="sn">৫ মিনিট পরে</button><button class="p" id="ok">বন্ধ করো</button></div></div>';
    document.body.appendChild(o);
    var beep = null;
    try {
      var ac = new (window.AudioContext || window.webkitAudioContext)();
      beep = setInterval(function () {
        var osc = ac.createOscillator(), g = ac.createGain();
        osc.frequency.value = 880; g.gain.value = .2; osc.connect(g); g.connect(ac.destination);
        osc.start(); osc.stop(ac.currentTime + .4);
      }, 800);
    } catch (x) {}
    if (navigator.vibrate) navigator.vibrate([400, 200, 400]);
    function stop() { if (beep) clearInterval(beep); o.remove(); }
    document.getElementById("ok").onclick = stop;
    document.getElementById("sn").onclick = function () {
      stop();
      var d = new Date(Date.now() + 5 * 60000);
      SNOOZE[a.id] = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
    };
  }
  function tick() {
    if (!USER || !ALARMS.length) return;
    var hm = nowHM(), today = new Date().getDay(), fired = JSON.parse(localStorage.getItem("sjAlarmFired") || "{}");
    var key = new Date().toDateString();
    ALARMS.forEach(function (a) {
      if (!a.on) return;
      var t = SNOOZE[a.id] || a.time;
      if (hm !== t) return;
      if (!SNOOZE[a.id] && a.days && a.days.length && a.days.indexOf(today) < 0) return;
      var k = a.id + "|" + key + "|" + hm;
      if (fired[k]) return;
      fired[k] = 1; localStorage.setItem("sjAlarmFired", JSON.stringify(fired));
      delete SNOOZE[a.id];
      ring(a);
    });
  }

  function alarmPage() {
    ensureCss();
    var main = document.getElementById("app") || document.body;
    var old = document.getElementById("sjalw"); if (old) old.remove();
    var w = document.createElement("div"); w.id = "sjalw";
    w.innerHTML =
      '<h2>⏰ আমার অ্যালার্ম</h2><p class="m">পড়ার সময় ধরে রাখো। অ্যালার্ম সাইট খোলা থাকলে বাজবে।</p>' +
      '<div class="card"><button class="btn g" id="sjnOn">নোটিফিকেশন চালু করো</button><p class="m">নোটিশ ও অ্যালার্ম পাওয়ার জন্য একবার চালু করো।</p></div>' +
      '<div class="card" id="alist">' + (ALARMS.length ? ALARMS.map(function (a, i) {
        return '<div class="al"><div class="tm">' + esc(a.time) + '</div><div class="lb"><b>' + esc(a.label || "পড়া") + '</b><span class="dl">' +
          (a.days && a.days.length ? a.days.map(function (d) { return DAYS[d]; }).join(", ") : "প্রতিদিন") + '</span></div>' +
          '<button class="sw ' + (a.on ? 'on' : '') + '" data-tog="' + i + '" aria-label="চালু/বন্ধ"></button>' +
          '<button class="del" data-del="' + i + '">মুছো</button></div>';
      }).join("") : '<p class="m">এখনও কোনো অ্যালার্ম নেই।</p>') + '</div>' +
      '<div class="card"><h3 style="margin:0 0 10px;font-size:16px">নতুন অ্যালার্ম</h3>' +
        '<label class="dl">সময়</label><input type="time" id="nt" value="18:00">' +
        '<label class="dl">কী পড়বে (বিষয়/লেবেল)</label><input id="nl" maxlength="40" placeholder="যেমন: গণিত">' +
        '<label class="dl">কোন দিন</label><div class="days" id="nd">' + DAYS.map(function (d, i) { return '<button class="dy on" data-d="' + i + '">' + d + '</button>'; }).join("") + '</div>' +
        '<button class="btn" id="nsave">অ্যালার্ম যোগ করো</button></div>';
    main.appendChild(w);
    document.getElementById("sjnOn").onclick = enablePush;
    w.querySelectorAll(".dy").forEach(function (b) { b.onclick = function () { b.classList.toggle("on"); }; });
    w.querySelectorAll("[data-tog]").forEach(function (b) { b.onclick = function () { var i = +b.getAttribute("data-tog"); ALARMS[i].on = !ALARMS[i].on; saveAlarms().then(alarmPage); }; });
    w.querySelectorAll("[data-del]").forEach(function (b) { b.onclick = function () { ALARMS.splice(+b.getAttribute("data-del"), 1); saveAlarms().then(alarmPage); }; });
    document.getElementById("nsave").onclick = function () {
      var time = document.getElementById("nt").value;
      if (!time) return toast("সময় লিখো", "অ্যালার্মের সময় বেছে নাও।");
      var days = []; w.querySelectorAll("#nd .on").forEach(function (b) { days.push(+b.getAttribute("data-d")); });
      if (days.length === 7) days = [];
      ALARMS.push({ id: Date.now().toString(36), time: time, label: document.getElementById("nl").value.trim(), days: days, on: true });
      saveAlarms().then(function () { toast("যোগ হয়েছে", time + " এ অ্যালার্ম"); alarmPage(); });
    };
  }

  /* ---------- 3) অ্যাডমিন নোটিশ ---------- */
  function broadcastPage() {
    ensureCss();
    var main = document.getElementById("app") || document.body;
    var w = document.createElement("div"); w.id = "sjalw";
    w.innerHTML = '<h2>📢 নোটিশ পাঠাও</h2><p class="m">লিখে পাঠালে সব ছাত্রের ফোনে নোটিফিকেশন যাবে, সাইট খোলা না থাকলেও।</p>' +
      '<div class="card"><label class="dl">শিরোনাম</label><input id="bt" maxlength="80" placeholder="যেমন: নতুন ব্যাচ শুরু">' +
      '<label class="dl">বিবরণ</label><textarea id="bb" rows="4" maxlength="300" placeholder="নোটিশের বিষয়"></textarea>' +
      '<button class="btn" id="bs">নোটিশ পাঠাও</button><p class="m" id="bm"></p></div>';
    main.appendChild(w);
    document.getElementById("bs").onclick = function () {
      var t = document.getElementById("bt").value.trim(), b = document.getElementById("bb").value.trim();
      if (!t || !b) { document.getElementById("bm").textContent = "শিরোনাম ও বিবরণ দুটোই লিখো।"; return; }
      env().then(function (e) {
        return e.S.addDoc(e.S.collection(e.db, "announcements"), { title: t, body: b, createdAt: e.S.serverTimestamp(), by: USER.uid });
      }).then(function () {
        document.getElementById("bm").textContent = "সেভ হয়েছে। নোটিফিকেশন পাঠানো হচ্ছে।";
        document.getElementById("bt").value = ""; document.getElementById("bb").value = "";
      }).catch(function (e) { document.getElementById("bm").textContent = "সেভ হয়নি: " + (e.code || e.message); });
    };
  }

  function isAdmin() {
    return env().then(function (e) {
      return e.S.getDoc(e.S.doc(e.db, "users", USER.uid)).then(function (s) { return s.exists() && s.data().role === "admin"; });
    });
  }

  function noticeCheck() {
    env().then(function (e) {
      var q = e.S.query(e.S.collection(e.db, "announcements"), e.S.orderBy("createdAt", "desc"), e.S.limit(1));
      return e.S.getDocs(q);
    }).then(function (snap) {
      if (snap.empty) return;
      var d = snap.docs[0];
      var seen = localStorage.getItem("sjSeenNotice");
      if (seen === d.id) return;
      localStorage.setItem("sjSeenNotice", d.id);
      if (seen === null) return; // প্রথমবার পুরোনো নোটিশ দেখাব না
      var x = d.data();
      toast(x.title, x.body);
    }).catch(function () {});
  }

  function route() {
    var h = (location.hash || "").split("?")[0];
    var w = document.getElementById("sjalw"); if (w) w.remove();
    if (!USER) return;
    if (h === "#/alarm") { loadAlarms().then(alarmPage); }
    if (h === "#/broadcast") { isAdmin().then(function (ok) { if (ok) broadcastPage(); else toast("অনুমতি নেই", "এই পাতা শুধু অ্যাডমিনের।"); }); }
  }

  env().then(function (e) {
    e.A.onAuthStateChanged(e.auth, function (u) {
      USER = u;
      if (!u) return;
      if (!TIMER) TIMER = setInterval(tick, 15000);
      loadAlarms().then(function () { route(); });
      noticeCheck();
      if (Notification && Notification.permission === "granted") listenForeground();
    });
  });
  window.addEventListener("hashchange", route);
})();
