/* Study Jatra — ক্লাস তালিকার নতুন লেআউট + একসাথে ক্লাস আপলোড
 * ১) প্রতিটি ক্লাস: পাশাপাশি দুটি কার্ড — ভিডিও কার্ড + সেই ক্লাসের PDF কার্ড।
 * ২) এডমিন: "একসাথে ক্লাস আপলোড" উইন্ডো — টেবিলে অনেক সারি অথবা লাইন পেস্ট করে একবারে সেভ।
 * index.html-এর renderLessons() এটি ডাকে। এই ফাইল না থাকলে পুরনো লেআউটই চলবে।
 */
(function () {
  "use strict";

  var BN = "০১২৩৪৫৬৭৮৯";
  var onBulkSave = null;

  function D(n) { return String(n == null ? "" : n).replace(/\d/g, function (d) { return BN[d]; }); }
  function okUrl(u) { return /^https:\/\//.test(String(u || "").trim()); }
  function isHttpOrEmpty(u) { u = String(u || "").trim(); return !u || okUrl(u); }

  /* ---------- CSS ---------- */
  var CSS =
    ".sjc-wrap{max-width:900px;margin:0 auto;display:flex;flex-direction:column;gap:16px;padding:6px 0 30px}" +
    ".sjc-top{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap}" +
    ".sjc-row{padding:16px;border-radius:20px}" +
    ".sjc-name{font-weight:700;margin:0 0 10px;font-size:16px}" +
    ".sjc-pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}" +
    ".sjc-card{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-decoration:none;background:linear-gradient(140deg,#0B1E4F,#2347E6 75%,#0E8F8E);box-shadow:0 12px 24px -16px rgba(11,30,79,.6);transition:transform .2s}" +
    ".sjc-card:hover{transform:translateY(-2px)}" +
    ".sjc-vid a,.sjc-vid button{position:absolute;inset:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);color:#fff;border:0;text-decoration:none;font-weight:700;font-size:15px;border-radius:inherit;cursor:pointer}" +
    ".sjc-pdf{background:linear-gradient(140deg,#7C2D12,#EA580C 60%,#FB923C)}" +
    ".sjc-pdf.off{background:linear-gradient(140deg,#475569,#94A3B8);cursor:default}" +
    ".sjc-pdf .pi{font-weight:800;font-size:22px;letter-spacing:1px}" +
    ".sjc-cap{font-weight:700;font-size:13px;background:rgba(0,0,0,.35);padding:2px 10px;border-radius:999px;margin-top:4px;text-align:center}" +
    ".sjc-lock{font-size:13px;font-weight:600;text-align:center;padding:8px}" +
    ".sjc-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}" +
    ".sjb-back{position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:14px;z-index:400}" +
    ".sjb-box{width:100%;max-width:880px;max-height:92vh;overflow:auto;background:#fff;color:#0F172A;border-radius:22px;padding:18px;box-shadow:0 30px 60px rgba(0,0,0,.3)}" +
    ".sjb-box h3{margin:0 0 6px;font-size:18px}" +
    ".sjb-hint{font-size:13px;color:#64748B;margin:0 0 12px}" +
    ".sjb-table{width:100%;border-collapse:collapse;font-size:14px}" +
    ".sjb-table th{text-align:left;font-size:12px;color:#64748B;padding:6px}" +
    ".sjb-table td{padding:4px}" +
    ".sjb-table input{width:100%;height:38px;border-radius:10px;border:1px solid #CBD5E1;padding:0 10px;font-size:14px}" +
    ".sjb-paste{width:100%;min-height:110px;border-radius:12px;border:1px solid #CBD5E1;padding:10px;font-size:14px;margin-top:12px}" +
    ".sjb-err{color:#DC2626;font-size:13px;margin-top:8px;min-height:18px}" +
    ".sjb-foot{display:flex;justify-content:flex-end;gap:8px;margin-top:10px;flex-wrap:wrap}" +
    ".sjb-btn{padding:9px 14px;border-radius:12px;font-weight:700;font-size:13px;border:0;cursor:pointer}" +
    ".sjb-pri{background:#2347E6;color:#fff}.sjb-sec{background:#F2F5FB;color:#0F172A}" +
    "@media(max-width:480px){.sjc-pair{gap:10px}}";

  function addCss() {
    if (document.getElementById("sjc-css")) return;
    var s = document.createElement("style");
    s.id = "sjc-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /* ---------- একটি ক্লাসের সারি ---------- */
  function lessonRow(x, i, c) {
    var no = i + 1;
    var link = x.url && c.openOK ? c.lessonLinkHtml(x.url, c.bnL ? "ক্লাস " + D(no) : "Class " + no) : "";
    var locked = !c.openOK ? '<span class="sjc-lock">' + c.esc(c.bnL ? "ইনরোল বা বিষয় নির্বাচন দরকার" : "Enrolment needed") + "</span>" : "";
    var noLink = c.openOK && !x.url ? '<span class="sjc-lock">' + c.esc(c.bnL ? "ভিডিও যোগ হয়নি" : "No video") + "</span>" : "";
    var vid = '<div class="sjc-card sjc-vid">' + (link || locked || noLink) + "</div>";

    var pdf = x.pdf && okUrl(x.pdf) && c.openOK
      ? '<a class="sjc-card sjc-pdf" href="' + c.esc(x.pdf) + '" target="_blank" rel="noopener noreferrer"><span class="pi">PDF</span><span class="sjc-cap">' +
        (c.bnL ? "ক্লাস " + D(no) + " নোট" : "Class " + no + " notes") + "</span></a>"
      : '<div class="sjc-card sjc-pdf off"><span class="pi">PDF</span><span class="sjc-cap">' +
        c.esc(c.bnL ? "PDF এখনো যুক্ত হয়নি" : "No PDF yet") + "</span></div>";

    var test = x.assess && c.openOK
      ? '<button class="btn btn-mini btn-primary" type="button" data-lassess="' + c.esc(x.id) + '">' +
        (x.assess.type === "cq" ? (c.bnL ? "লিখিত পরীক্ষা" : "Written exam") : (c.bnL ? "কুইজ / এক্সাম" : "Quiz / exam")) + "</button>"
      : "";

    var admin = c.isAdmin
      ? '<div class="sjc-act">' +
          '<button class="pbtn" type="button" data-lact="les-info" data-id="' + c.esc(x.id) + '">' + (c.bnL ? "তথ্য বদলাও" : "Edit") + "</button>" +
          '<button class="pbtn" type="button" data-lact="les-assess" data-id="' + c.esc(x.id) + '">' + (c.bnL ? "কুইজ/পরীক্ষা সেট" : "Set quiz") + "</button>" +
          '<button class="pbtn" type="button" data-lact="les-del" data-id="' + c.esc(x.id) + '">' + (c.bnL ? "মুছো" : "Delete") + "</button>" +
        "</div>"
      : "";

    return '<div class="card sjc-row"><p class="sjc-name">' + c.esc(x.title || "") + '</p><div class="sjc-pair">' + vid + pdf + "</div>" +
      (test ? '<div class="sjc-act">' + test + "</div>" : "") + admin + "</div>";
  }

  /* ---------- পুরো তালিকা ---------- */
  function renderLessons(c) {
    addCss();
    onBulkSave = c.onBulkSave || null;
    var lessons = c.lessons || [];
    var top = c.isAdmin
      ? '<div class="sjc-top"><button class="btn btn-mini btn-primary" type="button" data-sjbulk="1">' +
        (c.bnL ? "একসাথে অনেক ক্লাস আপলোড" : "Bulk upload classes") + "</button></div>"
      : "";
    var body = lessons.length
      ? lessons.map(function (x, i) { return lessonRow(x, i, c); }).join("")
      : '<p class="empty">' + c.esc(c.bnL ? "এই অধ্যায়ে ক্লাস এখনো যোগ হয়নি।" : "No lessons yet.") + "</p>";
    return '<div class="sjc-wrap">' + top + body + "</div>";
  }

  /* ---------- একসাথে আপলোড উইন্ডো ---------- */
  var ROWS_START = 6;
  function tr(i, v) {
    v = v || {};
    return '<tr><td><input data-f="title" placeholder="ক্লাসের নাম" value="' + esc(v.title) + '"></td>' +
      '<td><input data-f="topics" placeholder="টপিক" value="' + esc(v.topics) + '"></td>' +
      '<td><input data-f="url" placeholder="https://... ভিডিও" value="' + esc(v.url) + '"></td>' +
      '<td><input data-f="pdf" placeholder="https://... PDF" value="' + esc(v.pdf) + '"></td></tr>';
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function openBulk() {
    if (!onBulkSave) return;
    var back = document.createElement("div");
    back.className = "sjb-back";
    var rows = "";
    for (var i = 0; i < ROWS_START; i++) rows += tr(i);
    back.innerHTML =
      '<div class="sjb-box" role="dialog" aria-modal="true">' +
        "<h3>একসাথে ক্লাস আপলোড</h3>" +
        '<p class="sjb-hint">নিচের টেবিলে প্রতি সারিতে একটি ক্লাস লিখুন। ভিডিও ও PDF লিংক https:// দিয়ে শুরু হতে হবে। চাইলে নিচের বক্সে অনেক লাইন একসাথে পেস্ট করতে পারেন: <b>নাম | টপিক | ভিডিও লিংক | PDF লিংক</b></p>' +
        '<table class="sjb-table"><thead><tr><th>ক্লাসের নাম</th><th>টপিক</th><th>ভিডিও লিংক</th><th>PDF লিংক</th></tr></thead><tbody id="sjbRows">' + rows + "</tbody></table>" +
        '<div class="sjb-foot" style="justify-content:flex-start"><button class="sjb-btn sjb-sec" type="button" id="sjbMore">+ আরো সারি</button></div>' +
        '<textarea class="sjb-paste" id="sjbPaste" placeholder="এখানে অনেক লাইন পেস্ট করুন। প্রতি লাইনে: ক্লাসের নাম | টপিক | ভিডিও লিংক | PDF লিংক"></textarea>' +
        '<div class="sjb-foot" style="justify-content:flex-start"><button class="sjb-btn sjb-sec" type="button" id="sjbAddPaste">পেস্ট থেকে যোগ করুন</button></div>' +
        '<p class="sjb-err" id="sjbErr"></p>' +
        '<div class="sjb-foot"><button class="sjb-btn sjb-sec" type="button" id="sjbCancel">বাতিল</button><button class="sjb-btn sjb-pri" type="button" id="sjbSave">সব ক্লাস একসাথে সেভ করুন</button></div>' +
      "</div>";
    document.body.appendChild(back);

    function close() { back.remove(); }
    function err(m) { back.querySelector("#sjbErr").textContent = m; }
    function readRows() {
      return Array.prototype.map.call(back.querySelectorAll("#sjbRows tr"), function (row) {
        function g(f) { return (row.querySelector('[data-f="' + f + '"]').value || "").trim(); }
        return { title: g("title"), topics: g("topics"), url: g("url"), pdf: g("pdf") };
      }).filter(function (r) { return r.title || r.url || r.pdf; });
    }

    back.querySelector("#sjbCancel").addEventListener("click", close);
    back.addEventListener("click", function (e) { if (e.target === back) close(); });
    back.querySelector("#sjbMore").addEventListener("click", function () {
      back.querySelector("#sjbRows").insertAdjacentHTML("beforeend", tr(0));
    });
    back.querySelector("#sjbAddPaste").addEventListener("click", function () {
      var lines = back.querySelector("#sjbPaste").value.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      if (!lines.length) return err("বক্সে কোনো লাইন নেই।");
      var body = back.querySelector("#sjbRows");
      lines.forEach(function (l) {
        var p = l.split("|").map(function (x) { return x.trim(); });
        body.insertAdjacentHTML("beforeend", tr(0, { title: p[0] || "", topics: p[1] || "", url: p[2] || "", pdf: p[3] || "" }));
      });
      back.querySelector("#sjbPaste").value = "";
      err("");
    });
    back.querySelector("#sjbSave").addEventListener("click", function () {
      var rows = readRows();
      if (!rows.length) return err("অন্তত একটি ক্লাসের নাম লিখুন।");
      for (var i = 0; i < rows.length; i++) {
        if (!rows[i].title) return err("সারি " + D(i + 1) + ": ক্লাসের নাম লিখুন।");
        if (!isHttpOrEmpty(rows[i].url)) return err("সারি " + D(i + 1) + ": ভিডিও লিংক https:// দিয়ে শুরু হতে হবে।");
        if (!isHttpOrEmpty(rows[i].pdf)) return err("সারি " + D(i + 1) + ": PDF লিংক https:// দিয়ে শুরু হতে হবে।");
      }
      onBulkSave(rows);
      close();
    });
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-sjbulk]")) openBulk();
  });

  window.SJClassUI = { renderLessons: renderLessons };
})();
