/* Study Jatra — ক্লাস তালিকার নতুন লেআউট
 * প্রতিটি ক্লাসের জন্য পাশাপাশি দুটি কার্ড: ক্লাসের ভিডিও কার্ড + সেই ক্লাসের PDF কার্ড।
 * এটি নতুন ফাইল। sj-learn.js বদলায় না। index.html-এ একটি লাইন যোগ করলেই চলবে।
 * ডেটা সাইটের আসল Firestore থেকে আসে: courses/{কোর্স}/lessons
 */
(function () {
  "use strict";

  var FS = "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
  var AP = "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
  var BN = "০১২৩৪৫৬৭৮৯";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function D(n) { return String(n == null ? "" : n).replace(/\d/g, function (d) { return BN[d]; }); }
  function yid(u) {
    var m = String(u || "").match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    return m ? m[1] : "";
  }
  function okImg(x) {
    return /^https:\/\//.test(x || "") || /^data:image\/(jpeg|png|webp);base64,/.test(x || "") ? x : "";
  }

  /* ---- Firebase: সাইটের একই অ্যাপ ব্যবহার করা ---- */
  var ready = Promise.all([import(AP), import(FS)]).then(function (m) {
    var A = m[0], F = m[1];
    if (!A.getApps().length) throw new Error("firebase app নেই");
    return { F: F, db: F.getFirestore(A.getApp()) };
  });

  var cache = {};
  function lessons(cid) {
    if (cache[cid]) return cache[cid];
    cache[cid] = ready.then(function (L) {
      return L.F.getDocs(L.F.collection(L.db, "courses", cid, "lessons")).then(function (s) {
        return s.docs
          .map(function (d) { return Object.assign({ id: d.id, cid: cid, key: cid + "/" + d.id }, d.data()); })
          .filter(function (x) { return !x.archived; })
          .sort(function (a, b) { return (a.no || 0) - (b.no || 0); });
      });
    }).catch(function (e) { delete cache[cid]; throw e; });
    return cache[cid];
  }

  /* ---- কোন পেজে আছি: কোর্সের ক্লাস তালিকা (ভিডিও খোলা নেই) ---- */
  function route() {
    var m = location.hash.match(/^#\/learn\?(.*)$/);
    if (!m) return null;
    var q = new URLSearchParams(m[1]);
    if (!q.get("c") || q.get("ls")) return null;
    return { cid: q.get("c"), ch: q.get("ch") || "" };
  }

  /* ---- CSS ---- */
  var CSS =
    ".sjc-wrap{max-width:860px;margin:0 auto;display:flex;flex-direction:column;gap:18px;padding:6px 0 34px}" +
    ".sjc-ch{font-size:18px;margin:14px 2px 0;color:#0F172A}" +
    ".sjc-pair{display:grid;grid-template-columns:1fr 1fr;gap:16px}" +
    ".sjc-card{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-decoration:none;background:linear-gradient(140deg,#0B1E4F,#2347E6 75%,#0E8F8E);box-shadow:0 12px 24px -16px rgba(11,30,79,.6);transition:transform .2s}" +
    ".sjc-card:hover{transform:translateY(-2px)}" +
    ".sjc-card img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}" +
    ".sjc-card .n{position:relative;font-size:34px;font-weight:800;font-family:Inter,system-ui,sans-serif}" +
    ".sjc-card .cap{position:relative;font-weight:700;font-size:14px;background:rgba(0,0,0,.38);padding:2px 10px;border-radius:999px;margin-top:4px}" +
    ".sjc-card small{position:relative;font-size:12px;opacity:.92;margin-top:3px;max-width:90%;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".sjc-pdf{background:linear-gradient(140deg,#7C2D12,#EA580C 60%,#FB923C)}" +
    ".sjc-pdf.off{background:linear-gradient(140deg,#475569,#94A3B8);cursor:default}" +
    ".sjc-pdf .pi{position:relative;font-weight:800;font-size:24px;letter-spacing:1px}" +
    "@media(max-width:480px){.sjc-pair{gap:10px}.sjc-card .n{font-size:26px}}";
  function addCss() {
    if (document.getElementById("sjc-css")) return;
    var s = document.createElement("style");
    s.id = "sjc-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---- HTML ---- */
  function build(list, cid) {
    var out = [], last = null;
    list.forEach(function (x) {
      var ch = x.chapter || "";
      if (ch !== last && ch) out.push('<h3 class="sjc-ch">' + esc(ch) + "</h3>");
      last = ch;

      var y = yid(x.youtube);
      var img = okImg(x.img) || okImg(x.thumb) || (y ? "https://i.ytimg.com/vi/" + y + "/mqdefault.jpg" : "");
      var play = "#/learn?" + new URLSearchParams({ c: cid, ch: ch, ls: x.id, f: 1 }).toString();
      var pdf = /^https:\/\//.test(x.pdf || "") ? x.pdf : "";
      var name = x.title || x.topic || "";

      var vid =
        '<a class="sjc-card sjc-vid" href="' + esc(play) + '">' +
          (img ? '<img alt="" src="' + esc(img) + '">' : '<span class="n">' + D(x.no || "") + "</span>") +
          '<span class="cap">ক্লাস ' + D(x.no || "") + "</span>" +
          "<small>" + esc(name) + "</small>" +
        "</a>";

      var doc = pdf
        ? '<a class="sjc-card sjc-pdf" href="' + esc(pdf) + '" target="_blank" rel="noopener">' +
            '<span class="pi">PDF</span>' +
            '<span class="cap">ক্লাস ' + D(x.no || "") + " নোট</span>" +
            "<small>পড়তে চাপুন</small>" +
          "</a>"
        : '<div class="sjc-card sjc-pdf off">' +
            '<span class="pi">PDF</span>' +
            '<span class="cap">ক্লাস ' + D(x.no || "") + " নোট</span>" +
            "<small>এখনো যুক্ত হয়নি</small>" +
          "</div>";

      out.push('<div class="sjc-pair">' + vid + doc + "</div>");
    });
    return '<div class="sjc-wrap">' + out.join("") + "</div>";
  }

  /* ---- রেন্ডার: সাইট যখন পুরনো তালিকা আঁকে, তখন নতুন লেআউট বসাই ---- */
  var busy = false;
  function apply() {
    var box = document.querySelector("#sjln");
    var r = route();
    if (!box || !r) return;
    if (box.querySelector(".sjc-wrap")) return;   // ইতিমধ্যে নতুন লেআউট আছে
    if (busy) return;
    busy = true;
    addCss();
    var hashAtStart = location.hash;
    lessons(r.cid).then(function (list) {
      busy = false;
      if (location.hash !== hashAtStart) return;  // পেজ বদলে গেছে
      var b = document.querySelector("#sjln");
      if (!b || !list.length) return;
      b.innerHTML = build(list, r.cid);
    }).catch(function () { busy = false; });
  }

  var t = null;
  function schedule() { clearTimeout(t); t = setTimeout(apply, 120); }

  window.addEventListener("hashchange", schedule);
  document.addEventListener("DOMContentLoaded", function () {
    new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    schedule();
  });
})();
