/* Study Jatra — sj-access.js: অ্যাডমিনের অ্যাক্সেস ম্যানেজার (#/access)
   ব্যবহারকারীর ভূমিকা, সেকশন, বিষয় ও কাজের অনুমতি ঠিক করা যায়। শুধু অ্যাডমিন খুলতে পারবে। */
(function () {
  var FB = "https://www.gstatic.com/firebasejs/10.12.2/";
  var SECTIONS = [["c5","ক্লাস ৫"],["c6","ক্লাস ৬"],["c7","ক্লাস ৭"],["c8","ক্লাস ৮"],["c910","ক্লাস ৯-১০"],["hsc","ইন্টার / HSC"],["ielts","IELTS"]];
  var PERMS = [["content","কনটেন্ট যোগ ও সম্পাদনা"],["exam","পরীক্ষা তৈরি"],["grade","অ্যাসাইনমেন্ট গ্রেড"],["attendance","উপস্থিতি নেওয়া"],["students","শিক্ষার্থী দেখা"],["notice","নোটিশ দেওয়া"]];
  var L = null, USERS = [], SUBJ = [];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function waitApp(A) {
    return new Promise(function (res, rej) {
      var t0 = Date.now();
      (function tick() {
        try { res(A.getApp()); } catch (e) {
          if (Date.now() - t0 > 15000) return rej(new Error("Firebase চালু হয়নি। পেজ রিফ্রেশ করো।"));
          setTimeout(tick, 250);
        }
      })();
    });
  }
  function load() {
    if (L) return Promise.resolve(L);
    return Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")]).then(function (r) {
      return waitApp(r[0]).then(function (a) {
        var au = r[1].getAuth(a);
        return au.authStateReady().then(function () {
          L = { db: r[2].getFirestore(a), user: au.currentUser, f: r[2] };
          return L;
        });
      });
    });
  }
  function close() { var o = document.getElementById("sjacc"); if (o) o.remove(); }
  function css() {
    if (document.getElementById("sjacss")) return;
    var st = document.createElement("style"); st.id = "sjacss";
    st.textContent = "#sjacc{position:fixed;inset:0;z-index:1200;background:#F3F6FB;overflow:auto;padding:16px;box-sizing:border-box}" +
      "#sjacc .ac-h{display:flex;align-items:center;gap:10px;margin-bottom:12px}#sjacc .ac-h b{flex:1;font-size:1.15rem;color:#17215E}" +
      "#sjacc button{font:inherit}#sjacc .ibtn{min-width:44px;min-height:44px;border-radius:14px;border:0;background:#fff;box-shadow:0 4px 12px rgba(23,33,94,.1)}" +
      "#sjacc input[type=text]{width:100%;min-height:46px;border-radius:14px;border:2px solid #dfe5f1;padding:0 12px;box-sizing:border-box;font:inherit;margin-bottom:12px}" +
      "#sjacc .ac-u{display:block;width:100%;text-align:left;background:#fff;border:0;border-radius:20px;padding:14px;margin:0 0 10px;box-shadow:0 6px 16px rgba(23,33,94,.08)}" +
      "#sjacc .ac-u small{display:block;color:#6b7280;margin-top:4px}" +
      "#sjacc .ac-card{background:#fff;border-radius:22px;padding:16px;margin:0 0 14px;box-shadow:0 6px 16px rgba(23,33,94,.08)}" +
      "#sjacc .ac-card h3{margin:0 0 10px;font-size:1rem;color:#0F766E}" +
      "#sjacc .ac-card label{display:flex;align-items:center;gap:10px;min-height:44px;font-weight:600}" +
      "#sjacc .ac-card input[type=checkbox],#sjacc .ac-card input[type=radio]{width:20px;height:20px}" +
      "#sjacc .ac-save{width:100%;min-height:52px;border-radius:18px;border:0;background:linear-gradient(135deg,#0F766E,#17215E);color:#fff;font-weight:800;margin-top:6px}" +
      "#sjacc .ac-note{color:#6b7280;font-size:13px;margin:0 0 10px}";
    document.head.appendChild(st);
  }

  function open() {
    if (document.getElementById("sjacc")) return;
    css();
    load().then(function (l) {
      var f = l.f, uid = l.user && l.user.uid;
      if (!uid) { alert("আগে লগইন করো"); location.hash = "#/"; return; }
      return f.getDoc(f.doc(l.db, "users", uid)).then(function (s) {
        var me = s.data() || {};
        if (me.role !== "admin") { alert("এটা শুধু অ্যাডমিনের জন্য।"); location.hash = "#/"; return; }
        var o = document.createElement("div"); o.id = "sjacc";
        o.innerHTML = '<div class="ac-h"><b>🔑 অ্যাক্সেস ম্যানেজার</b><button class="ibtn" id="acx" aria-label="বন্ধ">✖</button></div>' +
          '<input type="text" id="acq" placeholder="নাম, ইমেইল, SJ আইডি বা মোবাইল খোঁজো"><div id="acl">লোড হচ্ছে…</div>';
        document.body.appendChild(o);
        document.getElementById("acx").onclick = function () { close(); location.hash = "#/"; };
        document.getElementById("acq").oninput = draw;
        loadAll();
      });
    }).catch(function (e) { alert("খোলা যায়নি: " + ((e && (e.code || e.message)) || "অজানা সমস্যা")); });
  }

  function loadAll() {
    var f = L.f, db = L.db;
    f.getDocs(f.collection(db, "users")).then(function (sn) {
      USERS = sn.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); });
      draw();
    }).catch(function (e) { document.getElementById("acl").textContent = "ব্যবহারকারী লোড হয়নি: " + (e.code || e.message); });
    f.getDocs(f.collection(db, "subjects")).then(function (sn) {
      SUBJ = sn.docs.map(function (d) { return { id: d.id, t: (d.data().title || d.data().name || d.id) }; });
    }).catch(function () { SUBJ = []; });
  }

  function roleLabel(u) { return u.role === "admin" ? "অ্যাডমিন" : u.role === "teacher" ? "শিক্ষক" : "শিক্ষার্থী"; }
  function secText(u) {
    var a = u.access || {};
    var names = (a.sections || []).map(function (id) { var s = SECTIONS.filter(function (x) { return x[0] === id; })[0]; return s ? s[1] : id; });
    return names.length ? names.join(", ") : "কোনো সেকশন নেই";
  }

  function draw() {
    var box = document.getElementById("acl"); if (!box) return;
    var q = (document.getElementById("acq").value || "").trim().toLowerCase();
    var list = USERS.filter(function (u) {
      var hay = [u.name, u.email, u.phone, u.sjNo].join(" ").toLowerCase();
      return !q || hay.indexOf(q) >= 0;
    }).slice(0, 200);
    box.innerHTML = list.map(function (u) {
      return '<button class="ac-u" data-id="' + esc(u.id) + '"><b>' + esc(u.name || u.email || u.id) + '</b><small>' + esc(roleLabel(u)) + ' · ' + esc(secText(u)) + '</small></button>';
    }).join("") || '<p>কেউ পাওয়া যায়নি</p>';
    box.querySelectorAll("[data-id]").forEach(function (b) { b.onclick = function () { editor(b.getAttribute("data-id")); }; });
  }

  function editor(uid) {
    var u = USERS.filter(function (x) { return x.id === uid; })[0]; if (!u) return;
    var a = u.access || {}, secs = a.sections || [], subs = a.subjects || [], perms = a.perms || [];
    var box = document.getElementById("acl");
    box.innerHTML =
      '<button class="ibtn" id="acb" style="margin-bottom:12px;padding:0 14px">← ফিরে যাও</button>' +
      '<h2 style="margin:0 0 6px;font-size:1.1rem">' + esc(u.name || u.email || u.id) + '</h2>' +
      '<p class="ac-note">ইমেইল: ' + esc(u.email || "") + '</p>' +
      '<div class="ac-card"><h3>ভূমিকা</h3>' +
        '<label><input type="radio" name="acr" value="student"' + (u.role !== "teacher" ? " checked" : "") + '> শিক্ষার্থী</label>' +
        '<label><input type="radio" name="acr" value="teacher"' + (u.role === "teacher" ? " checked" : "") + '> শিক্ষক</label></div>' +
      '<div class="ac-card"><h3>কোন সেকশন দেখবে / পড়াবে</h3>' +
        SECTIONS.map(function (s) { return '<label><input type="checkbox" data-sec="' + s[0] + '"' + (secs.indexOf(s[0]) >= 0 ? " checked" : "") + '> ' + esc(s[1]) + '</label>'; }).join("") + '</div>' +
      '<div class="ac-card"><h3>কোন বিষয় (ঐচ্ছিক)</h3>' +
        (SUBJ.length ? SUBJ.map(function (s) { return '<label><input type="checkbox" data-sub="' + esc(s.id) + '"' + (subs.indexOf(s.id) >= 0 ? " checked" : "") + '> ' + esc(s.t) + '</label>'; }).join("") : '<p class="ac-note">এখনো কোনো বিষয় যোগ করা হয়নি</p>') + '</div>' +
      '<div class="ac-card"><h3>কী কী করতে পারবে</h3>' +
        PERMS.map(function (p) { return '<label><input type="checkbox" data-perm="' + p[0] + '"' + (perms.indexOf(p[0]) >= 0 ? " checked" : "") + '> ' + esc(p[1]) + '</label>'; }).join("") + '</div>' +
      '<p class="ac-note">অ্যাডমিন অধিকার এখান থেকে দেওয়া যাবে না। শিক্ষক বা শিক্ষার্থী ছাড়া অন্য ভূমিকা বদলানো যাবে না।</p>' +
      '<button class="ac-save" id="acs">💾 সেভ করো</button>';
    document.getElementById("acb").onclick = draw;
    document.getElementById("acs").onclick = function () {
      var role = (document.querySelector('input[name="acr"]:checked') || {}).value || "student";
      var sections = Array.prototype.map.call(document.querySelectorAll("[data-sec]:checked"), function (e) { return e.getAttribute("data-sec"); });
      var subjects = Array.prototype.map.call(document.querySelectorAll("[data-sub]:checked"), function (e) { return e.getAttribute("data-sub"); });
      var permsNow = Array.prototype.map.call(document.querySelectorAll("[data-perm]:checked"), function (e) { return e.getAttribute("data-perm"); });
      var f = L.f;
      f.updateDoc(f.doc(L.db, "users", uid), { role: role, access: { sections: sections, subjects: subjects, perms: permsNow } })
        .then(function () { alert("সেভ হয়েছে"); loadAll(); })
        .catch(function (e) { alert("সেভ হয়নি: " + (e.code || e.message)); });
    };
  }

  function sync() { if (/^#\/access/.test(location.hash)) open(); else close(); }
  window.addEventListener("hashchange", sync);
  if (/^#\/access/.test(location.hash)) sync();
})();
