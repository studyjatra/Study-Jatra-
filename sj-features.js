/*! sj-features.js — স্ট্রিক, প্রোফাইলের রং, বিষয়ভিত্তিক ড্যাশবোর্ড ও লক্ষ্য ঘণ্টা।
 *  নির্ভরতা: sj-core.js, window.sjhLoad (sj-firebase-init.js). অ্যাডমিন ও স্টুডেন্ট দুজনেই দেখবে। */
(function () {
  'use strict';
  var C = window.SJCore;
  if (!C) { console.error('[sj-features] sj-core.js must load first'); return; }

  var THEMES = [
    { id: 'blue',   name: 'নীল',    color: '#2D4FD6' },
    { id: 'purple', name: 'বেগুনি', color: '#7A1FD6' },
    { id: 'green',  name: 'সবুজ',   color: '#0E7C6B' },
    { id: 'orange', name: 'কমলা',   color: '#E0631A' }
  ];

  var CSS = ".sjf-badge{display:inline-flex;align-items:center;gap:8px;padding:4px 10px 4px 4px;margin:0 0 0 10px;align-self:center;border-radius:999px;border:0;cursor:pointer;" +
    "background:linear-gradient(135deg,#17215E,#2D4FD6);color:#fff;box-shadow:0 4px 12px rgba(23,33,94,.3);font-family:inherit;max-width:190px;text-align:left}" +
    ".sjf-badge.sjf-fixed{position:fixed;top:14px;right:14px;z-index:840}" +
    ".sjf-ring{display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:#F5B400;color:#17215E;font-weight:900;font-size:15px;box-shadow:0 0 0 2px #fff3}" +
    ".sjf-txt b{display:block;font-size:12px;line-height:1.1}.sjf-txt small{display:block;font-size:10.5px;opacity:.85;line-height:1.2}" +
    "#sjf-dash .wk{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:10px}" +
    "#sjf-dash .wk div{border-radius:12px;padding:8px 2px;text-align:center;font-size:11px;background:#eef1fa;color:#667}" +
    "#sjf-dash .wk div.on{background:#F5B400;color:#17215E;font-weight:800}" +
    "#sjf-dash .wk b{display:block;font-size:14px}" +
    "#sjf-dash{position:fixed;inset:0;z-index:9000;background:#f3f5fb;overflow:auto;font-family:'Hind Siliguri',system-ui,sans-serif;color:#1b2340}" +
    "#sjf-dash .wrap{max-width:620px;margin:0 auto;padding:16px 16px 40px}" +
    "#sjf-dash h2{font-size:20px;margin:6px 0 10px}" +
    "#sjf-dash .card{background:#fff;border-radius:20px;padding:16px;box-shadow:0 6px 18px rgba(20,30,70,.08);margin-bottom:12px}" +
    "#sjf-dash .streak{display:flex;align-items:center;gap:14px;background:linear-gradient(135deg,var(--sjf,#2D4FD6),#1b2c9a);color:#fff}" +
    "#sjf-dash .streak b{font-size:30px}" +
    "#sjf-dash .sw{width:44px;height:44px;border-radius:14px;border:3px solid #fff;box-shadow:0 0 0 2px #dfe3f0;cursor:pointer}" +
    "#sjf-dash .sw[aria-pressed=true]{box-shadow:0 0 0 3px var(--sjf,#2D4FD6)}" +
    "#sjf-dash .row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #eef1fa}" +
    "#sjf-dash .row:last-child{border-bottom:0}" +
    "#sjf-dash .bar{height:8px;background:#e6e9f5;border-radius:99px;overflow:hidden;margin-top:6px}" +
    "#sjf-dash .bar div{height:100%;background:var(--sjf,#2D4FD6)}" +
    "#sjf-dash input[type=number]{width:72px;min-height:40px;border-radius:12px;border:2px solid #dfe3f0;padding:0 8px;font:inherit}" +
    "#sjf-dash .btn{padding:12px 16px;border:0;border-radius:14px;background:var(--sjf,#2D4FD6);color:#fff;font-weight:800;cursor:pointer;min-height:44px}" +
    "#sjf-dash .x{float:right;padding:9px 14px;border:0;border-radius:12px;background:#17215E;color:#fff;font-weight:700;cursor:pointer}";

  function injectCss() {
    if (document.getElementById('sjf-css')) return;
    var s = document.createElement('style'); s.id = 'sjf-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function todayDhaka() { return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Dhaka' }); }
  function themeOf(id) { return THEMES.filter(function (t) { return t.id === id; })[0] || THEMES[0]; }

  // ---------- স্ট্রিক রেকর্ড ও ব্যাজ ----------
  var streakNow = null;
  function recordVisit(ctx, uid, prev) {
    var next = C.nextStreak(prev, todayDhaka());
    streakNow = next;
    if (prev && prev.last === next.last) return Promise.resolve(next);
    return ctx.f.setDoc(ctx.f.doc(ctx.db, 'users', uid), { streak: next }, { merge: true })
      .then(function () { return next; }).catch(function () { return next; });
  }
  function badge(n) {
    var st = n || { count: 1, last: todayDhaka() };
    var cyc = C.streakCycle(st);
    var b = document.getElementById('sjf-badge');
    if (!b) {
      b = document.createElement('button');
      b.id = 'sjf-badge'; b.type = 'button';
      b.onclick = openDash;
      // হেডারে 'Study Jatra' নামের ঠিক পাশে বসাবে; ভাষা/থিম বাটন যেখানে আছে সেখানেই থাকবে
      var brand = Array.prototype.filter.call(document.querySelectorAll('body *'), function (el) {
        return el.children.length === 0 && el.textContent && el.textContent.trim() === 'Study Jatra';
      })[0];
      var wrap = brand && brand.parentNode;
      if (wrap && wrap.parentNode) wrap.parentNode.insertBefore(b, wrap.nextSibling);
      else { b.classList.add('sjf-fixed'); document.body.appendChild(b); }
    }
    b.className = 'sjf-badge' + (b.classList.contains('sjf-fixed') ? ' sjf-fixed' : '');
    b.innerHTML = '<span class="sjf-ring">' + (st.count || 1) + '</span>' +
      '<span class="sjf-txt"><b>৭ দিনের স্টিক</b><small>সপ্তাহ ' + cyc.week + ' · ' + cyc.dayInWeek + '/৭ দিন</small></span>';
    b.setAttribute('aria-label', 'স্টিক ও অগ্রগতি খুলুন');
  }

  // ---------- ড্যাশবোর্ড ----------
  function openDash() {
    injectCss();
    var box = document.getElementById('sjf-dash');
    if (!box) { box = document.createElement('div'); box.id = 'sjf-dash'; document.body.appendChild(box); }
    box.style.display = 'block';
    box.innerHTML = '<div class="wrap"><p>লোড হচ্ছে…</p></div>';
    window.sjhLoad().then(function (ctx) {
      var uid = ctx.user && ctx.user.uid;
      if (!uid) { box.innerHTML = '<div class="wrap"><p>আগে লগইন করুন।</p></div>'; return; }
      var f = ctx.f, db = ctx.db;
      return Promise.all([
        f.getDoc(f.doc(db, 'users', uid)).catch(function () { return null; }),
        f.getDocs(f.collection(db, 'subjects')).catch(function () { return null; }),
        f.getDocs(f.collection(db, 'users', uid, 'study')).catch(function () { return null; })
      ]).then(function (r) {
        var u = r[0] && r[0].exists() ? r[0].data() : {};
        var subs = r[1] ? r[1].docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).filter(function (x) { return !x.archived; }) : [];
        var study = r[2] ? r[2].docs.map(function (d) { return d.data(); }) : [];
        render(box, ctx, uid, u, subs, study);
      });
    }).catch(function () { box.innerHTML = '<div class="wrap"><p>লোড হয়নি। আবার চেষ্টা করো।</p><button class="x" onclick="this.closest(\'#sjf-dash\').style.display=\'none\'">বন্ধ করো</button></div>'; });
  }

  // পড়ার মিনিট: স্টাডি রেকর্ডের ক্ষেত্র যা পাওয়া যায় সেগুলো পড়ে নেয়
  function minutesOf(rec) {
    if (typeof rec.minutes === 'number') return rec.minutes;
    if (typeof rec.min === 'number') return rec.min;
    if (typeof rec.seconds === 'number') return rec.seconds / 60;
    if (typeof rec.sec === 'number') return rec.sec / 60;
    return 0;
  }
  function subjectKey(rec) { return rec.subjectId || rec.subject || rec.subjectName || ''; }

  function render(box, ctx, uid, u, subs, study) {
    var th = themeOf(u.theme);
    var st = u.streak || streakNow || { count: 1, best: 1 };
    var cyc = C.streakCycle(st);
    var goals = (u.goals && typeof u.goals === 'object') ? u.goals : {};
    var mins = {};
    study.forEach(function (rec) { var k = subjectKey(rec); if (k) mins[k] = (mins[k] || 0) + minutesOf(rec); });
    var totalMin = Object.keys(mins).reduce(function (a, k) { return a + mins[k]; }, 0);

    var rows = subs.length ? subs.map(function (s) {
      var done = mins[s.id] || mins[s.name] || mins[s.title] || 0;
      var goalH = Number(goals[s.id]) || 0;
      var pct = goalH > 0 ? Math.min(100, Math.round(done / 60 / goalH * 100)) : 0;
      return '<div class="row" style="flex-direction:column;align-items:stretch">' +
        '<div style="display:flex;align-items:center;gap:10px"><b style="flex:1">' + esc(s.title || s.name || s.id) + '</b>' +
        '<span>' + (done / 60).toFixed(1) + ' ঘণ্টা</span>' +
        '<label style="font-size:13px">লক্ষ্য <input type="number" min="0" step="0.5" data-goal="' + esc(s.id) + '" value="' + goalH + '"> ঘণ্টা</label></div>' +
        (goalH > 0 ? '<div class="bar"><div style="width:' + pct + '%"></div></div><small>' + pct + '% লক্ষ্য পূরণ</small>' : '') +
        '</div>';
    }).join('') : '<p>এখনো কোনো বিষয় যোগ হয়নি। অ্যাডমিন বিষয় যোগ করলে এখানে আসবে।</p>';

    var swatches = THEMES.map(function (t) {
      return '<button class="sw" type="button" data-theme="' + t.id + '" aria-pressed="' + (t.id === th.id) + '" title="' + t.name + '" style="background:' + t.color + '"></button>';
    }).join('');

    box.innerHTML = '<div class="wrap" style="--sjf:' + th.color + '">' +
      '<button class="x" type="button" id="sjf-x">✕ বন্ধ করো</button><h2>📊 আমার অগ্রগতি</h2>' +
      '<div class="card streak" style="background:linear-gradient(135deg,#17215E,#2D4FD6);color:#fff">' +
      '<div style="display:flex;align-items:center;gap:12px"><div class="sjf-ring" style="width:52px;height:52px;font-size:22px">' + (st.count || 0) + '</div>' +
      '<div><div style="font-weight:800;font-size:16px">৭ দিনের স্টিক · সপ্তাহ ' + cyc.week + '</div>' +
      '<small style="opacity:.85">মোট টানা: ' + (st.count || 0) + ' দিন · সর্বোচ্চ: ' + (st.best || st.count || 0) + ' দিন' + (st.start ? ' · শুরু: ' + esc(st.start) : '') + '</small></div></div>' +
      '<div class="wk">' + cyc.days.map(function (d) { return '<div class="' + (d.done ? 'on' : '') + '"><b>' + (d.done ? '✓' : '·') + '</b>' + d.date.slice(8) + ' ' + ['জানু','ফেব্রু','মার্চ','এপ্রি','মে','জুন','জুলাই','আগ','সেপ্টে','অক্টো','নভে','ডিসে'][Number(d.date.slice(5,7))-1] + '</div>'; }).join('') + '</div>' +
      '<small style="display:block;margin-top:8px;opacity:.9">প্রতিদিন সাইটে ঢুকলে স্টিক বাড়বে। ৭ দিন পূর্ণ হলে নতুন সপ্তাহ শুরু হবে।</small></div>' +
      '<div class="card"><b>মোট পড়া: ' + (totalMin / 60).toFixed(1) + ' ঘণ্টা</b><p style="margin:6px 0 0;color:#667;font-size:13px">বিষয়ভিত্তিক সময় ও লক্ষ্য নিচে।</p></div>' +
      '<div class="card"><b>বিষয়ভিত্তিক</b><div style="margin-top:6px">' + rows + '</div>' +
      (subs.length ? '<button class="btn" type="button" id="sjf-savegoal" style="margin-top:10px">লক্ষ্য সেভ করো</button>' : '') + '</div>' +
      '<div class="card"><b>🎨 আমার রং</b><p style="margin:6px 0 10px;color:#667;font-size:13px">প্রোফাইল ও ড্যাশবোর্ডে এই রং দেখাবে।</p><div style="display:flex;gap:10px;flex-wrap:wrap">' + swatches + '</div></div>' +
      '</div>';

    var close = box.querySelector('#sjf-x');
    if (close) close.onclick = function () { box.style.display = 'none'; };
    box.querySelectorAll('[data-theme]').forEach(function (b) {
      b.onclick = function () {
        var id = b.getAttribute('data-theme');
        ctx.f.setDoc(ctx.f.doc(ctx.db, 'users', uid), { theme: id }, { merge: true }).then(function () {
          try { localStorage.setItem('sjTheme', id); } catch (e) {}
          u.theme = id; render(box, ctx, uid, u, subs, study);
        });
      };
    });
    var sg = box.querySelector('#sjf-savegoal');
    if (sg) sg.onclick = function () {
      var g = {};
      box.querySelectorAll('[data-goal]').forEach(function (inp) {
        var v = Math.max(0, Math.min(500, Number(inp.value) || 0));
        g[inp.getAttribute('data-goal')] = v;
      });
      ctx.f.setDoc(ctx.f.doc(ctx.db, 'users', uid), { goals: g }, { merge: true }).then(function () {
        u.goals = g; render(box, ctx, uid, u, subs, study);
      }).catch(function () { sg.textContent = 'সেভ হয়নি, আবার চেষ্টা করো'; });
    };
  }

  // ---------- শুরু: স্ট্রিক রেকর্ড ও ব্যাজ ----------
  function start() {
    injectCss();
    if (!window.sjhLoad) return;
    window.sjhLoad().then(function (ctx) {
      if (!ctx || !ctx.user || !ctx.user.emailVerified) return;
      var uid = ctx.user.uid;
      return ctx.f.getDoc(ctx.f.doc(ctx.db, 'users', uid)).then(function (snap) {
        var prev = snap.exists() ? (snap.data().streak || null) : null;
        return recordVisit(ctx, uid, prev).then(function (next) { badge(next); });
      });
    }).catch(function () {});
    // #/dashboard ঠিকানায় খুললেও ড্যাশবোর্ড খুলবে
    if (location.hash === '#/dashboard') openDash();
    window.addEventListener('hashchange', function () { if (location.hash === '#/dashboard') openDash(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
