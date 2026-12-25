/* Study Jatra — কার্টুন সঙ্গী "যাত্রী" (নিজস্ব নকশা; ছোট প্যাচ, app.js বদলাতে হয় না)
   • ফল পাতায় নম্বর অনুযায়ী খুশি / ভালো / উৎসাহ দেওয়া মুখ ও কথা + নিজস্ব তৈরি করা শব্দ (কোনো অডিও ফাইল বা কপিরাইট নেই)
   • হোম পাতা ও শুরুর বাছাইয়ের শেষে হাত নাড়ে; ছুঁলে লাফ দেয়, শব্দ করে, নতুন কথা বলে
   • Admin: Firestore settings/ui.mascot = {on, sound, name, msgs:{cheer:[..],good:[..],try:[..],hello:[..]}} */
(function(){"use strict";
var FB="https://www.gstatic.com/firebasejs/10.12.2/";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var MSG={cheer:["অসাধারণ! তুমি দারুণ করেছ! 🎉","ওয়াও! তুমি তো একটা তারকা! ⭐","চমৎকার! এভাবেই এগিয়ে চলো!","তোমাকে নিয়ে গর্ব হচ্ছে!","সাফল্যের পথে আরও এক ধাপ এগোলে!"],
 good:["ভালো করেছ! আর একটু চেষ্টা করলেই সেরা!","বাহ! তুমি ঠিক পথেই আছ!","চালিয়ে যাও, তুমি পারবে!","দারুণ অগ্রগতি, থেমো না!"],
 try:["কোনো সমস্যা নেই! ভুল থেকেই তো শেখা হয়। আবার চেষ্টা করো!","হাল ছেড়ো না, আমি তোমার সাথেই আছি! 💪","ভুলগুলো দেখে নাও, পরেরবার আরও ভালো হবে!","প্রতিদিন একটু একটু করে এগোলেই সাফল্য আসে!"],
 hello:["আজ কী শিখবে? চলো শুরু করি!","তোমার যাত্রা চলছে, এগিয়ে যাও!","আমি যাত্রী, তোমার পড়ার সঙ্গী!"]};
var CFG={on:true,sound:true,name:"যাত্রী",msgs:null,img:null};
var okM=function(u){return /^https:\/\//.test(u||"")||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(u||"")?u:"";};
var pick=function(m){var a=(CFG.msgs&&Array.isArray(CFG.msgs[m])&&CFG.msgs[m].length?CFG.msgs[m]:MSG[m]);return a[Math.floor(Math.random()*a.length)];};
/* ---------- ছবি (SVG) ---------- */
function svg(mood){
 var cu=CFG.img&&(okM(CFG.img[mood])||okM(CFG.img.all));if(cu)return'<img class="bd cm" src="'+esc(cu)+'" alt="'+esc(CFG.name)+'">';
 var arms={cheer:[150,-150],good:[8,-125],try:[62,-62],hello:[8,-125]}[mood]||[8,-125];
 var happy=mood==="cheer"||mood==="good";
 var eyes=happy&&mood==="cheer"
  ?'<path d="M69 112Q82 94 95 112M105 112Q118 94 131 112" fill="none" stroke="#17215E" stroke-width="5.5" stroke-linecap="round"/>'
  :'<g class="ey"><ellipse cx="82" cy="110" rx="14" ry="16" fill="#fff"/><ellipse cx="118" cy="110" rx="14" ry="16" fill="#fff"/><circle cx="85" cy="112" r="8" fill="#17215E"/><circle cx="115" cy="112" r="8" fill="#17215E"/><circle cx="88" cy="108" r="3" fill="#fff"/><circle cx="118" cy="108" r="3" fill="#fff"/></g>'
   +(mood==="try"?'<path d="M68 88L94 93M132 88L106 93" stroke="#17215E" stroke-width="4.5" stroke-linecap="round"/>':'');
 var mouth=mood==="cheer"?'<path d="M80 128Q100 162 120 128Z" fill="#17215E"/><ellipse cx="100" cy="144" rx="10" ry="6" fill="#FF7A8A"/>'
  :mood==="try"?'<path d="M87 136Q100 146 113 136" fill="none" stroke="#17215E" stroke-width="4.5" stroke-linecap="round"/>'
  :'<path d="M82 131Q100 150 118 131" fill="none" stroke="#17215E" stroke-width="4.5" stroke-linecap="round"/>';
 var star=function(x,y,r,c,cl){var p=[];for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;p.push((x+rr*Math.cos(a)).toFixed(1)+","+(y+rr*Math.sin(a)).toFixed(1));}return'<polygon class="'+cl+'" points="'+p.join(" ")+'" fill="'+c+'"/>';};
 return'<svg viewBox="0 0 200 225" role="img" aria-label="'+esc(CFG.name)+'" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sjmb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5C86FF"/><stop offset="1" stop-color="#2F55D4"/></linearGradient></defs>'
 +'<ellipse cx="100" cy="213" rx="50" ry="7" fill="#000" fill-opacity=".13"/>'
 +'<g class="bd"'+(mood==="try"?' transform="rotate(-5 100 190)"':"")+'>'
 +'<rect x="46" y="104" width="108" height="80" rx="26" fill="#E08A00"/><g transform="rotate(18 134 96)"><rect x="124" y="70" width="14" height="34" rx="7" fill="#FFF4D6"/><rect x="124" y="80" width="14" height="6" fill="#E5484D"/></g>'
 +'<g class="al" transform="rotate('+arms[0]+' 54 124)"><ellipse cx="46" cy="150" rx="11" ry="27" fill="#3F69EE"/><circle cx="46" cy="176" r="10" fill="#EAF0FF"/></g>'
 +'<g class="ar" transform="rotate('+arms[1]+' 146 124)"><ellipse cx="154" cy="150" rx="11" ry="27" fill="#3F69EE"/><circle cx="154" cy="176" r="10" fill="#EAF0FF"/></g>'
 +'<ellipse cx="76" cy="196" rx="19" ry="10" fill="#17215E"/><ellipse cx="124" cy="196" rx="19" ry="10" fill="#17215E"/>'
 +'<ellipse cx="100" cy="132" rx="54" ry="62" fill="url(#sjmb)"/><ellipse cx="100" cy="156" rx="33" ry="33" fill="#EAF0FF"/>'+star(100,158,12,"#F4B400","")
 +eyes+'<circle cx="62" cy="130" r="8" fill="#FF8FA0" opacity=".55"/><circle cx="138" cy="130" r="8" fill="#FF8FA0" opacity=".55"/>'+mouth
 +'<path d="M76 74v16q24 14 48 0V74z" fill="#223188"/><polygon points="56,68 100,50 144,68 100,86" fill="#17215E"/><path d="M144 68L150 96" stroke="#F4B400" stroke-width="3.5" stroke-linecap="round"/><circle cx="150" cy="99" r="5" fill="#F4B400"/></g>'
 +(mood==="cheer"?star(34,64,11,"#F4B400","tw")+star(170,50,9,"#FF7A8A","tw t2")+star(160,118,8,"#7BD389","tw t3")+star(30,120,7,"#7DA2FF","tw t2"):"")+'</svg>';}
/* ---------- শব্দ (Web Audio, নিজে তৈরি) ---------- */
var ac=null,muted=function(){try{return localStorage.sjMute==="1";}catch(e){return false;}};
function ctx(){if(!ac){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ac=new C();}if(ac.state==="suspended"&&ac.resume)ac.resume();return ac;}
function note(c,f,t0,d,type,vol){var o=c.createOscillator(),g=c.createGain();o.type=type||"triangle";o.frequency.value=f;g.gain.setValueAtTime(0.0001,c.currentTime+t0);g.gain.exponentialRampToValueAtTime(vol||0.12,c.currentTime+t0+0.02);g.gain.exponentialRampToValueAtTime(0.0001,c.currentTime+t0+d);o.connect(g);g.connect(c.destination);o.start(c.currentTime+t0);o.stop(c.currentTime+t0+d+0.05);}
var TUNES={cheer:[[523,0,.16],[659,.13,.16],[784,.26,.16],[1047,.39,.5],[1319,.62,.4],[1568,.8,.5]],good:[[659,0,.18],[784,.15,.42],[988,.34,.4]],try:[[440,0,.22],[523,.2,.22],[659,.4,.5]],hello:[[784,0,.12],[988,.1,.2]],tap:[[880,0,.08],[1175,.07,.12]]};
function play(m){if(!CFG.on||!CFG.sound||muted())return;try{var c=ctx();if(!c)return;(TUNES[m]||TUNES.tap).forEach(function(n){note(c,n[0],n[1],n[2],m==="cheer"?"square":"triangle",m==="cheer"?.07:.12);});}catch(e){}}
/* ---------- বসানো ---------- */
var CSS='.sjm{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;margin:4px auto 8px;max-width:340px}.sjm svg{width:150px;height:auto;cursor:pointer;overflow:visible;-webkit-tap-highlight-color:transparent}.sjm.sm svg{width:96px}'
+'.sjm .bub{position:relative;background:var(--card,#fff);color:var(--ink,#17215E);border:2px solid var(--line,#D9DEEF);border-radius:18px;padding:8px 14px;font-weight:700;text-align:center;box-shadow:0 3px 0 var(--line,#D9DEEF);line-height:1.45}.sjm .bub:after{content:"";position:absolute;left:50%;bottom:-9px;width:14px;height:14px;background:inherit;border-right:2px solid var(--line,#D9DEEF);border-bottom:2px solid var(--line,#D9DEEF);transform:translateX(-50%) rotate(45deg)}'
+'.sjm .snd{position:absolute;right:0;top:0;border:0;background:var(--line,#D9DEEF);color:var(--ink,#17215E);border-radius:50%;width:34px;height:34px;cursor:pointer;font-size:16px;padding:0}'
+'.sjm .bd{transform-origin:100px 205px;transform-box:view-box}.sjm-cheer .bd{animation:sjmj .7s ease-in-out infinite}.sjm-good .bd,.sjm-hello .bd{animation:sjmb 2.2s ease-in-out infinite}.sjm-try .bd{animation:sjmt 2.4s ease-in-out infinite}.sjm.hop .bd{animation:sjmj .45s ease-out 1!important}'
+'.sjm .ar{transform-origin:146px 124px;transform-box:view-box}.sjm-good .ar,.sjm-hello .ar{animation:sjmw .8s ease-in-out infinite}.sjm .al{transform-origin:54px 124px;transform-box:view-box}.sjm-cheer .al{animation:sjml 0.7s ease-in-out infinite}.sjm-cheer .ar{animation:sjmr .7s ease-in-out infinite}'
+'.sjm .ey{animation:sjmk 4s infinite;transform-origin:100px 110px;transform-box:view-box}.sjm .tw{animation:sjmq 1s ease-in-out infinite;transform-box:fill-box;transform-origin:center}.sjm .t2{animation-delay:.3s}.sjm .t3{animation-delay:.6s}'
+'@keyframes sjmj{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}@keyframes sjmb{50%{transform:translateY(-4px)}}@keyframes sjmt{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(-2deg) translateY(-3px)}}'
+'@keyframes sjmw{0%,100%{transform:rotate(-125deg)}50%{transform:rotate(-95deg)}}@keyframes sjml{0%,100%{transform:rotate(150deg)}50%{transform:rotate(125deg)}}@keyframes sjmr{0%,100%{transform:rotate(-150deg)}50%{transform:rotate(-125deg)}}@keyframes sjmk{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes sjmq{0%,100%{transform:scale(.6);opacity:.5}50%{transform:scale(1.15);opacity:1}}'
+'.sjm img.cm{width:150px;max-height:190px;object-fit:contain;cursor:pointer;transform-origin:50% 100%}.sjm.sm img.cm{width:96px;max-height:120px}'
+'@media(prefers-reduced-motion:reduce){.sjm *{animation:none!important}}';
function css(){if(document.getElementById("sjm-css"))return;var s=document.createElement("style");s.id="sjm-css";s.textContent=CSS;document.head.appendChild(s);}
function mount(el,mood,o){o=o||{};css();el.innerHTML='<div class="sjm sjm-'+mood+(o.small?" sm":"")+'" data-m="'+mood+'"><div class="bub">'+esc(o.msg||pick(mood))+'</div>'+svg(mood)+(o.noSound?"":'<button class="snd" type="button" aria-label="শব্দ চালু/বন্ধ">'+(muted()?"🔇":"🔊")+'</button>')+'</div>';}
document.addEventListener("click",function(ev){var w=ev.target.closest&&ev.target.closest(".sjm");if(!w)return;
 if(ev.target.closest(".snd")){var m=muted();try{localStorage.sjMute=m?"0":"1";}catch(e){}ev.target.closest(".snd").textContent=m?"🔊":"🔇";if(m)play("tap");return;}
 var mood=w.dataset.m,b=w.querySelector(".bub");if(b)b.textContent=pick(mood);w.classList.remove("hop");void w.offsetWidth;w.classList.add("hop");setTimeout(function(){w.classList.remove("hop");},500);play(mood==="cheer"?"cheer":"tap");});
/* ---------- জায়গা চিনে বসানো ---------- */
function scan(){if(!CFG.on)return;var ring=document.querySelector(".sjx .sjx-ring div");
 if(ring&&!document.getElementById("sjm-res")){var card=ring.closest(".sjx-card");if(card){var pc=parseInt(ring.textContent,10)||0,mood=pc>=80?"cheer":pc>=50?"good":"try",h=document.createElement("div");h.id="sjm-res";card.insertBefore(h,card.firstChild);mount(h,mood);
  var root=document.getElementById("sjx");if(root&&!root.dataset.sjmDone){root.dataset.sjmDone="1";play(mood);}}}
 var top=document.querySelector("#sjhm .top");if(top&&!document.getElementById("sjm-home")){var d=document.createElement("div");d.id="sjm-home";top.insertAdjacentElement("afterend",d);mount(d,"hello",{small:true,noSound:false});}
 var hero=document.querySelector(".sjo-hero");if(hero&&!document.getElementById("sjm-ob")){var e=document.createElement("div");e.id="sjm-ob";hero.insertBefore(e,hero.firstChild);mount(e,"cheer",{msg:"স্বাগতম! চলো, তোমার যাত্রা শুরু করি!"});play("cheer");}}
function boot(n){var go=function(L){return L.getDoc(L.doc(L.db,"settings","mascot")).then(function(d){var m=d.exists()&&d.data();if(m){if(m.img&&typeof m.img==="object")CFG.img=m.img;if(m.on===false)CFG.on=false;if(m.sound===false)CFG.sound=false;if(m.name)CFG.name=String(m.name).slice(0,30);if(m.msgs&&typeof m.msgs==="object")CFG.msgs=m.msgs;}scan();});};
 (window.sjmLoad?window.sjmLoad():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-firestore.js")]).then(function(r){var a=r[0].getApp();return{db:r[1].getFirestore(a),getDoc:r[1].getDoc,doc:r[1].doc};}))
 .then(go).catch(function(){if(n<12)setTimeout(function(){boot(n+1);},400);});}
boot(0);
var app=document.body;new MutationObserver(function(){scan();}).observe(app,{childList:true,subtree:true});scan();
window.sjMascot={svg:svg,mount:mount,play:play,messages:MSG};
})();
