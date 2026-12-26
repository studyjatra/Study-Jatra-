/* Study Jatra — sj-skin.js
   শুধু অ্যাডমিন পাতায় (#/admin) চেহারা উন্নত করে। কার্যকারিতা বদলায় না। */
(function () {
  if (window.__sjSkin) return; window.__sjSkin = 1;
  var st = document.createElement("style");
  st.textContent =
    "body.sjk{background:#F4F6FC!important}" +
    "body.sjk #app{max-width:720px;margin:0 auto;padding:18px 16px 120px}" +
    "body.sjk h1,body.sjk h2{color:#17215E;letter-spacing:.2px}" +
    "body.sjk .card,body.sjk section,body.sjk fieldset{border-radius:26px!important;background:#fff!important;" +
      "border:0!important;box-shadow:0 8px 26px rgba(20,32,90,.08)!important;padding:20px!important;margin-bottom:18px!important}" +
    "body.sjk button{border-radius:16px!important;min-height:46px;padding:10px 18px;font-weight:600;font-family:inherit;" +
      "box-shadow:0 2px 6px rgba(20,32,90,.08);transition:transform .15s ease,box-shadow .15s ease;cursor:pointer}" +
    "body.sjk button:hover{transform:translateY(-1px);box-shadow:0 6px 14px rgba(20,32,90,.12)}" +
    "body.sjk button:active{transform:scale(.98)}" +
    "body.sjk input,body.sjk select,body.sjk textarea{border-radius:16px!important;min-height:50px;font-family:inherit;" +
      "border:1px solid #DDE2F2!important;padding:12px 14px;background:#fff;margin:6px 0 14px}" +
    "body.sjk input:focus,body.sjk select:focus,body.sjk textarea:focus{outline:none;border-color:#3F4FE0!important;box-shadow:0 0 0 4px rgba(63,79,224,.15)}" +
    "body.sjk label{font-weight:600;color:#17215E;font-size:14px}" +
    "@media (prefers-reduced-motion:reduce){body.sjk button{transition:none}}";
  document.head.appendChild(st);

  function sync() {
    var h = (location.hash || "").split("?")[0];
    document.body.classList.toggle("sjk", h === "#/admin");
  }
  window.addEventListener("hashchange", sync);
  sync();
})();
