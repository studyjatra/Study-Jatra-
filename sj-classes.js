/* Study Jatra — ক্লাস তালিকার নতুন লেআউট
 * প্রতিটি ক্লাসের জন্য পাশাপাশি দুটি কার্ড: ক্লাসের ভিডিও কার্ড + সেই ক্লাসের PDF কার্ড।
 * index.html-এর renderLearnCore() এটি ডাকে এবং সাইটের নিজের ডেটা (chapters / lessons) পাঠায়।
 * এই ফাইল না থাকলে বা কোনো ভুল হলে সাইট আগের লেআউটই দেখাবে।
 */
(function () {
  "use strict";

  var BN = "০১২৩৪৫৬৭৮৯";
  function D(n) { return String(n == null ? "" : n).replace(/\d/g, function (d) { return BN[d]; }); }
  function yid(u) {
    var m = String(u || "").match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/);
    return m ? m[1] : "";
  }
  function okUrl(u) { return /^https?:\/\//.test(u || ""); }
  function okImg(u) { return okUrl(u) || /^data:image\//.test(u || "") ? u : ""; }

  var CSS =
    ".sjc-wrap{max-width:900px;margin:0 auto;display:flex;flex-direction:column;gap:18px;padding:6px 0 30px}" +
    ".sjc-chap{padding:16px}" +
    ".sjc-ch{font-size:18px;margin:0 0 12px}" +
    ".sjc-row{margin-bottom:18px}" +
    ".sjc-name{font-weight:700;margin:0 0 8px}" +
    ".sjc-pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}" +
    ".sjc-card{position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;text-decoration:none;background:linear-gradient(140deg,#0B1E4F,#2347E6 75%,#0E8F8E);background-size:cover;background-position:center;box-shadow:0 12px 24px -16px rgba(11,30,79,.6);transition:transform .2s}" +
    ".sjc-card:hover{transform:translateY(-2px)}" +
    ".sjc-vid a,.sjc-vid button{position:absolute;inset:0;width:100%;height:100%;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.35);color:#fff;border:0;text-decoration:none;font-weight:700;font-size:15px;border-radius:inherit;cursor:pointer}" +
    ".sjc-pdf{background:linear-gradient(140deg,#7C2D12,#EA580C 60%,#FB923C)}" +
    ".sjc-pdf.off{background:linear-gradient(140deg,#475569,#94A3B8);cursor:default}" +
    ".sjc-pdf .pi{font-weight:800;font-size:22px;letter-spacing:1px}" +
    ".sjc-cap{font-weight:700;font-size:13px;background:rgba(0,0,0,.35);padding:2px 10px;border-radius:999px;margin-top:4px;text-align:center}" +
    ".sjc-lock{font-size:13px;font-weight:600;position:relative;text-align:center;padding:8px}" +
    ".sjc-act{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}" +
    "@media(max-width:480px){.sjc-pair{gap:10px}}";

  function addCss() {
    if (document.getElementById("sjc-css")) return;
    var s = document.createElement("style");
    s.id = "sjc-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  /*
   * c = {
   *   chapters, lang, bnL, openOK, esc, lessonLinkHtml, qn(ch),
   *   noChapters, lockedLbl, pdfMissing, practiceLbl
   * }
   */
  function render(c) {
    addCss();
    var esc = c.esc;
    var chapters = c.chapters || [];
    if (!chapters.length) return '<p class="empty">' + esc(c.noChapters) + "</p>";

    var out = chapters.map(function (ch) {
      var title = ch[c.lang] || ch.bn || "";
      var lessons = ch.lessons || [];
      var qn = c.qn ? c.qn(ch) : 0;

      var chapterPdf = "";
      if (ch.pdf && okUrl(ch.pdf) && c.openOK) {
        chapterPdf =
          '<a class="sjc-card sjc-pdf" style="aspect-ratio:auto;height:64px;flex-direction:row;gap:10px;margin-bottom:14px" href="' + esc(ch.pdf) +
          '" target="_blank" rel="noopener noreferrer"><span class="pi">PDF</span><span class="sjc-cap">' + esc(title) + "</span></a>";
      }

      var rows = lessons.length
        ? lessons.map(function (x, i) {
            var no = i + 1;
            var y = yid(x.url);
            var img = okImg(x.img) || okImg(x.thumb) || (y ? "https://i.ytimg.com/vi/" + y + "/mqdefault.jpg" : "");

            var link = x.url && c.openOK ? c.lessonLinkHtml(x.url, (c.bnL ? "ক্লাস " + D(no) : "Class " + no)) : "";
            var locked = !c.openOK ? '<span class="sjc-lock">' + esc(c.lockedLbl) + "</span>" : "";
            var vidStyle = img ? ' style="background-image:url(\'' + esc(img) + "')\"" : "";
            var vid = '<div class="sjc-card sjc-vid"' + vidStyle + ">" + (link || locked || "") + "</div>";

            var pdf = x.pdf && okUrl(x.pdf) && c.openOK
              ? '<a class="sjc-card sjc-pdf" href="' + esc(x.pdf) + '" target="_blank" rel="noopener noreferrer">' +
                  '<span class="pi">PDF</span><span class="sjc-cap">' + (c.bnL ? "ক্লাস " + D(no) + " নোট" : "Class " + no + " notes") + "</span></a>"
              : '<div class="sjc-card sjc-pdf off"><span class="pi">PDF</span><span class="sjc-cap">' + esc(c.pdfMissing) + "</span></div>";

            var quiz = x.assess && c.openOK
              ? '<div class="sjc-act"><button class="btn btn-mini btn-primary" type="button" data-lquiz="' + esc(x.id) +
                '" data-lch="' + esc(ch.bn) + '">' + (c.bnL ? "কুইজ" : "Quiz") + "</button></div>"
              : "";

            return '<div class="sjc-row"><p class="sjc-name">' + esc(x.title) + '</p><div class="sjc-pair">' + vid + pdf + "</div>" + quiz + "</div>";
          }).join("")
        : '<p class="hint">' + (c.bnL ? "এই অধ্যায়ের ক্লাস এখনো যোগ হয়নি।" : "No classes yet.") + "</p>";

      var actions =
        '<div class="sjc-act"><button class="btn btn-mini" type="button" data-lessons="' + esc(ch.bn) + '">' +
        (c.bnL ? "সব ক্লাস ও পরীক্ষা" : "All classes & tests") + "</button>" +
        (qn ? '<button class="btn btn-mini" type="button" data-practice="' + esc(ch.bn) + '">' + esc(c.practiceLbl) + " (" + D(qn) + ")</button>" : "") +
        "</div>";

      return '<div class="card sjc-chap"><h3 class="sjc-ch">' + esc(title) + "</h3>" + chapterPdf + rows + actions + "</div>";
    });

    return '<div class="sjc-wrap">' + out.join("") + "</div>";
  }

  window.SJClassUI = { render: render };
})();
