/*! sj-look.js — হোম পাতার চেহারা (শুধু স্টাইল, কোনো ডেটা বা কার্যক্রম বদলায় না)।
 *  হোম পাতার অংশগুলো: #sjhm (মূল), .top, .stats, .chip, .hc (কার্ড), .bar, .path, .grid2। */
(function () {
  'use strict';
  var css = [
    "@import url('https://fonts.googleapis.com/css2?family=Anek+Bangla:wght@600;700;800&family=Hind+Siliguri:wght@400;500;600;700&display=swap');",
    "#sjhm{font-family:'Hind Siliguri',system-ui,sans-serif;color:#14113A;background:linear-gradient(180deg,#F4F2FF 0%,#EEF2FF 60%,#F7F5FF 100%)!important;padding-bottom:24px}",
    "#sjhm h1,#sjhm h2,#sjhm h3,#sjhm .top b{font-family:'Anek Bangla','Hind Siliguri',sans-serif;letter-spacing:-.2px}",
    "#sjhm .top{background:linear-gradient(135deg,#1E1B4B 0%,#2A2566 60%,#3B2F8C 100%)!important;color:#fff!important;border-radius:0 0 26px 26px;padding:18px 16px 22px!important;box-shadow:0 18px 40px rgba(30,27,75,.28)}",
    "#sjhm .top *{color:inherit}",
    "#sjhm .chip{border-radius:999px!important;border:1px solid rgba(255,255,255,.25)!important;background:rgba(255,255,255,.12)!important;backdrop-filter:blur(6px);font-weight:600}",
    "#sjhm .stats{gap:10px!important}",
    "#sjhm .stats>*{background:#fff!important;border-radius:18px!important;box-shadow:0 10px 26px rgba(30,27,75,.10)!important;border:1px solid #E6E3F5}",
    "#sjhm .hc{border-radius:24px!important;box-shadow:0 16px 34px rgba(30,27,75,.16)!important;border:0!important;overflow:hidden;transition:transform .2s ease,box-shadow .2s ease}",
    "#sjhm .hc:hover{transform:translateY(-4px);box-shadow:0 22px 44px rgba(30,27,75,.22)!important}",
    "#sjhm .hc img{transition:transform .4s ease}",
    "#sjhm .hc:hover img{transform:scale(1.04)}",
    "#sjhm .bar{height:10px!important;border-radius:99px!important;background:linear-gradient(90deg,#FF9F1C,#FFC23A,#2EC4B6)!important}",
    "#sjhm .path{border-radius:22px;background:#fff;box-shadow:0 14px 32px rgba(30,27,75,.10);padding:16px}",
    "#sjhm .grid2{gap:14px!important}",
    "#sjhm button,#sjhm .btn{border-radius:14px!important;font-family:'Anek Bangla',sans-serif;font-weight:700;letter-spacing:.1px}"
  ].join('\n');

  function inject() {
    if (document.getElementById('sj-look-css')) return;
    var s = document.createElement('style');
    s.id = 'sj-look-css';
    s.textContent = css;
    document.head.appendChild(s);
  }
  inject();
})();
