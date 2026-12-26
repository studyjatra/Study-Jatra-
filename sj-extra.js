/* Study Jatra — sj-extra.js
   1) PDF নোট: সাইট থেকে বের না হয়ে ভেতরে PDF দেখা + ডাউনলোড বাটন
   2) ❓ সাহায্য: ডান পাশের নিচে ভাঁজে থাকা সাহায্য ট্যাব */
(function () {
  if (window.__sjExtra) return; window.__sjExtra = 1;

  /* ===== এখানে আপনার যোগাযোগ তথ্য বসান (খালি রাখলে সেটি দেখানো হবে না) ===== */
  var HELP = {
    phone: "",      // যেমন: 01XXXXXXXXX
    whatsapp: "",   // যেমন: 8801XXXXXXXXX (শুধু সংখ্যা, + ছাড়া)
    email: "",      // যেমন: support@example.com
    messenger: ""   // Facebook Page লিংক
  };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var st = document.createElement("style");
  st.textContent =
    ".sjx-ov{position:fixed;inset:0;background:rgba(10,14,40,.55);z-index:9000;display:flex;align-items:flex-end;justify-content:center}" +
    ".sjx-sh{background:#fff;color:#141A3D;width:100%;max-width:900px;height:92vh;border-radius:20px 20px 0 0;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 -8px 30px rgba(20,30,90,.25);font-family:'Hind Siliguri',Inter,sans-serif}" +
    ".sjx-hd{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #DFE5F5}" +
    ".sjx-hd b{flex:1;font-size:1rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".sjx-btn{border:0;border-radius:12px;padding:10px 14px;min-height:44px;font-weight:600;font-size:.9rem;background:#3F4FE0;color:#fff;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center}" +
    ".sjx-btn.g{background:#EEF1FF;color:#3F4FE0}" +
    ".sjx-x{width:44px;height:44px;border-radius:12px;border:1px solid #DFE5F5;background:#fff;font-size:1.2rem;cursor:pointer}" +
    ".sjx-fr{flex:1;border:0;width:100%;background:#F3F6FD}" +
    ".sjx-msg{padding:24px;text-align:center;color:#5C6485}" +
    ".sjx-bd{padding:16px;overflow:auto}" +
    ".sjx-row{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}" +
    ".sjx-row a{flex:1 1 140px}" +
    ".sjx-bd details{border:1px solid #DFE5F5;border-radius:12px;padding:10px 12px;margin:8px 0}" +
    ".sjx-bd summary{font-weight:600;cursor:pointer;min-height:36px}" +
    "#sjx-help{position:fixed;right:0;bottom:110px;z-index:850;background:#3F4FE0;color:#fff;border:0;border-radius:14px 0 0 14px;padding:12px 8px;box-shadow:0 6px 18px rgba(20,30,90,.3);cursor:pointer;font-weight:700;font-size:.85rem;display:flex;flex-direction:column;align-items:center;gap:4px;min-width:52px}" +
    "#sjx-help span{writing-mode:vertical-rl}" +
    "@media (min-width:900px){#sjx-help{bottom:24px}}";
  document.head.appendChild(st);

  function overlay(html) {
    var ov = document.createElement("div");
    ov.className = "sjx-ov";
    ov.innerHTML = html;
    ov.addEventListener("click", function (e) { if (e.target === ov) ov.remove(); });
    document.body.appendChild(ov);
    var x = ov.querySelector(".sjx-x");
    if (x) x.onclick = function () { ov.remove(); };
    return ov;
  }

  /* ---------- 1) PDF viewer (সাইট থেকে বের না হয়ে) ---------- */
  function driveId(url) {
    var m = url.match(/\/d\/([\w-]+)/) || url.match(/[?&]id=([\w-]+)/);
    return m ? m[1] : "";
  }

  function openPdf(url, title) {
    var id = driveId(url);
    var preview = id ? "https://drive.google.com/file/d/" + id + "/preview" : url;
    var dl = id ? "https://drive.google.com/uc?export=download&id=" + id : url;
    var body = id
      ? '<iframe class="sjx-fr" src="' + esc(preview) + '" allow="autoplay" title="PDF"></iframe>'
      : '<div class="sjx-msg"><p>এই PDF সরাসরি সাইটে দেখানো যাচ্ছে না।</p><a class="sjx-btn" href="' + esc(url) + '" target="_blank" rel="noopener">📄 খোলো</a></div>';
    overlay(
      '<div class="sjx-sh">' +
        '<div class="sjx-hd"><b>📄 ' + esc(title || "PDF নোট") + '</b>' +
        '<a class="sjx-btn" href="' + esc(dl) + '" target="_blank" rel="noopener" download>⬇️ ডাউনলোড</a>' +
        '<button class="sjx-x" aria-label="বন্ধ করো">✕</button></div>' +
        body +
      '</div>'
    );
  }

  // সাইটের ভেতরের PDF লিংক ধরে সাইটের ভেতরে খোলা
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var txt = a.textContent || "";
    var h = a.getAttribute("href") || "";
    if (!/PDF/i.test(txt) || !/^https:\/\//.test(h)) return;
    e.preventDefault();
    e.stopPropagation();
    openPdf(h, txt.replace(/^[^\w\u0980-\u09FF]+/, "").trim());
  }, true);

  /* ---------- 2) সাহায্য ট্যাব ---------- */
  function helpSheet() {
    var rows = [];
    if (HELP.phone) rows.push('<a class="sjx-btn" href="tel:' + esc(HELP.phone) + '">📞 কল করো</a>');
    if (HELP.whatsapp) rows.push('<a class="sjx-btn g" href="https://wa.me/' + esc(HELP.whatsapp) + '" target="_blank" rel="noopener">💬 WhatsApp</a>');
    if (HELP.email) rows.push('<a class="sjx-btn g" href="mailto:' + esc(HELP.email) + '">✉️ ইমেইল</a>');
    if (HELP.messenger) rows.push('<a class="sjx-btn g" href="' + esc(HELP.messenger) + '" target="_blank" rel="noopener">🗨️ Messenger</a>');
    var contact = rows.length ? '<div class="sjx-row">' + rows.join("") + '</div>' : '<p>যোগাযোগের তথ্য এখনো যোগ করা হয়নি।</p>';
    overlay(
      '<div class="sjx-sh">' +
        '<div class="sjx-hd"><b>❓ সাহায্য কেন্দ্র</b><button class="sjx-x" aria-label="বন্ধ করো">✕</button></div>' +
        '<div class="sjx-bd">' +
          '<h3>যোগাযোগ করুন</h3>' + contact +
          '<h3>সাধারণ প্রশ্ন</h3>' +
          '<details><summary>PDF নোট কীভাবে দেখব/ডাউনলোড করব?</summary><p>ক্লাসের “📄 PDF নোট” চাপলে সাইটের ভেতরেই PDF খুলবে। উপরের “⬇️ ডাউনলোড” চাপলে ফাইল নামবে।</p></details>' +
          '<details><summary>পরীক্ষা কীভাবে দেব?</summary><p>“শেখা” থেকে বিষয় ও ক্লাস বেছে কুইজ বা পরীক্ষায় ঢোকো।</p></details>' +
          '<details><summary>ফলাফল কোথায় দেখব?</summary><p>নিচের মেনুর “ফলাফল” বা “আমি” থেকে দেখা যাবে।</p></details>' +
          '<details><summary>পাসওয়ার্ড ভুলে গেলে?</summary><p>লগইন পাতায় “পাসওয়ার্ড ভুলে গেছি” দিয়ে ইমেইলে রিসেট লিংক নিন।</p></details>' +
          '<details><summary>সমস্যা হলে কী করব?</summary><p>স্ক্রিনের ছবি ও কী করছিলেন লিখে উপরের যোগাযোগ মাধ্যমে জানান।</p></details>' +
        '</div>' +
      '</div>'
    );
  }

  function addHelp() {
    if (document.getElementById("sjx-help")) return;
    var b = document.createElement("button");
    b.id = "sjx-help";
    b.setAttribute("aria-label", "সাহায্য");
    b.innerHTML = "❓<span>সাহায্য</span>";
    b.onclick = helpSheet;
    document.body.appendChild(b);
  }

  /* ---------- 3) নিচের নেভিগেশনে "সাহায্য" ও #/help রুট ---------- */
  function ensureNav() {
    var b = document.getElementById("sjbar");
    if (!b || b.querySelector('a[href="#/help"]')) return;
    var a = document.createElement("a");
    a.href = "#/help";
    a.innerHTML = "<span>❓</span>সাহায্য";
    b.appendChild(a);
    b.style.gridTemplateColumns = "repeat(6,1fr)";
  }

  function routeHelp() {
    if ((location.hash || "").split("?")[0] !== "#/help") return;
    helpSheet();
    // বন্ধ করলে হোমে ফিরবে
    var ov = document.querySelector(".sjx-ov");
    if (ov) {
      var go = function () { location.hash = "#/"; };
      ov.addEventListener("click", function (e) { if (e.target === ov || (e.target.closest && e.target.closest(".sjx-x"))) setTimeout(go, 0); });
    }
  }

  window.addEventListener("hashchange", routeHelp);
  new MutationObserver(ensureNav).observe(document.body, { childList: true, subtree: true });
  ensureNav();
  if ((location.hash || "").indexOf("#/help") === 0) setTimeout(routeHelp, 300);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addHelp);
  else addHelp();
})();
