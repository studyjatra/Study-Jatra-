/* Study Jatra ব্র্যান্ড থিম: রং, ফন্ট, বাটন, কার্ড */
(function(){
var f=document.createElement("link");f.rel="stylesheet";f.href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&family=Inter:wght@400;600;700;800&display=swap";document.head.appendChild(f);
var s=document.createElement("style");s.id="sj-brand";s.textContent=`
:root{--navy:#17215E;--pri:#3F4FE0;--pri-h:#3240C4;--acc:#F4B400;--bg:#F3F6FD;--card:#FFF;--ink:#141A3D;--mut:#5C6485;--line:#DFE5F5;--ok:#16834A;--warn:#B76E00;--err:#D13438;--sh:0 1px 2px #17215E0F,0 6px 18px -10px #17215E40;--r:16px;--rb:12px}
:root[data-theme=dark]{--bg:#0C1028;--card:#161C3F;--ink:#EEF1FF;--mut:#A7AFD4;--pri:#6C7BFF;--pri-h:#8590FF;--line:#2A3263;--ok:#4CCB86;--warn:#F4B400;--err:#FF7A7E;--sh:0 6px 18px -10px #000A}
body{font-family:Inter,"Hind Siliguri",system-ui,sans-serif;background:var(--bg);line-height:1.65}
h1{font-size:1.6rem;font-weight:700}h2{font-size:1.3rem}h3{font-size:1.1rem}h1,h2,h3{line-height:1.35;color:var(--ink)}
header{background:var(--card);box-shadow:var(--sh);border:0}
.card{border-radius:var(--r);border:1px solid var(--line);box-shadow:var(--sh)}
button,.btn{background:var(--pri);border-radius:var(--rb);box-shadow:none;font-weight:600;min-height:44px}
button:hover,.btn:hover{background:var(--pri-h)}
button.alt,header button{background:var(--line);color:var(--ink);min-height:36px}
button.alt:hover,header button:hover{background:var(--line)}
input,select,textarea{background:var(--card);border:1.5px solid var(--line);border-radius:var(--rb);min-height:48px}
input:focus,select:focus,textarea:focus{outline:0;border-color:var(--pri);box-shadow:0 0 0 3px #3F4FE030}
:focus-visible{outline:2px solid var(--pri);outline-offset:2px}
.hero{background:linear-gradient(150deg,#17215E,#2B38A8);box-shadow:var(--sh);border-radius:20px}.hero:after{content:none}
.hero .btn{background:var(--acc);color:#17215E;box-shadow:none}
.chip.on{background:var(--navy);border-color:var(--navy)}
body #sjbar{background:var(--card);border-top:1px solid var(--line);box-shadow:0 -4px 16px -10px #17215E55}
body #sjbar a{color:var(--mut);border-radius:0;border-bottom:3px solid transparent}
body #sjbar a.on{background:none;color:var(--pri);border-bottom-color:var(--pri)}
`;
var c=document.querySelector('link[href="style.css"]');c?c.after(s):document.head.appendChild(s);
})();
