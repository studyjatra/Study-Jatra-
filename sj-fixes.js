/* Study Jatra — ছোট ডিসপ্লে ফিক্স।
 * অ্যাক্সেস ম্যানেজারে ব্যবহারকারীর নাম বোতামের সাদা লেখার কারণে দেখা যেত না। */
(function () {
  var s = document.createElement("style");
  s.id = "sj-fixes-css";
  s.textContent = "#sjacc .ac-u, #sjacc .ac-u b { color:#111827 } #sjacc .ac-u b { font-size:1rem }";
  document.head.appendChild(s);
})();
