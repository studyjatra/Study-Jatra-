/* Study Jatra — ডুওলিঙ্গো-ধাঁচের প্র্যাকটিস (ছোট প্যাচ; app.js বদলাতে হয় না)
   সাইটের নিজের প্র্যাকটিস পাতার ওপর: অগ্রগতির বার, বড় 3D অপশন, উত্তর দিলেই নিচ থেকে সবুজ/লাল পপআপ (সঠিক উত্তর + ব্যাখ্যা),
   ছোট শব্দ, +১০ XP, আর শেষে মাস্কটের প্রতিক্রিয়া। ডেটা আগের মতোই; কিছু বদলায় না। */
(function(){"use strict";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var CSS='body.sjpr #app{padding-bottom:190px}body.sjpr .opt{border-radius:18px!important;border:2px solid var(--line)!important;box-shadow:0 4px 0 var(--line);padding:14px 16px!important;margin:10px 0!important;transition:transform .1s}body.sjpr .opt:not(:disabled):active{transform:translateY(3px);box-shadow:0 1px 0 var(--line)}body.sjpr .opt:not(:disabled):hover{border-color:var(--pri)!important}'
+'#sjpr-bar{height:12px;border-radius:99px;background:var(--line);overflow:hidden;margin:8px 0 2px}#sjpr-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#2DB36B,#7BD389);transition:width .4s}'
+'#sjpr-sheet{position:fixed;left:0;right:0;bottom:0;z-index:80;padding:14px 16px calc(16px + env(safe-area-inset-bottom));border-top:3px solid;animation:sjprin .25s ease-out}#sjpr-sheet.ok{background:#D8F5E3;border-color:#2DB36B;color:#14633A}#sjpr-sheet.no{background:#FDE0E0;border-color:#E5484D;color:#7A1111}'
+'#sjpr-sheet .in{max-width:760px;margin:0 auto;display:flex;gap:12px;align-items:flex-start}#sjpr-sheet .tx{flex:1;min-width:0}#sjpr-sheet b.t{font-size:1.25rem;display:block}#sjpr-sheet .ex{margin:4px 0 10px;font-size:.95rem;white-space:pre-line;max-height:7.5em;overflow:auto}'
+'#sjpr-sheet button{width:100%;min-height:50px;border:0;border-radius:16px;font:700 17px system-ui;color:#fff;cursor:pointer}#sjpr-sheet.ok button{background:#2DB36B;box-shadow:0 4px 0 #1E8A50}#sjpr-sheet.no button{background:#E5484D;box-shadow:0 4px 0 #B3262B}#sjpr-sheet .sjm{margin:0;max-width:72px}#sjpr-sheet .sjm svg,#sjpr-sheet .sjm img{width:64px}#sjpr-sheet .bub,#sjpr-sheet .snd{display:none}'
+'.sjpr-xp{position:fixed;left:50%;bottom:210px;transform:translateX(-50%);z-index:90;font:800 1.6rem system-ui;color:#F4B400;text-shadow:0 2px 0 #0004;animation:sjprxp 1s ease-out forwards;pointer-events:none}'
+'@keyframes sjprin{from{transform:translateY(100%)}}@keyframes sjprxp{to{transform:translate(-50%,-70px);opacity:0}}@media(prefers-reduced-motion:reduce){#sjpr-sheet,.sjpr-xp{animation:none}}';
function css(){if(document.getElementById("sjpr-css"))return;var s=document.createElement("style");s.id="sjpr-css";s.textContent=CSS;document.head.appendChild(s);}
/* ছোট শব্দ (সাইটে মিউট দিলে চুপ) */
var ac=null,muted=function(){try{return localStorage.sjMute==="1";}catch(e){return false;}};
function beep(ok){if(muted())return;try{var C=window.AudioContext||window.webkitAudioContext;if(!C)return;ac=ac||new C();if(ac.resume)ac.resume();
 (ok?[[784,0,.1],[1047,.09,.28]]:[[330,0,.2],[262,.18,.34]]).forEach(function(n){var o=ac.createOscillator(),g=ac.createGain();o.type="triangle";o.frequency.value=n[0];g.gain.setValueAtTime(0.0001,ac.currentTime+n[1]);g.gain.exponentialRampToValueAtTime(.13,ac.currentTime+n[1]+.02);g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+n[1]+n[2]);o.connect(g);g.connect(ac.destination);o.start(ac.currentTime+n[1]);o.stop(ac.currentTime+n[1]+n[2]+.05);});}catch(e){}}
var seen={};
function inPractice(){return /^#\/practice/.test(location.hash);}
function clear(){var s=document.getElementById("sjpr-sheet");if(s)s.remove();document.body.classList.remove("sjpr");}
function scan(){var app=document.getElementById("app");if(!app)return;
 if(!inPractice()){if(document.body.classList.contains("sjpr")||document.getElementById("sjpr-sheet"))clear();return;}
 css();document.body.classList.add("sjpr");
 /* অগ্রগতি বার */
 var sticky=app.querySelector('.card[style*="sticky"]'),b=sticky&&sticky.querySelector("b"),m=b&&/^(\d+)\/(\d+)$/.exec(b.textContent.trim());
 if(m&&!app.querySelector("#sjpr-bar")){var bar=document.createElement("div");bar.id="sjpr-bar";bar.innerHTML='<i style="width:'+Math.round(+m[1]*100/+m[2])+'%"></i>';sticky.appendChild(bar);}
 /* ফল পাতা: মাস্কট */
 var h=app.querySelector("h1"),fm=h&&/^🏆\s*(\d+)\/(\d+)/.exec(h.textContent.trim());
 if(fm&&!app.querySelector("#sjpr-end")&&!app.querySelector("[data-o]")){var tot=+fm[2],pc=tot?Math.round(+fm[1]*100/tot):0,mood=pc>=80?"cheer":pc>=50?"good":"try",d=document.createElement("div");d.id="sjpr-end";h.insertAdjacentElement("afterend",d);
  if(window.sjMascot){window.sjMascot.mount(d,mood);if(!seen["end:"+h.textContent]){seen["end:"+h.textContent]=1;window.sjMascot.play(mood);}}return;}
 /* উত্তর দেওয়া হলে পপআপ */
 var opts=[].slice.call(app.querySelectorAll(".opt[data-o]")),exist=document.getElementById("sjpr-sheet");
 var answered=opts.length&&opts.some(function(o){return o.disabled;});
 if(!answered){if(exist)exist.remove();return;}
 var nxt=app.querySelector("#pn")||app.querySelector("#pf");if(!nxt){if(exist)exist.remove();return;}
 var right=opts.filter(function(o){return o.textContent.indexOf("✅")>-1;})[0],wrong=opts.some(function(o){return o.textContent.indexOf("❌")>-1;});
 var qtxt=(app.querySelector('.card:not([style*="sticky"]) b')||{}).textContent||"",key=(m?m[0]:"")+"|"+qtxt.slice(0,80);
 if(exist&&exist.dataset.k===key)return;if(exist)exist.remove();var first=!seen[key];seen[key]=1;
 var ans=right?right.textContent.replace(/💡[\s\S]*$/,"").replace("✅","").replace(/\s+/g," ").trim():"";
 var exEl=[].slice.call(app.querySelectorAll(".msg")).filter(function(e){return e.querySelector("p");})[0],ex=exEl?exEl.textContent.replace(/\s+/g," ").trim():"";
 if(!ex&&right){var w=right.querySelector("p");ex=w?w.textContent.replace("💡","").trim():"";}
 var s=document.createElement("div");s.id="sjpr-sheet";s.className=wrong?"no":"ok";s.setAttribute("role","status");s.dataset.k=key;
 s.innerHTML='<div class="in"><div class="mo"></div><div class="tx"><b class="t">'+(wrong?"❌ ভুল হয়েছে":"✅ সঠিক!"+(first?" +১০ XP":""))+'</b>'+(wrong&&ans?'<div class="ex"><b>সঠিক উত্তর:</b> '+esc(ans)+'</div>':"")+(ex?'<div class="ex">💡 '+esc(ex.slice(0,260))+'</div>':"")+'<button type="button">'+(app.querySelector("#pn")?"চালিয়ে যান →":"🏁 শেষ করো")+'</button></div></div>';
 document.body.appendChild(s);
 if(window.sjMascot){var mo=s.querySelector(".mo");window.sjMascot.mount(mo,wrong?"try":"cheer",{small:true,noSound:true,msg:" "});}
 s.querySelector("button").onclick=function(){var n=app.querySelector("#pn")||app.querySelector("#pf");s.remove();if(n)n.click();};
 if(first){beep(!wrong);if(!wrong){var x=document.createElement("div");x.className="sjpr-xp";x.textContent="+১০ ⭐";document.body.appendChild(x);setTimeout(function(){x.remove();},1000);}}}
var app=document.getElementById("app")||document.body;new MutationObserver(scan).observe(app,{childList:true,subtree:true});
window.addEventListener("hashchange",function(){setTimeout(scan,60);});scan();
})();
