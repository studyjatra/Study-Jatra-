/* Study Jatra — ক্লাস ও কোর্স বাছাই।
 * ১) #/classes ঠিকানায় খুললে বাছাই পাতা দেখায়।
 * ২) লগইন করা স্টুডেন্ট যার ক্লাস এখনো বাছা হয়নি, তাকে নিজে থেকে বাছাই পাতা দেখায়।
 * অ্যাডমিন এটি দেখবে না। পুরোনো #/setup পাতার সঙ্গে কোনো সংঘর্ষ নেই। */
(function () {
  'use strict';

  function overlay() {
    var box = document.getElementById('sj-setup-overlay');
    if (!box) {
      box = document.createElement('div');
      box.id = 'sj-setup-overlay';
      box.style.cssText = 'position:fixed;inset:0;z-index:9999;background:#f3f5fb;overflow:auto';
      document.body.appendChild(box);
    }
    box.style.display = 'block';
    ensureClose(box);
    return box;
  }

  // পাতা আটকে গেলেও সাইট ব্যবহারের জন্য বন্ধ করার বোতাম (সবসময় দেখা যাবে)
  function ensureClose(box) {
    var old = document.getElementById('sj-setup-close');
    if (old) { old.style.display = 'block'; return; }
    var b = document.createElement('button');
    b.id = 'sj-setup-close';
    b.type = 'button';
    b.textContent = '✕ বন্ধ করো';
    b.style.cssText = 'position:fixed;top:12px;right:12px;z-index:10000;padding:10px 14px;border:0;border-radius:12px;background:#17215E;color:#fff;font-size:14px;font-weight:700;cursor:pointer';
    b.onclick = function () { box.style.display = 'none'; b.style.display = 'none'; };
    document.body.appendChild(b);
  }

  function openPicker() {
    if (!window.SJSetup) return;
    window.SJSetup.mount(overlay(), {
      onDone: function () { location.hash = '#/'; location.reload(); }
    });
  }

  // ১) হ্যাশ দিয়ে খোলা
  function onHash() { if (location.hash === '#/classes') openPicker(); }
  window.addEventListener('hashchange', onHash);

  // ২) নতুন স্টুডেন্টের জন্য স্বয়ংক্রিয়ভাবে
  function autoGate() {
    if (!window.sjhLoad) return;
    window.sjhLoad().then(function (ctx) {
      if (!ctx || !ctx.user || !ctx.user.emailVerified) return;
      return ctx.f.getDoc(ctx.f.doc(ctx.db, 'users', ctx.user.uid)).then(function (snap) {
        var d = snap.exists() ? snap.data() : {};
        if (d.role === 'admin' || d.role === 'teacher') return;
        if (!d.classId) openPicker();
      });
    }).catch(function () { /* নেটওয়ার্ক/অনুমতি সমস্যা হলে কিছু দেখাবে না */ });
  }

  function start() { onHash(); autoGate(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
