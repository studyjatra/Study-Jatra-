/* Study Jatra — ছোট ডিসপ্লে ফিক্স (মূল ফাইল না বদলে, শুধু চেহারা):
 *  ১) অ্যাক্সেস ম্যানেজারে নাম দেখা (সাদা লেখা ঠিক করা)
 *  ২) প্রশ্নব্যাংকের নির্দেশনা বার্তা: ঢেকে না রেখে ছোট, পরিষ্কার কার্ড হিসেবে নিচে */
(function () {
  var s = document.createElement("style");
  s.id = "sj-fixes-css";
  s.textContent =
    "#sjacc .ac-u, #sjacc .ac-u b { color:#111827 } #sjacc .ac-u b { font-size:1rem }" +
    ".sjq-hint{position:fixed!important;left:12px!important;right:12px!important;bottom:98px!important;" +
    "top:auto!important;max-width:none!important;width:auto!important;z-index:700!important;" +
    "padding:10px 14px!important;border-radius:14px!important;font-size:13px!important;line-height:1.5!important;" +
    "background:linear-gradient(135deg,#17215E,#2D4FD6)!important;color:#fff!important;" +
    "box-shadow:0 8px 20px rgba(23,33,94,.35)!important;text-align:left!important}";
  document.head.appendChild(s);

  // নির্দেশনা বার্তাটি খুঁজে সেটিকে .sjq-hint ক্লাস দেয়
  function tagHint() {
    var els = document.querySelectorAll("body *");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.children.length === 0 && el.textContent && el.textContent.indexOf("ওপর থেকে বোর্ড") >= 0) {
        var box = el.closest("div,p,section") || el;
        if (box && box.id !== "app") box.classList.add("sjq-hint");
        return;
      }
    }
  }
  var mo = new MutationObserver(tagHint);
  mo.observe(document.body, { childList: true, subtree: true });
  tagHint();
})();
