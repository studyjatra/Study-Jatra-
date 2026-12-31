/* sj-ui.js — Study Jatra header brand fix
   Shows "Study Jatra" (English) on top and "স্টাডি যাত্রা" (Bangla) below.
   Removes the "v12" tag from the public header. Changes only the header text. */
(function () {
  function fixBrand() {
    var brand = document.querySelector('nav.top a.brand');
    if (!brand) return;
    var spans = brand.querySelectorAll(':scope > span');
    var text = spans[spans.length - 1];
    if (!text) return;
    text.innerHTML =
      '<span style="display:block;font-weight:800;font-size:1.05rem;line-height:1.15;letter-spacing:.2px">Study Jatra</span>' +
      '<small style="display:block;font-size:.85rem;opacity:.85;line-height:1.2">স্টাডি যাত্রা</small>';
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fixBrand);
  } else {
    fixBrand();
  }
})();
