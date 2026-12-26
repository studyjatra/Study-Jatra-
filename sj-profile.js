/* Study Jatra — sj-profile.js
   লগইনের পর প্রোফাইল তথ্য: নাম, মোবাইল নাম্বার, ক্লাস। তথ্য না দিলে অ্যাপ ব্যবহার করা যাবে না।
   পুরোনো শিক্ষার্থীদের (নাম/নাম্বার/অনবোর্ডিং আগে থেকে থাকলে) কোনো ডেটা বদলায় না। */
(function () {
  if (window.__sjProf) return; window.__sjProf = 1;
  var FB = "https://www.gstatic.com/firebasejs/10.12.2/";
  var E = null;
  function env() {
    if (E) return Promise.resolve(E);
    return Promise.all([import(FB + "firebase-app.js"), import(FB + "firebase-auth.js"), import(FB + "firebase-firestore.js")])
      .then(function (r) {
        var app = r[0].getApp();
        E = { A: r[1], S: r[2], auth: r[1].getAuth(app), db: r[2].getFirestore(app) };
        return E;
      });
  }
  var CLASSES = ["ক্লাস ৫", "ক্লাস ৬", "ক্লাস ৭", "ক্লাস ৮", "ক্লাস ৯-১০ (SSC)", "ক্লাস ১১-১২ (HSC)", "ভর্তি প্রস্তুতি", "IELTS", "দক্ষতা উন্নয়ন", "অন্যান্য"];

  var CSS =
    "#sjp{position:fixed;inset:0;z-index:945;overflow:auto;background:linear-gradient(180deg,#E9FBF6 0%,#C8F1E4 60%,#A7E6D4 100%);display:flex;align-items:center;justify-content:center;padding:24px 18px;font-family:'Hind Siliguri',Inter,sans-serif;color:#0B3B36}" +
    "#sjp *{box-sizing:border-box;outline:none!important;box-shadow:none;-webkit-tap-highlight-color:transparent}" +
    "#sjp .c{width:100%;max-width:420px;background:rgba(255,255,255,.6);border:1px solid rgba(255,255,255,.9);border-radius:28px;padding:26px 22px;box-shadow:0 16px 36px rgba(14,124,107,.18);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px)}" +
    "#sjp h2{margin:0;text-align:center;font-size:22px;font-weight:700}" +
    "#sjp .p{margin:6px 0 18px;text-align:center;font-size:13px;color:#2C6B62}" +
    "#sjp label{display:block;font-size:13px;font-weight:600;margin:0 2px 4px}" +
    "#sjp input,#sjp select{width:100%;height:52px;border-radius:16px;border:1px solid rgba(14,124,107,.18);background:#fff;padding:0 16px;font-size:15px;font-family:inherit;color:#0B3B36;margin:0 0 12px;-webkit-appearance:none;appearance:none}" +
    "#sjp input:disabled{background:#EEF6F3;color:#4A7A74}" +
    "#sjp button{width:100%;height:54px;border-radius:20px;border:0;background:linear-gradient(135deg,#1FB895,#0E7C6B);color:#fff;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer;margin-top:6px;box-shadow:0 14px 26px rgba(14,124,107,.32)}" +
    "#sjp button:disabled{opacity:.55}" +
    "#sjp .m{min-height:20px;text-align:center;font-size:13px;color:#B3261E;margin:8px 0 0}";

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function show(user, data) {
    if (!document.getElementById("sjpcss")) {
      var st = document.createElement("style"); st.id = "sjpcss"; st.textContent = CSS; document.head.appendChild(st);
    }
    var o = document.createElement("div");
    o.id = "sjp";
    o.innerHTML =
      '<div class="c">' +
        '<h2>প্রোফাইল সম্পূর্ণ করো</h2>' +
        '<p class="p">শুরু করার আগে কয়েকটি তথ্য দাও</p>' +
        '<label for="pN">তোমার নাম</label>' +
        '<input id="pN" maxlength="60" autocomplete="name" value="' + esc(data.name || "") + '">' +
        '<label for="pE">ইমেইল</label>' +
        '<input id="pE" disabled value="' + esc(user.email || "") + '">' +
        '<label for="pP">মোবাইল নাম্বার</label>' +
        '<input id="pP" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX" autocomplete="tel" value="' + esc(data.phone || "") + '">' +
        '<label for="pC">ক্লাস / লক্ষ্য</label>' +
        '<select id="pC"><option value="">বেছে নাও</option>' +
          CLASSES.map(function (c) { return '<option' + (data.classLevel === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join("") +
        '</select>' +
        '<button id="pS">সেভ করে শুরু করো</button>' +
        '<div class="m" id="pM"></div>' +
      '</div>';
    document.body.appendChild(o);
    document.getElementById("pS").onclick = function () { save(user); };
  }

  function save(user) {
    var name = document.getElementById("pN").value.trim();
    var phone = document.getElementById("pP").value.trim();
    var cls = document.getElementById("pC").value;
    var m = document.getElementById("pM");
    if (name.length < 2) { m.textContent = "নাম লিখুন।"; return; }
    if (!/^01[3-9]\d{8}$/.test(phone)) { m.textContent = "সঠিক মোবাইল নাম্বার লিখুন (01XXXXXXXXX)।"; return; }
    if (!cls) { m.textContent = "ক্লাস বা লক্ষ্য বেছে নিন।"; return; }
    var b = document.getElementById("pS"); b.disabled = true; b.textContent = "সেভ হচ্ছে...";
    env().then(function (e) {
      return e.S.setDoc(e.S.doc(e.db, "users", user.uid), {
        name: name, phone: phone, classLevel: cls, email: user.email || "",
        profileComplete: true, profileUpdatedAt: e.S.serverTimestamp()
      }, { merge: true });
    }).then(function () {
      var o = document.getElementById("sjp"); if (o) o.remove();
    }).catch(function (err) {
      m.textContent = "সেভ হয়নি: " + (err.code || err.message);
      b.disabled = false; b.textContent = "সেভ করে শুরু করো";
    });
  }

  function check(user) {
    env().then(function (e) {
      return e.S.getDoc(e.S.doc(e.db, "users", user.uid)).then(function (snap) {
        var d = snap.exists() ? snap.data() : {};
        var complete = d.profileComplete === true || d.onboarded === true || (d.name && d.phone);
        if (!complete) show(user, d);
      });
    }).catch(function () { /* নেটওয়ার্ক সমস্যায় অপেক্ষা */ });
  }

  env().then(function (e) {
    e.A.onAuthStateChanged(e.auth, function (u) {
      var o = document.getElementById("sjp");
      if (!u) { if (o) o.remove(); return; }
      check(u);
    });
  });
})();
