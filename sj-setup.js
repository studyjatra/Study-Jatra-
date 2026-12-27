/*! sj-setup.js — ক্লাস ও কোর্স বাছাই (depends on sj-core.js and window.sjhLoad).
 *  অ্যাডমিন settings/catalog-এ লুকানো ক্লাস/কোর্স ঠিক করতে পারে। */
(function () {
  'use strict';
  var Core = window.SJCore;
  if (!Core) { console.error('[sj-setup] sj-core.js must load first'); return; }

  var CSS = "#sjsu{font-family:'Hind Siliguri',system-ui,sans-serif;max-width:560px;margin:0 auto;padding:16px;color:#1b2340}" +
    "#sjsu h2{font-size:20px;margin:8px 0 4px}#sjsu p{font-size:13px;color:#667;margin:0 0 12px}" +
    "#sjsu .sec{background:#fff;border-radius:18px;padding:14px;box-shadow:0 6px 18px rgba(20,30,70,.10);margin-bottom:12px}" +
    "#sjsu .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}" +
    "#sjsu .opt{border:2px solid #dfe3f0;border-radius:14px;padding:12px 6px;font-size:14px;text-align:center;background:#f7f8fc;cursor:pointer;min-height:44px;color:#1b2340}" +
    "#sjsu .opt[aria-pressed=true]{border-color:#2d4fd6;background:#e9eeff;color:#1d3aa8;font-weight:700}" +
    "#sjsu .list{display:flex;flex-direction:column;gap:8px}" +
    "#sjsu .note{font-size:12px;color:#b15b00;min-height:18px;margin-top:8px}" +
    "#sjsu .btn{width:100%;padding:14px;border:none;border-radius:14px;background:#2d4fd6;color:#fff;font-size:16px;font-weight:700;cursor:pointer;min-height:48px}" +
    "#sjsu .btn:disabled{background:#c7cde0;cursor:not-allowed}" +
    "#sjsu .adm{border:2px dashed #E0147A;background:#fff6fb}" +
    "@media (max-width:360px){#sjsu .grid{grid-template-columns:repeat(2,1fr)}}";

  function injectCss() {
    if (document.getElementById('sj-setup-css')) return;
    var s = document.createElement('style'); s.id = 'sj-setup-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function mount(container, opts) {
    opts = opts || {};
    injectCss();
    var state = { classId: null, courses: [], hidden: Core.DEFAULT_HIDDEN.slice(), isAdmin: false, warn: '', saving: false };
    container.innerHTML = '<div id="sjsu"><p>লোড হচ্ছে…</p></div>';

    return Promise.resolve().then(function () { return window.sjhLoad(); }).then(function (ctx) {
      if (!ctx || !ctx.user) { container.innerHTML = '<div id="sjsu"><p>আগে লগইন করুন।</p></div>'; return; }
      var db = ctx.db, user = ctx.user, f = ctx.f, ref = f.doc(db, 'users', user.uid);
      return Promise.all([
        f.getDoc(ref).catch(function () { return null; }),
        f.getDoc(f.doc(db, 'settings', 'catalog')).catch(function () { return null; })
      ]).then(function (res) {
        var u = res[0] && res[0].exists() ? res[0].data() : {};
        var c = res[1] && res[1].exists() ? res[1].data() : {};
        state.isAdmin = u.role === 'admin';
        state.hidden = Core.normalizeHidden(c.hidden);
        if (Core.classById(u.classId) && state.hidden.indexOf(u.classId) < 0) state.classId = u.classId;
        if (Array.isArray(u.courses)) state.courses = u.courses.filter(function (id) {
          return Core.courseById(id) && state.hidden.indexOf(id) < 0;
        }).slice(0, Core.MAX_COURSES);
        draw();
      });
    }).catch(function () {
      container.innerHTML = '<div id="sjsu"><p>সংযোগে সমস্যা। আবার চেষ্টা করুন।</p></div>';
    });

    function draw() {
      var classes = Core.visibleClasses(state.hidden).map(function (c) {
        return '<button class="opt" type="button" aria-pressed="' + (state.classId === c.id) + '" data-c="' + c.id + '">' + esc(c.label) + '</button>';
      }).join('');
      var courses = Core.visibleCourses(state.hidden).map(function (c) {
        return '<button class="opt" type="button" aria-pressed="' + (state.courses.indexOf(c.id) >= 0) + '" data-k="' + c.id + '" style="text-align:left">' + esc(c.label) + '</button>';
      }).join('');
      var ok = Core.validateSelection({ classId: state.classId, courses: state.courses }).ok;
      var admin = '';
      if (state.isAdmin) {
        admin = '<div class="sec adm"><h2>⚙️ অ্যাডমিন: দেখানো / লুকানো</h2><p>টিক দিলে স্টুডেন্টদের কাছে দেখাবে।</p>' +
          Core.CLASSES.map(function (c) { return tog('c', c.id, c.label); }).join('') +
          Core.COURSES.map(function (c) { return tog('k', c.id, c.label); }).join('') +
          '<button class="btn" type="button" id="sjsu-cat" style="margin-top:10px">সেভ করো (অ্যাডমিন)</button></div>';
      }
      container.innerHTML = '<div id="sjsu">' +
        '<div class="sec"><h2>তুমি কোন ক্লাসে পড়ো?</h2><p>একটি ক্লাস বেছে নাও।</p><div class="grid">' + classes + '</div></div>' +
        '<div class="sec"><h2>কোন কোর্স করতে চাও?</h2><p>ঐচ্ছিক। সর্বোচ্চ ' + Core.MAX_COURSES + 'টি কোর্স একসাথে।</p><div class="list">' + courses + '</div>' +
        '<div class="note" role="status" aria-live="polite">' + esc(state.warn) + '</div></div>' +
        '<button class="btn" type="button" id="sjsu-save" ' + (ok && state.classId && !state.saving ? '' : 'disabled') + '>' +
        (state.saving ? 'সেভ হচ্ছে…' : 'সেভ করে এগিয়ে যাও') + '</button>' + admin + '</div>';
      bind();
    }

    function tog(kind, id, label) {
      var on = state.hidden.indexOf(id) < 0;
      return '<label style="display:flex;align-items:center;gap:8px;padding:6px 0;font-size:14px">' +
        '<input type="checkbox" data-t="' + kind + id + '" ' + (on ? 'checked' : '') + '> ' + esc(label) + (on ? '' : ' <small style="color:#b15b00">(লুকানো)</small>') + '</label>';
    }

    function bind() {
      container.querySelectorAll('[data-c]').forEach(function (b) { b.onclick = function () { state.classId = b.getAttribute('data-c'); state.warn = ''; draw(); }; });
      container.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () {
        var r = Core.toggleCourse(state.courses, b.getAttribute('data-k'));
        state.courses = r.courses; state.warn = r.error ? Core.ERROR_TEXT[r.error] : ''; draw();
      }; });
      var save = container.querySelector('#sjsu-save'); if (save) save.onclick = doSave;
      var cat = container.querySelector('#sjsu-cat'); if (cat) cat.onclick = saveCatalog;
    }

    function doSave() {
      var v = Core.validateSelection({ classId: state.classId, courses: state.courses });
      if (!v.ok) { state.warn = Core.ERROR_TEXT[v.errors[0]]; draw(); return; }
      state.saving = true; draw();
      window.sjhLoad().then(function (ctx) {
        return ctx.f.setDoc(ctx.f.doc(ctx.db, 'users', ctx.user.uid), {
          classId: state.classId, courses: state.courses,
          setupAt: ctx.f.serverTimestamp(), updatedAt: ctx.f.serverTimestamp()
        }, { merge: true });
      }).then(function () {
        state.saving = false;
        if (typeof opts.onDone === 'function') opts.onDone({ classId: state.classId, courses: state.courses.slice() });
      }).catch(function (e) {
        state.saving = false;
        state.warn = (e && e.code === 'permission-denied')
          ? 'সেভ হয়নি: অনুমতি নেই। Firestore Rules আপডেট করা আছে কিনা দেখুন।'
          : 'সেভ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।';
        draw();
      });
    }

    function saveCatalog() {
      var hidden = [];
      container.querySelectorAll('[data-t]').forEach(function (cb) {
        if (!cb.checked) hidden.push(cb.getAttribute('data-t').slice(1));
      });
      window.sjhLoad().then(function (ctx) {
        return ctx.f.setDoc(ctx.f.doc(ctx.db, 'settings', 'catalog'), {
          hidden: Core.normalizeHidden(hidden), updatedAt: ctx.f.serverTimestamp()
        }, { merge: true });
      }).then(function () {
        state.hidden = Core.normalizeHidden(hidden);
        state.warn = 'সেভ হয়েছে। স্টুডেন্টরা এখন থেকে নতুন তালিকা দেখবে।';
        draw();
      }).catch(function () { state.warn = 'সেভ হয়নি। অনুমতি বা সংযোগ দেখুন।'; draw(); });
    }
  }

  window.SJSetup = { mount: mount };
})();
