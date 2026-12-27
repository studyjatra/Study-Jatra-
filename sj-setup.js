/*! sj-setup.js — class & course picker (depends on sj-core.js and window.sjhLoad).
 *  Mount: SJSetup.mount(container, { onDone }) */
(function () {
  'use strict';
  const Core = window.SJCore;
  if (!Core) { console.error('[sj-setup] sj-core.js must load first'); return; }

  const CSS = `
  .sjsu{font-family:'Hind Siliguri',system-ui,sans-serif;max-width:560px;margin:0 auto;padding:16px;color:#1b2340}
  .sjsu h2{font-size:20px;margin:8px 0 4px}.sjsu p{font-size:13px;color:#667;margin:0 0 12px}
  .sjsu .sec{background:#fff;border-radius:18px;padding:14px;box-shadow:0 6px 18px rgba(20,30,70,.10);margin-bottom:12px}
  .sjsu .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
  .sjsu .opt{border:2px solid #dfe3f0;border-radius:14px;padding:12px 6px;font-size:14px;text-align:center;background:#f7f8fc;cursor:pointer;min-height:44px}
  .sjsu .opt[aria-pressed=true]{border-color:#2d4fd6;background:#e9eeff;color:#1d3aa8;font-weight:700}
  .sjsu .opt:focus-visible{outline:3px solid #f5b400;outline-offset:2px}
  .sjsu .list{display:flex;flex-direction:column;gap:8px}
  .sjsu .row{display:flex;align-items:center;gap:10px}
  .sjsu .note{font-size:12px;color:#b15b00;min-height:18px;margin-top:8px}
  .sjsu .btn{width:100%;padding:14px;border:none;border-radius:14px;background:#2d4fd6;color:#fff;font-size:16px;font-weight:700;cursor:pointer;min-height:48px}
  .sjsu .btn:disabled{background:#c7cde0;cursor:not-allowed}
  @media (max-width:360px){.sjsu .grid{grid-template-columns:repeat(2,1fr)}}`;

  function injectCss() {
    if (document.getElementById('sj-setup-css')) return;
    const s = document.createElement('style'); s.id = 'sj-setup-css'; s.textContent = CSS;
    document.head.appendChild(s);
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  async function mount(container, opts) {
    opts = opts || {};
    injectCss();
    const state = { classId: null, courses: [], warn: '', saving: false };
    container.innerHTML = '<div class="sjsu"><p>লোড হচ্ছে…</p></div>';

    let ctx;
    try { ctx = await window.sjhLoad(); } catch (e) { container.innerHTML = '<div class="sjsu"><p>সংযোগে সমস্যা। আবার চেষ্টা করুন।</p></div>'; return; }
    if (!ctx || !ctx.user) { container.innerHTML = '<div class="sjsu"><p>আগে লগইন করুন।</p></div>'; return; }
    const { db, user, f } = ctx;
    const ref = f.doc(db, 'users', user.uid);

    try {
      const snap = await f.getDoc(ref);
      const d = snap.exists() ? snap.data() : {};
      if (Core.classById(d.classId)) state.classId = d.classId;
      if (Array.isArray(d.courses)) state.courses = d.courses.filter(id => Core.courseById(id)).slice(0, Core.MAX_COURSES);
    } catch (e) { /* first-time user: start empty */ }

    function draw() {
      const classes = Core.CLASSES.map(c =>
        `<button class="opt" type="button" aria-pressed="${state.classId === c.id}" data-c="${c.id}">${esc(c.label)}</button>`).join('');
      const courses = Core.COURSES.map(c =>
        `<button class="row opt" type="button" aria-pressed="${state.courses.includes(c.id)}" data-k="${c.id}" style="text-align:left">${esc(c.label)}</button>`).join('');
      const ok = Core.validateSelection({ classId: state.classId, courses: state.courses }).ok;
      container.innerHTML = `<div class="sjsu">
        <div class="sec"><h2>তুমি কোন ক্লাসে পড়ো?</h2><p>একটি ক্লাস বেছে নাও।</p><div class="grid">${classes}</div></div>
        <div class="sec"><h2>কোন কোর্স করতে চাও?</h2><p>ঐচ্ছিক। সর্বোচ্চ ${Core.MAX_COURSES}টি কোর্স একসাথে নেওয়া যাবে।</p><div class="list">${courses}</div>
          <div class="note" role="status" aria-live="polite">${esc(state.warn)}</div></div>
        <button class="btn" type="button" id="sjsu-save" ${ok && state.classId && !state.saving ? '' : 'disabled'}>${state.saving ? 'সেভ হচ্ছে…' : 'সেভ করে এগিয়ে যাও'}</button>
      </div>`;
      container.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { state.classId = b.dataset.c; state.warn = ''; draw(); });
      container.querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
        const r = Core.toggleCourse(state.courses, b.dataset.k);
        state.courses = r.courses;
        state.warn = r.error ? Core.ERROR_TEXT[r.error] : '';
        draw();
      });
      const save = container.querySelector('#sjsu-save');
      if (save) save.onclick = doSave;
    }

    async function doSave() {
      const v = Core.validateSelection({ classId: state.classId, courses: state.courses });
      if (!v.ok) { state.warn = Core.ERROR_TEXT[v.errors[0]]; draw(); return; }
      state.saving = true; draw();
      try {
        // Only the student's own profile fields; merge so nothing else is touched.
        await f.setDoc(ref, {
          classId: state.classId,
          courses: state.courses,
          setupAt: f.serverTimestamp(),
          updatedAt: f.serverTimestamp(),
        }, { merge: true });
        state.saving = false;
        if (typeof opts.onDone === 'function') opts.onDone({ classId: state.classId, courses: state.courses.slice() });
      } catch (e) {
        state.saving = false;
        state.warn = (e && e.code === 'permission-denied')
          ? 'সেভ হয়নি: অনুমতি নেই। Firestore Rules আপডেট করা আছে কিনা দেখুন।'
          : 'সেভ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।';
        draw();
      }
    }
    draw();
  }

  window.SJSetup = { mount };
})();
