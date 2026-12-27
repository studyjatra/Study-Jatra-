/* Study Jatra — sj-profile.js
   লগইনের পর প্রোফাইল ধাপে ধাপে। বাধ্যতামূলক তথ্য না দিলে অ্যাপ খুলবে না।
   #/profile দিয়ে যেকোনো সময় সম্পাদনা করা যাবে। আগের ডেটা মুছবে না, শুধু যোগ/আপডেট হয়। */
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

  var CLASSES = ["ক্লাস ৫", "ক্লাস ৬", "ক্লাস ৭", "ক্লাস ৮", "ক্লাস ৯", "ক্লাস ১০ (SSC)", "ক্লাস ১১ (HSC)", "ক্লাস ১২ (HSC)", "ভর্তি প্রস্তুতি", "IELTS", "দক্ষতা উন্নয়ন", "অন্যান্য"];
  var YEARS = []; for (var y = 2032; y >= 2010; y--) YEARS.push(String(y));

  var ICON = {
    user: '<path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    school: '<path d="M2 9l10-5 10 5-10 5-10-5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5"/>',
    link: '<path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    cake: '<path d="M4 21h16v-8H4z"/><path d="M4 13c2 2 4 2 6 0 2 2 4 2 6 0 2 2 4 2 4 0"/><path d="M12 5v3"/><path d="M12 2v0"/>',
    camera: '<path d="M4 7h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="4"/>'
  };
  function svg(k) {
    return '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[k] + '</svg>';
  }

  var STEPS = [
    { t: "তোমার পরিচয়", ic: "user", note: "এই তথ্য দিয়ে তোমাকে চেনা হবে।", f: [
      { k: "name", l: "পুরো নাম", type: "text", req: true, max: 60 },
      { k: "phone", l: "মোবাইল নাম্বার", type: "tel", req: true, hint: "01XXXXXXXXX" }
    ]},
    { t: "পড়াশোনার তথ্য", ic: "school", note: "তোমার শ্রেণি ও প্রতিষ্ঠান অনুযায়ী কোর্স দেখানো হবে।", f: [
      { k: "classLevel", l: "কোন ক্লাসে পড়ো / লক্ষ্য", type: "select", opts: CLASSES, req: true },
      { k: "institution", l: "কলেজ বা স্কুলের নাম", type: "text", req: true, max: 120 },
      { k: "passYear", l: "পাসের বা ভর্তির সাল", type: "select", opts: YEARS, req: true },
      { k: "batch", l: "ব্যাচ (যেমন: ১ম ব্যাচ)", type: "text", req: true, max: 40 },
      { k: "prevCourse", l: "আগে কি কোনো কোর্স করেছো?", type: "radio", opts: [["yes", "হ্যাঁ"], ["no", "না"]], req: true },
      { k: "prevCourseName", l: "কোন কোর্স? (ঐচ্ছিক)", type: "text", req: false, max: 120, showIf: "yes" }
    ]},
    { t: "যোগাযোগ", ic: "link", note: "Facebook লিংক দিলে শিক্ষকরা তোমাকে সহজে চিনতে পারবেন।", f: [
      { k: "facebook", l: "Facebook প্রোফাইলের লিংক", type: "url", req: true, hint: "https://facebook.com/..." },
      { k: "instagram", l: "Instagram লিংক (ঐচ্ছিক)", type: "url", req: false }
    ]},
    { t: "ব্যক্তিগত তথ্য", ic: "cake", note: "এগুলো ঐচ্ছিক। না দিলেও চলবে, পরে যোগ করতে পারবে।", f: [
      { k: "birthDate", l: "জন্ম তারিখ (ঐচ্ছিক)", type: "date", req: false },
      { k: "district", l: "জেলা (ঐচ্ছিক)", type: "text", req: false, max: 60 }
    ]}
  ];

  var CSS =
    "#sjp{position:fixed;inset:0;z-index:945;overflow:auto;background:linear-gradient(180deg,#E9FBF6 0%,#C8F1E4 60%,#A7E6D4 100%);display:flex;align-items:center;justify-content:center;padding:22px 16px;font-family:'Hind Siliguri',Inter,sans-serif;color:#0B3B36}" +
    "#sjp *{box-sizing:border-box;outline:none!important;box-shadow:none;-webkit-tap-highlight-color:transparent}" +
    "#sjp .c{width:100%;max-width:440px;background:rgba(255,255,255,.7);border:1px solid rgba(255,255,255,.95);border-radius:28px;padding:22px 20px 20px;box-shadow:0 16px 36px rgba(14,124,107,.18);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);position:relative}" +
    "#sjp .top{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}" +
    "#sjp .step{font-size:12px;color:#2C6B62;font-weight:600}" +
    "#sjp .x{width:38px;height:38px;border-radius:50%;border:0;background:#fff;color:#0B3B36;font-size:16px;cursor:pointer;display:none}" +
    "#sjp .bar{height:8px;border-radius:8px;background:rgba(14,124,107,.15);overflow:hidden;margin-bottom:18px}" +
    "#sjp .bar i{display:block;height:100%;border-radius:8px;background:linear-gradient(90deg,#2EC4A0,#0E7C6B);transition:width .3s ease}" +
    "#sjp .hd{display:flex;align-items:center;gap:14px;margin-bottom:6px}" +
    "#sjp .ico{width:56px;height:56px;border-radius:20px;background:linear-gradient(145deg,#2EC4A0,#0E7C6B);color:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto;box-shadow:inset 0 2px 0 rgba(255,255,255,.4),0 10px 20px rgba(14,124,107,.25)}" +
    "#sjp h2{margin:0;font-size:20px;font-weight:700}" +
    "#sjp .note{font-size:13px;color:#2C6B62;margin:6px 0 16px;line-height:1.6}" +
    "#sjp label{display:block;font-size:13.5px;font-weight:600;margin:12px 2px 6px}" +
    "#sjp label em{font-style:normal;font-size:11.5px;color:#6E8F8A;font-weight:400;margin-left:6px}" +
    "#sjp input[type=text],#sjp input[type=tel],#sjp input[type=url],#sjp input[type=date],#sjp select{width:100%;height:52px;border-radius:16px;border:1px solid rgba(14,124,107,.2);background:#fff;padding:0 16px;font-size:15px;font-family:inherit;color:#0B3B36;-webkit-appearance:none;appearance:none}" +
    "#sjp .opts{display:flex;gap:10px}" +
    "#sjp .opt{flex:1;height:50px;border-radius:16px;border:1px solid rgba(14,124,107,.2);background:#fff;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:600;cursor:pointer;color:#0B3B36;font-family:inherit}" +
    "#sjp .opt.on{background:linear-gradient(135deg,#1FB895,#0E7C6B);color:#fff;border-color:transparent}" +
    "#sjp .ph{display:flex;align-items:center;gap:14px}" +
    "#sjp .pv{width:84px;height:84px;border-radius:50%;background:#EAF7F3;border:2px dashed rgba(14,124,107,.35);display:flex;align-items:center;justify-content:center;overflow:hidden;color:#0E7C6B;flex:0 0 auto}" +
    "#sjp .pv img{width:100%;height:100%;object-fit:cover}" +
    "#sjp .fbtn{height:44px;border-radius:14px;border:1px solid rgba(14,124,107,.25);background:#fff;padding:0 14px;font-family:inherit;font-size:14px;font-weight:600;color:#0E7C6B;cursor:pointer}" +
    "#sjp .err{min-height:18px;font-size:13px;color:#B3261E;margin:6px 2px 0;background:none;padding:0;line-height:1.6}#sjp .err:empty{display:none}" +
    "#sjp .nav{display:flex;gap:10px;margin-top:14px}" +
    "#sjp .nav button{flex:1;height:54px;border-radius:20px;border:0;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer}" +
    "#sjp .back{background:#fff;color:#0B3B36;box-shadow:0 6px 14px rgba(14,124,107,.12)}" +
    "#sjp .next{background:linear-gradient(135deg,#1FB895,#0E7C6B);color:#fff;box-shadow:0 14px 26px rgba(14,124,107,.32)}" +
    "#sjp .skip{display:block;width:100%;margin-top:10px;background:none;border:0;font-family:inherit;font-size:13.5px;color:#0E7C6B;font-weight:600;cursor:pointer;padding:8px}" +
    "#sjp button:disabled{opacity:.55}" +
    "#sjp .ok{text-align:center;padding:10px 0}" +
    "#sjp .ok b{display:block;font-size:20px;margin-bottom:8px}";

  var S = { step: 0, data: {}, edit: false, uid: null, email: "" };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function ensureCss() {
    if (!document.getElementById("sjpcss")) {
      var st = document.createElement("style"); st.id = "sjpcss"; st.textContent = CSS; document.head.appendChild(st);
    }
  }
  function box() {
    var o = document.getElementById("sjp");
    if (!o) { o = document.createElement("div"); o.id = "sjp"; document.body.appendChild(o); }
    return o;
  }
  function close() { var o = document.getElementById("sjp"); if (o) o.remove(); }

  function fieldHtml(f) {
    var v = S.data[f.k];
    var lab = '<label for="f_' + f.k + '">' + esc(f.l) + (f.req ? ' <span style="color:#B3261E">*</span>' : '<em>ঐচ্ছিক</em>') + '</label>';
    var hint = f.hint ? ' placeholder="' + esc(f.hint) + '"' : '';
    var max = f.max ? ' maxlength="' + f.max + '"' : '';
    if (f.type === "select") {
      return lab + '<select id="f_' + f.k + '"><option value="">বেছে নাও</option>' +
        f.opts.map(function (o) { return '<option' + (v === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join("") + '</select>';
    }
    if (f.type === "radio") {
      return lab + '<div class="opts" data-radio="' + f.k + '">' + f.opts.map(function (o) {
        return '<button type="button" class="opt' + (v === o[0] ? ' on' : '') + '" data-val="' + o[0] + '">' + o[1] + '</button>';
      }).join("") + '</div>';
    }
    if (f.type === "photo") {
      var img = v ? '<img src="' + esc(v) + '" alt="ছবি">' : '';
      return lab + '<div class="ph"><div class="pv" id="pv">' + (img || '<span>ছবি নেই</span>') + '</div>' +
        '<div><button type="button" class="fbtn" id="pick">ছবি বেছে নাও</button><input type="file" id="pfile" accept="image/*" hidden></div></div>';
    }
    return lab + '<input id="f_' + f.k + '" type="' + f.type + '" value="' + esc(v || "") + '"' + hint + max + '>';
  }

  function render() {
    ensureCss();
    var o = box();
    var n = STEPS.length, s = STEPS[S.step], pct = Math.round(((S.step + 1) / n) * 100);
    var last = S.step === n - 1;
    o.innerHTML =
      '<div class="c">' +
        '<div class="top"><span class="step">ধাপ ' + (S.step + 1) + ' / ' + n + '</span>' +
        (S.edit ? '<button class="x" id="xclose" style="display:inline-flex;align-items:center;justify-content:center">✕</button>' : '') + '</div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="hd"><div class="ico">' + svg(s.ic) + '</div><h2>' + esc(s.t) + '</h2></div>' +
        '<p class="note">' + esc(s.note) + '</p>' +
        s.f.filter(function (f) { return !f.showIf || S.data.prevCourse === f.showIf; }).map(fieldHtml).join("") +
        '<div class="err" id="err"></div>' +
        '<div class="nav">' +
          (S.step > 0 ? '<button class="back" id="bk">আগে</button>' : '') +
          '<button class="next" id="nx">' + (last ? 'সম্পন্ন করো' : 'পরের ধাপ') + '</button>' +
        '</div>' +
        (!s.f.some(function (f) { return f.req; }) ? '<button class="skip" id="sk">এই ধাপ এখন বাদ দাও</button>' : '') +
      '</div>';
    bind();
  }

  function readStep() {
    var s = STEPS[S.step], out = {};
    s.f.forEach(function (f) {
      if (f.showIf && S.data.prevCourse !== f.showIf) return;
      if (f.type === "radio") { var on = document.querySelector('[data-radio="' + f.k + '"] .on'); out[f.k] = on ? on.getAttribute("data-val") : ""; return; }
      if (f.type === "photo") { out[f.k] = S.data.photo || ""; return; }
      var el = document.getElementById("f_" + f.k);
      out[f.k] = el ? el.value.trim() : "";
    });
    return out;
  }

  function validate(vals) {
    var s = STEPS[S.step];
    for (var i = 0; i < s.f.length; i++) {
      var f = s.f[i];
      if (f.showIf && S.data.prevCourse !== f.showIf) continue;
      var v = vals[f.k] || "";
      if (f.req && !v) return f.l.replace(/\s*\(.*\)$/, "") + " দিতে হবে।";
      if (f.k === "phone" && v && !/^01[3-9]\d{8}$/.test(v)) return "সঠিক মোবাইল নাম্বার লিখো (01XXXXXXXXX)।";
      if (f.k === "facebook" && v && !/facebook\.com|fb\.com|fb\.me/i.test(v)) return "Facebook-এর সঠিক লিংক দাও।";
      if (f.k === "instagram" && v && !/instagram\.com/i.test(v)) return "Instagram-এর সঠিক লিংক দাও।";
      if (f.type === "url" && v && !/^https?:\/\//i.test(v)) return "লিংকটি https:// দিয়ে শুরু হতে হবে।";
    }
    return "";
  }

  function saveStep(vals, done) {
    Object.keys(vals).forEach(function (k) { S.data[k] = vals[k]; });
    var payload = {};
    Object.keys(vals).forEach(function (k) { payload[k] = vals[k]; });
    if (done) { payload.profileComplete = true; payload.profileUpdatedAt = null; }
    return env().then(function (e) {
      if (payload.profileUpdatedAt === null) payload.profileUpdatedAt = e.S.serverTimestamp();
      var ref = e.S.doc(e.db, "users", S.uid);
      return e.S.getDoc(ref).then(function (snap) {
        if (!snap.exists()) payload.role = "student";
        return e.S.setDoc(ref, payload, { merge: true });
      });
    });
  }

  function bind() {
    var nx = document.getElementById("nx"), bk = document.getElementById("bk"), sk = document.getElementById("sk"), xc = document.getElementById("xclose");
    document.querySelectorAll("[data-radio] .opt").forEach(function (b) {
      b.onclick = function () {
        var wrap = b.parentNode;
        wrap.querySelectorAll(".opt").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on");
        S.data.prevCourse = b.getAttribute("data-val");
        if (S.data.prevCourse !== "yes") S.data.prevCourseName = "";
        var keep = readStep(); Object.keys(keep).forEach(function (k) { S.data[k] = keep[k]; });
        render();
      };
    });
    var pick = document.getElementById("pick"), pfile = document.getElementById("pfile");
    if (pick && pfile) {
      pick.onclick = function () { pfile.click(); };
      pfile.onchange = function () {
        var f = pfile.files && pfile.files[0]; if (!f) return;
        var r = new FileReader();
        r.onload = function () {
          var im = new Image();
          im.onload = function () {
            var c = document.createElement("canvas"), N = 240, sz = Math.min(im.width, im.height);
            c.width = N; c.height = N;
            c.getContext("2d").drawImage(im, (im.width - sz) / 2, (im.height - sz) / 2, sz, sz, 0, 0, N, N);
            S.data.photo = c.toDataURL("image/jpeg", 0.8);
            render();
          };
          im.src = r.result;
        };
        r.readAsDataURL(f);
      };
    }
    if (nx) nx.onclick = function () {
      var vals = readStep();
      var err = validate(vals);
      document.getElementById("err").textContent = err;
      if (err) return;
      var last = S.step === STEPS.length - 1;
      nx.disabled = true; nx.textContent = "সেভ হচ্ছে...";
      saveStep(vals, last).then(function () {
        if (last) return finish();
        S.step++; render();
      }).catch(function (e) {
        var msg = e && e.code === "permission-denied" ? "সেভ হয়নি: অনুমতি নেই। ইমেইল ভেরিফাই করা আছে কি না দেখো, তারপর আবার চেষ্টা করো।" : "সেভ হয়নি: " + ((e && (e.code || e.message)) || "অজানা সমস্যা");
        document.getElementById("err").textContent = msg;
        nx.disabled = false; nx.textContent = last ? "সম্পন্ন করো" : "পরের ধাপ";
      });
    };
    if (bk) bk.onclick = function () { var keep = readStep(); Object.keys(keep).forEach(function (k) { S.data[k] = keep[k]; }); S.step--; render(); };
    if (sk) sk.onclick = function () {
      if (S.step === STEPS.length - 1) return finish();
      S.step++; render();
    };
    if (xc) xc.onclick = function () { close(); if (location.hash === "#/profile") location.hash = "#/"; };
  }

  function finish() {
    if (S.edit) {
      close();
      editRoute();
      return;
    }
    close();
  }

  function startWizard(uid, email, data, edit, step) {
    S.uid = uid; S.email = email || ""; S.data = data || {}; S.edit = !!edit; S.step = step || 0;
    render();
  }

  function isComplete(d) { return d.profileComplete === true; }

  function gate(u) {
    env().then(function (e) {
      return e.S.getDoc(e.S.doc(e.db, "users", u.uid)).then(function (snap) {
        var d = snap.exists() ? snap.data() : {};
        if (!isComplete(d)) startWizard(u.uid, u.email, d, false);
      });
    }).catch(function () { /* নেটওয়ার্ক সমস্যায় অপেক্ষা */ });
  }

  function summaryCss() {
    if (document.getElementById("sjpv")) return;
    var st = document.createElement("style"); st.id = "sjpv";
    st.textContent = ".pwrap{padding:16px 16px 140px;max-width:560px;margin:0 auto;box-sizing:border-box}" +
      ".phero{display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,#0F766E,#17215E);color:#fff;border-radius:26px;padding:18px;margin-bottom:14px}" +
      ".phero b{display:block;font-size:1.1rem;word-break:break-word}.phero small{opacity:.85;word-break:break-all}" +
      ".pav{width:64px;height:64px;border-radius:50%;background:#fff;color:#0F766E;font-weight:800;font-size:24px;display:flex;align-items:center;justify-content:center;overflow:hidden;flex:0 0 auto;border:3px solid #FFE58A}" +
      ".pav img{width:100%;height:100%;object-fit:cover}" +
      ".psec{background:#fff;border-radius:22px;padding:4px 16px 8px;margin-bottom:14px;box-shadow:0 8px 20px rgba(23,33,94,.07)}" +
      ".psec h3{margin:12px 0 2px;font-size:1rem;color:#0F766E}" +
      ".prow{display:grid;grid-template-columns:1fr auto;gap:2px 10px;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid #eef2f1;padding:12px 0;color:inherit;min-height:56px;font:inherit;box-sizing:border-box}" +
      ".prow:last-child{border-bottom:0}" +
      ".pl{grid-column:1;font-size:12.5px;color:#6b7280}" +
      ".pv{grid-column:1;font-weight:700;word-break:break-word}" +
      ".pv.lk{color:#0F766E}" +
      ".pe{grid-column:2;grid-row:1/3;align-self:center;font-size:16px}" +
      ".pemp{color:#9ca3af;margin:8px 0 12px}" +
      ".pbtn{width:100%;min-height:52px;border-radius:18px;margin:6px 0;font-weight:800}" +
      ".pbar{position:fixed;left:0;right:0;bottom:0;z-index:60;display:flex;gap:8px;background:#fff;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 18px rgba(0,0,0,.12);box-sizing:border-box}" +
      ".pb{flex:1;min-height:52px;border-radius:16px;border:0;background:#EEF1FB;color:#17215E;font-weight:800;font-size:13px;padding:0 4px}" +
      ".pb.pp{background:linear-gradient(135deg,#0F766E,#17215E);color:#fff}" +
      ".prow{display:flex;align-items:center;gap:10px;padding:12px 0;border-bottom:1px solid #eef2f1;min-height:56px;box-sizing:border-box}.pt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.pl{font-size:12.5px;color:#6b7280}.pv{font-weight:700;word-break:break-word}.pe{flex:0 0 auto;width:42px;height:42px;border-radius:14px;border:0;background:#EEF1FB;font-size:17px;padding:0}.prow.ed{flex-wrap:wrap;gap:8px}.prow.ed .pl{width:100%}.prow.ed select,.prow.ed input{flex:1 1 100%;width:100%;min-height:46px;border-radius:14px;border:2px solid #d7e4e0;padding:0 12px;font:inherit;background:#fff;color:#111;box-sizing:border-box}.eb{display:flex;gap:8px;width:100%}.eb .pb{flex:1;min-height:44px}.phero{align-items:center}.hn{flex:1;min-width:0}.hn b{display:block;font-size:1.1rem;word-break:break-word}.hn small{opacity:.85;word-break:break-all}.phero .pe{background:rgba(255,255,255,.2);color:#fff}.phero .prow.ed .pl{color:#fff}.pbar .pb{font-size:12px}.pb.pd{background:#FDECEC;color:#B00}" +
      ".pcov{position:relative;height:150px;border-radius:26px;margin-bottom:-44px;background:linear-gradient(135deg,#17215E,#0F766E);background-size:cover;background-position:center;box-shadow:0 10px 24px rgba(23,33,94,.16)}" +
      ".pcb{position:absolute;right:12px;top:12px;width:auto;height:auto;min-height:38px;padding:0 12px;border-radius:14px;font-size:13px;font-weight:700;background:rgba(255,255,255,.92);color:#17215E}" +
      ".phero{position:relative;margin-top:0;padding-top:50px}" +
      ".pav{border-radius:50%}" +
      ".pavw{position:relative;flex:0 0 auto;width:96px;height:96px;cursor:pointer}.pavw .pav{width:100%;height:100%}.pcam{position:absolute;right:0;bottom:2px;width:38px;height:38px;border-radius:50%;border:3px solid #fff;background:#F4B400;color:#17215E;font-size:17px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.3)}";
    document.head.appendChild(st);
  }

  var EDIT_KEY = null;
  function fieldByKey(k) {
    if (k === "name") return { k: "name", l: "পুরো নাম", type: "text", req: true, max: 60 };
    for (var i = 0; i < STEPS.length; i++) for (var j = 0; j < STEPS[i].f.length; j++) if (STEPS[i].f[j].k === k) return STEPS[i].f[j];
    return null;
  }
  function labelOf(f, v) {
    if (f.type === "radio") { var o = (f.opts || []).filter(function (x) { return x[0] === v; })[0]; return o ? o[1] : v; }
    return v;
  }
  function checkOne(F, v) {
    if (F.req && !v) return F.l.replace(/\s*\(.*\)$/, "") + " দিতে হবে।";
    if (F.k === "phone" && v && !/^01[3-9]\d{8}$/.test(v)) return "সঠিক মোবাইল নাম্বার লিখো (01XXXXXXXXX)।";
    if (F.type === "url" && v && !/^https:\/\//i.test(v)) return "লিংকটি https:// দিয়ে শুরু হতে হবে।";
    return "";
  }
  function editorHtml(F, cur) {
    var lab = esc(F.l.replace(/\s*\(.*\)$/, "")), ctl;
    if (F.type === "select") ctl = '<select id="ev"><option value="">বেছে নাও</option>' + F.opts.map(function (o) { return '<option' + (cur === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join("") + '</select>';
    else if (F.type === "radio") ctl = '<select id="ev"><option value="">বেছে নাও</option>' + F.opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (cur === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join("") + '</select>';
    else ctl = '<input id="ev" type="' + esc(F.type) + '" value="' + esc(cur || "") + '"' + (F.max ? ' maxlength="' + F.max + '"' : '') + (F.hint ? ' placeholder="' + esc(F.hint) + '"' : '') + '>';
    return '<div class="prow ed"><span class="pl">' + lab + '</span>' + ctl + '<div class="eb"><button class="pb pp" data-save="1">✓ সেভ</button><button class="pb" data-cancel="1">✕ বাতিল</button></div></div>';
  }
  function rowHtml(f, d) {
    if (EDIT_KEY === f.k) return editorHtml(f, d[f.k]);
    var v = String(labelOf(f, d[f.k])), isLink = /^https?:\/\//i.test(v);
    return '<div class="prow"><div class="pt"><span class="pl">' + esc(f.l.replace(/\s*\(.*\)$/, "")) + '</span>' +
      '<span class="pv' + (isLink ? ' lk' : '') + '">' + esc(isLink ? '🔗 লিংক সেট করা আছে' : v) + '</span></div>' +
      '<button class="pe" data-edit="' + esc(f.k) + '" aria-label="এডিট">✏️</button></div>';
  }
  function saveField(u, d, k, v) {
    env().then(function (e) {
      var x = {}; x[k] = v;
      return e.S.setDoc(e.S.doc(e.db, "users", u.uid), x, { merge: true });
    }).then(function () { d[k] = v; EDIT_KEY = null; summary(u, d); })
      .catch(function (e) { alert("সেভ হয়নি: " + ((e && (e.code || e.message)) || "অজানা সমস্যা")); });
  }
  function deleteAccount(u, d) {
    var a = prompt("এটা স্থায়ীভাবে মুছে যাবে, আর ফেরত আনা যাবে না। নিশ্চিত হলে \"মুছে ফেলো\" লেখো:");
    if (a !== "মুছে ফেলো") return;
    var clr = { photo: "", deleted: true, profileComplete: false };
    STEPS.forEach(function (st) { st.f.forEach(function (f) { clr[f.k] = ""; }); });
    env().then(function (e) {
      return e.S.setDoc(e.S.doc(e.db, "users", u.uid), clr, { merge: true })
        .then(function () { return e.A.deleteUser(e.auth.currentUser); });
    }).then(function () { alert("অ্যাকাউন্ট মুছে ফেলা হয়েছে।"); location.hash = "#/"; location.reload(); })
      .catch(function (err) {
        var code = err && err.code;
        alert("মুছা যায়নি: " + (code || (err && err.message) || "অজানা সমস্যা") + (code === "auth/requires-recent-login" ? " — আবার লগইন করে তারপর চেষ্টা করো।" : ""));
      });
  }

  function summary(u, d) {
    summaryCss();
    var o = box();
    var initial = String(d.name || "?").charAt(0).toUpperCase();
    var nameBlock = EDIT_KEY === "name"
      ? '<div class="hn">' + editorHtml(fieldByKey("name"), d.name) + '</div>'
      : '<div class="hn"><b>' + esc(d.name || "") + '</b><small>' + esc(u.email || "") + '</small></div><button class="pe" data-edit="name" aria-label="নাম এডিট">✏️</button>';
    var sec = STEPS.map(function (st) {
      var rows = st.f.filter(function (f) {
        if (f.type === "photo") return false;
        if (f.showIf && d.prevCourse !== f.showIf) return false;
        return EDIT_KEY === f.k || (d[f.k] !== undefined && d[f.k] !== null && d[f.k] !== "");
      }).map(function (f) { return rowHtml(f, d); }).join("");
      return '<section class="psec"><h3>' + esc(st.t) + '</h3>' + (rows || '<p class="pemp">এখনো কিছু যোগ করা হয়নি</p>') + '</section>';
    }).join("");
    o.innerHTML = '<div class="pwrap">' +
      '<div class="pcov" style="' + (/^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+\/=]+$/.test(d.cover || "") ? 'background-image:url(' + d.cover + ')' : '') + '"><button class="pe pcb" data-cover="1" aria-label="কভার এডিট">📷 কভার বদলাও</button></div>' +
      '<div class="phero"><div class="pavw" data-photo="1" title="প্রোফাইল ছবি বদলাও"><div class="pav">' + (d.photo ? '<img alt="" src="' + esc(d.photo) + '">' : esc(initial)) + '</div><span class="pcam">📷</span></div>' + nameBlock + '</div>' +
      sec + '</div>' +
      '<div class="pbar"><button class="pb" id="pph">📷 ছবি</button><button class="pb" id="pdl">⬇️ ডাউনলোড</button><button class="pb" id="prm">🖼️ ছবি সরাও</button><button class="pb pd" id="pdel">⚠️ ডিলিট</button><button class="pb" id="pc">✖ বন্ধ</button></div>';
    o.querySelectorAll("[data-edit]").forEach(function (b) {
      b.onclick = function () { EDIT_KEY = b.getAttribute("data-edit"); summary(u, d); };
    });
    var sv = o.querySelector("[data-save]");
    if (sv) sv.onclick = function () {
      var F = fieldByKey(EDIT_KEY), el = document.getElementById("ev"), v = el ? el.value.trim() : "";
      var err = checkOne(F, v);
      if (err) { alert(err); return; }
      saveField(u, d, F.k, v);
    };
    var pw = o.querySelector("[data-photo]");
    if (pw) pw.onclick = function () { changePhoto(u, d); };
    var cv = o.querySelector("[data-cover]");
    if (cv) cv.onclick = function () { changeCover(u, d); };
    var cn = o.querySelector("[data-cancel]");
    if (cn) cn.onclick = function () { EDIT_KEY = null; summary(u, d); };
    document.getElementById("pph").onclick = function () { changePhoto(u, d); };
    document.getElementById("pdl").onclick = function () { downloadProfile(u, d); };
    document.getElementById("prm").onclick = function () { removePhoto(u, d); };
    document.getElementById("pdel").onclick = function () { deleteAccount(u, d); };
    document.getElementById("pc").onclick = function () { EDIT_KEY = null; close(); location.hash = "#/"; };
  }

  function changeCover(u, d) {
    var inp = document.createElement("input");
    inp.type = "file"; inp.accept = "image/*";
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var im = new Image();
        im.onload = function () {
          var c = document.createElement("canvas"), W = 960, H = 320;
          var k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k;
          c.width = W; c.height = H;
          c.getContext("2d").drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
          var data = c.toDataURL("image/jpeg", 0.7);
          saveField(u, d, "cover", data);
        };
        im.src = r.result;
      };
      r.readAsDataURL(f);
    };
    inp.click();
  }

  function changePhoto(u, d) {
    var inp = document.createElement("input");
    inp.type = "file"; inp.accept = "image/*";
    inp.onchange = function () {
      var f = inp.files && inp.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () {
        var im = new Image();
        im.onload = function () {
          var c = document.createElement("canvas"), N = 240, sz = Math.min(im.width, im.height);
          c.width = N; c.height = N;
          c.getContext("2d").drawImage(im, (im.width - sz) / 2, (im.height - sz) / 2, sz, sz, 0, 0, N, N);
          var data = c.toDataURL("image/jpeg", 0.8);
          env().then(function (e) {
            return e.S.setDoc(e.S.doc(e.db, "users", u.uid), { photo: data }, { merge: true });
          }).then(function () { d.photo = data; summary(u, d); })
            .catch(function (e) { alert("ছবি সেভ হয়নি: " + ((e && (e.code || e.message)) || "অজানা সমস্যা")); });
        };
        im.src = r.result;
      };
      r.readAsDataURL(f);
    };
    inp.click();
  }

  function removePhoto(u, d) {
    if (!d.photo) { alert("এখন কোনো ছবি নেই।"); return; }
    if (!confirm("প্রোফাইল ছবি সরাতে চাও?")) return;
    env().then(function (e) {
      return e.S.setDoc(e.S.doc(e.db, "users", u.uid), { photo: "" }, { merge: true });
    }).then(function () { d.photo = ""; summary(u, d); })
      .catch(function (e) { alert("ছবি সরানো যায়নি: " + ((e && (e.code || e.message)) || "অজানা সমস্যা")); });
  }

  function downloadProfile(u, d) {
    var lines = ["Study Jatra — আমার প্রোফাইল", "ইমেইল: " + (u.email || "")];
    STEPS.forEach(function (st) {
      lines.push("", "[" + st.t + "]");
      st.f.forEach(function (f) {
        if (f.type === "photo") return;
        if (f.showIf && d.prevCourse !== f.showIf) return;
        var v = d[f.k];
        if (v === undefined || v === null || v === "") return;
        lines.push(f.l.replace(/\s*\(.*\)$/, "") + ": " + String(v));
      });
    });
    var blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/plain;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "study-jatra-profile.txt";
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  function editRoute() {
    var h = (location.hash || "").split("?")[0];
    if (h !== "#/profile") return;
    env().then(function (e) {
      var u = e.auth.currentUser; if (!u) return;
      return e.S.getDoc(e.S.doc(e.db, "users", u.uid)).then(function (snap) {
        var d = snap.exists() ? snap.data() : {};
        if (isComplete(d)) summary(u, d);
        else startWizard(u.uid, u.email, d, true);
      });
    });
  }

  env().then(function (e) {
    e.A.onAuthStateChanged(e.auth, function (u) {
      if (!u) { close(); return; }
      if ((location.hash || "").split("?")[0] === "#/profile") editRoute(); else gate(u);
    });
  });
  window.addEventListener("hashchange", function () {
    if ((location.hash || "").split("?")[0] === "#/profile") editRoute();
  });
  /* প্রোফাইল পেজ ছাড়া অন্য পেজে গেলে প্রোফাইল কার্ড নিজে থেকে বন্ধ হবে */
  window.addEventListener("hashchange", function () {
    if (!/^#\/profile/.test(location.hash)) {
      EDIT_KEY = null;
      var o = document.getElementById("sjp");
      if (o) o.remove();
    }
  });
})();
