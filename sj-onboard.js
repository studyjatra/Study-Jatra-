/* Study Jatra — Google লগইন + অ্যানিমেটেড স্বাগত ছবি + প্রথমবার ধাপে ধাপে প্রোফাইল বাছাই (ছোট প্যাচ; app.js বদলাতে হয় না)
   ধাপের কার্ড (শিরোনাম, আইকন, রং, ছবি) পরে Admin বদলাতে পারবে: Firestore settings/onboarding ডকুমেন্টে levels তালিকা দিলে সেটাই ব্যবহার হয়। */
(function(){"use strict";
var FB="https://www.gstatic.com/firebasejs/10.12.2/";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var okU=function(u){return /^https:\/\//.test(u||"")||/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u||"")?u:"";};
var LEVELS=[{k:"class5",t:"ক্লাস ৫",e:"🎒",c:"#FFE3A3"},{k:"class6",t:"ক্লাস ৬",e:"📒",c:"#FFD0D0"},{k:"class7",t:"ক্লাস ৭",e:"📐",c:"#CFE3FF"},{k:"class8",t:"ক্লাস ৮",e:"🔭",c:"#D6F2DC"},
 {k:"class9_10",t:"ক্লাস ৯–১০ / SSC",e:"📖",c:"#E3D8FF"},{k:"hsc",t:"HSC",e:"🎓",c:"#FFD9B8"},{k:"admission",t:"অ্যাডমিশন",e:"🏛️",c:"#CDEFF2"},{k:"ielts",t:"IELTS",e:"🌍",c:"#D6F2DC"},{k:"skill",t:"স্কিল ডেভেলপমেন্ট",e:"💻",c:"#FFE3A3"}];
var GROUPS=[{k:"sci",t:"বিজ্ঞান",e:"🔬",c:"#CFE3FF"},{k:"com",t:"ব্যবসায় শিক্ষা",e:"💼",c:"#FFE3A3"},{k:"art",t:"মানবিক",e:"🎨",c:"#FFD0D0"}];
var EXTRA={admission:{q:"কোন ভর্তি পরীক্ষার প্রস্তুতি?",f:"target",o:[["বিশ্ববিদ্যালয়","🏛️"],["মেডিকেল","🩺"],["ইঞ্জিনিয়ারিং","⚙️"],["অন্যান্য","📌"]]},
 ielts:{q:"তোমার লক্ষ্য ব্যান্ড স্কোর কত?",f:"target",o:[["৬.০","🌱"],["৬.৫","🌿"],["৭.০","🌳"],["৭.৫+","🏆"]]},
 skill:{q:"কোন দক্ষতা শিখতে চাও?",f:"target",o:[["ফ্রিল্যান্সিং","💼"],["প্রোগ্রামিং","👨‍💻"],["গ্রাফিক ডিজাইন","🎨"],["ডিজিটাল মার্কেটিং","📣"]]}};
var GOALS=[["৫ মিনিট","🌱",5],["১০ মিনিট","🌿",10],["১৫ মিনিট","🌳",15],["৩০ মিনিট","🔥",30]];
var CSS='.sjh{height:150px;perspective:700px;display:flex;align-items:center;justify-content:center;position:relative;margin:4px 0 8px;overflow:hidden}'
+'.sjh .cube{width:84px;height:84px;position:relative;transform-style:preserve-3d;animation:sjs 14s linear infinite}.sjh .cube i{position:absolute;inset:0;border-radius:20px;display:flex;align-items:center;justify-content:center;font:700 30px system-ui;color:#fff;backface-visibility:hidden;box-shadow:inset 0 -6px 0 #0003}'
+'.sjh .f1{background:linear-gradient(135deg,#2F55D4,#17215E);transform:translateZ(42px)}.sjh .f2{background:linear-gradient(135deg,#F4B400,#C98A00);transform:rotateY(180deg) translateZ(42px)}.sjh .f3{background:#2DB36B;transform:rotateY(90deg) translateZ(42px)}.sjh .f4{background:#E5484D;transform:rotateY(-90deg) translateZ(42px)}'
+'.sjh b{position:absolute;font-size:28px;animation:sjf 3.2s ease-in-out infinite}@keyframes sjs{to{transform:rotateY(360deg) rotateX(12deg)}}@keyframes sjf{50%{transform:translateY(-12px)}}'
+'.sjg{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:50px;border-radius:16px;border:2px solid var(--line);background:#fff;color:#17215E;font:700 16px system-ui;cursor:pointer;box-shadow:0 4px 0 var(--line)}.sjg:active{transform:translateY(2px);box-shadow:0 2px 0 var(--line)}'
+'.sjo{position:fixed;inset:0;z-index:9100;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;font:16px/1.6 system-ui,"Noto Sans Bengali",sans-serif}.sjo *{box-sizing:border-box}'
+'.sjo-top{display:flex;align-items:center;gap:12px;padding:14px 16px}.sjo-bar{flex:1;height:12px;border-radius:9px;background:var(--line);overflow:hidden}.sjo-bar i{display:block;height:100%;background:linear-gradient(90deg,#2DB36B,#7BD389);transition:width .3s}'
+'.sjo-body{flex:1;overflow:auto;padding:6px 16px 110px}.sjo-in{max-width:560px;margin:0 auto}.sjo h1{font-size:1.45rem;margin:10px 0 4px}.sjo p.mut{margin:0 0 14px;color:var(--mut)}'
+'.sjo-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.sjo-c{aspect-ratio:1/0.92;border-radius:22px;border:2px solid var(--line);box-shadow:0 4px 0 var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:10px;font:700 1rem system-ui;cursor:pointer;color:#17215E;background-size:cover;background-position:center;position:relative;transition:transform .12s}'
+'.sjo-c:active{transform:scale(.96)}.sjo-c span{font-size:2.3rem;line-height:1}.sjo-c.on{border-color:#2F55D4;box-shadow:0 4px 0 #2F55D4;outline:3px solid #2F55D455}.sjo-c.on:after{content:"✓";position:absolute;top:8px;right:12px;color:#2F55D4;font-size:1.2rem}'
+'.sjo-c em{font-style:normal;background:#fffc;border-radius:10px;padding:0 8px}.sjo input{width:100%;padding:14px;border:2px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font:inherit}'
+'.sjo-bot{position:fixed;left:0;right:0;bottom:0;padding:12px 16px calc(14px + env(safe-area-inset-bottom));background:var(--card);border-top:2px solid var(--line);display:flex;gap:10px;justify-content:center}.sjo-bot button{flex:1;max-width:340px;min-height:50px;border:0;border-radius:16px;font:700 17px system-ui;cursor:pointer;background:#2DB36B;color:#fff;box-shadow:0 4px 0 #1E8A50}.sjo-bot button:disabled{background:var(--line);color:var(--mut);box-shadow:none}'
+'.sjo-x{background:none;border:0;color:var(--mut);font:inherit;cursor:pointer;padding:6px}.sjo-hero{text-align:center;padding-top:6vh}.sjo-hero div{font-size:76px;animation:sjf 2.4s ease-in-out infinite}'
+'.sjp{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}.sjp .sjg{font-size:15px;opacity:.55;cursor:not-allowed;flex-direction:column;gap:0;min-height:56px}.sjp small{font-weight:400;font-size:.75rem;color:#667}'
+'.sjsp{position:fixed;inset:0;z-index:9500;background:radial-gradient(circle at 50% 38%,#2F55D4 0%,#17215E 62%,#0B1240 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;font:600 16px system-ui,"Noto Sans Bengali",sans-serif;transition:opacity .5s;perspective:800px}.sjsp.out{opacity:0;pointer-events:none}'
+'.sjsp .cube{width:104px;height:104px;position:relative;transform-style:preserve-3d;animation:sjs 6s linear infinite}.sjsp .cube i{position:absolute;inset:0;border-radius:26px;display:flex;align-items:center;justify-content:center;font:700 38px system-ui;color:#fff;backface-visibility:hidden;box-shadow:inset 0 -8px 0 #0003}'
+'.sjsp .f1{background:linear-gradient(135deg,#F4B400,#C98A00);transform:translateZ(52px)}.sjsp .f2{background:#fff;color:#17215E!important;transform:rotateY(180deg) translateZ(52px)}.sjsp .f3{background:#2DB36B;transform:rotateY(90deg) translateZ(52px)}.sjsp .f4{background:#E5484D;transform:rotateY(-90deg) translateZ(52px)}'
+'.sjsp h1{margin:34px 0 4px;font-size:2rem}.sjsp p{margin:0;opacity:.85}.sjsp .ld{width:150px;height:6px;border-radius:9px;background:#fff3;margin-top:26px;overflow:hidden}.sjsp .ld i{display:block;height:100%;width:0;background:#F4B400;animation:sjl 2s ease-out forwards}@keyframes sjl{to{width:100%}}'
+'@media(prefers-reduced-motion:reduce){.sjh .cube,.sjh b,.sjo-hero div,.sjsp .cube{animation:none!important}.sjsp .ld i{animation:none;width:100%}}';
function css(){if(document.getElementById("sjo-css"))return;var s=document.createElement("style");s.id="sjo-css";s.textContent=CSS;document.head.appendChild(s);}
var mods=function(){return window.sjoLoad?window.sjoLoad():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-firestore.js")]).then(function(r){var app=r[0].getApp();return{app:app,A:r[1],F:r[2],db:r[2].getFirestore(app),auth:r[1].getAuth(app)};});};
var reload=function(){(window.sjoReload||function(){location.reload();})();};

/* ---------- লগইন পাতা: অ্যানিমেশন + Google ---------- */
function injectLogin(){var app=document.getElementById("app");if(!app||!/^#\/(login|reg)/.test(location.hash))return;
 if(!app.querySelector("#go")||app.querySelector("#sjg"))return;css();
 app.insertAdjacentHTML("afterbegin",'<div class="sjh" aria-hidden="true"><div class="cube"><i class="f1">SJ</i><i class="f2">🎓</i><i class="f3">📚</i><i class="f4">💡</i></div><b style="left:12%;top:20px">✏️</b><b style="right:12%;top:36px;animation-delay:.8s">📖</b><b style="left:22%;bottom:12px;animation-delay:1.4s">⭐</b><b style="right:24%;bottom:8px;animation-delay:2s">🧮</b></div>'
  +'<div class="card" id="sjgc" style="text-align:center"><button class="sjg" id="sjg" type="button"><svg width="22" height="22" viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2 5-4.3 6.5v5.4h7c4.1-3.8 6.5-9.4 6.5-15.9z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.3l-7-5.4c-2 1.3-4.5 2.1-7.5 2.1-5.8 0-10.7-3.9-12.4-9.2H4.4v5.6C8 41.3 15.4 46 24 46z"/><path fill="#FBBC05" d="M11.6 28.2c-.4-1.3-.7-2.7-.7-4.2s.3-2.9.7-4.2v-5.6H4.4C2.9 17.2 2 20.5 2 24s.9 6.8 2.4 9.8l7.2-5.6z"/><path fill="#EA4335" d="M24 10.6c3.3 0 6.2 1.1 8.5 3.3l6.4-6.4C34.9 3.9 29.9 2 24 2 15.4 2 8 6.7 4.4 14.2l7.2 5.6c1.7-5.3 6.6-9.2 12.4-9.2z"/></svg>Google দিয়ে চালিয়ে যান</button><div id="sjgm"></div><p class="mut" style="font-size:.85rem;margin:8px 0 0">চালিয়ে গেলে <a href="#/page?k=terms">শর্তাবলি</a> ও <a href="#/page?k=privacy">গোপনীয়তা নীতি</a> মেনে নিচ্ছ।</p><div class="sjp"><button class="sjg" type="button" disabled aria-disabled="true"><span><b style="color:#1877F2">f</b> Facebook</span><small>শীঘ্রই আসছে</small></button><button class="sjg" type="button" disabled aria-disabled="true"><span><b>&#63743;</b> Apple</span><small>শীঘ্রই আসছে</small></button></div><p class="mut" style="margin:12px 0 0">— অথবা মোবাইল নম্বর / ইমেইল দিয়ে —</p></div>');
 relabel(app);}
function relabel(app){if(!/^#\/login/.test(location.hash))return;var e=app.querySelector("#e");if(!e||e.dataset.sj)return;e.dataset.sj=1;e.type="text";e.setAttribute("inputmode","email");e.placeholder="01XXXXXXXXX বা name@gmail.com";var l=e.previousElementSibling;if(l&&l.tagName==="LABEL")l.textContent="মোবাইল নম্বর অথবা ইমেইল";}
document.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("#go");if(!b||!/^#\/login/.test(location.hash))return;var e=document.getElementById("e");if(!e||!e.dataset.sj)return;var v=e.value.trim();
 if(v&&v.indexOf("@")<0){ev.stopImmediatePropagation();ev.preventDefault();var m=document.getElementById("m");var t='<p style="color:#b3261e">'+(/^(\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g,""))?"মোবাইল নম্বর দিয়ে OTP লগইন এখনো চালু হয়নি। আপাতত Google বা ইমেইল ব্যবহার করো।":"সঠিক ইমেইল বা মোবাইল নম্বর লেখো।")+"</p>";if(m)m.innerHTML=t;}},true);
async function google(){var m=document.getElementById("sjgm"),b=document.getElementById("sjg");if(b)b.disabled=true;
 try{var L=await mods(),r=await L.A.signInWithPopup(L.auth,new L.A.GoogleAuthProvider()),u=r.user,ref=L.F.doc(L.db,"users",u.uid),d=await L.F.getDoc(ref);
  if(!d.exists())await L.F.setDoc(ref,{name:u.displayName||"",email:u.email||"",phone:"",role:"student",agreed:L.F.serverTimestamp(),createdAt:L.F.serverTimestamp(),via:"google"});
  location.hash="#/";reload();}
 catch(e){var c=e&&e.code||"";if(m)m.innerHTML='<p style="color:#b3261e">'+(c==="auth/popup-closed-by-user"||c==="auth/cancelled-popup-request"?"লগইন বাতিল হয়েছে।":c==="auth/operation-not-allowed"?"Google লগইন এখনো চালু করা হয়নি (Admin: Firebase → Authentication → Sign-in method → Google)।":c==="auth/unauthorized-domain"?"এই ওয়েবসাইটের ঠিকানা Firebase-এ অনুমোদিত নয় (Authentication → Settings → Authorized domains)।":esc(c||e.message))+"</p>";}
 if(b)b.disabled=false;}
document.addEventListener("click",function(ev){if(ev.target.closest&&ev.target.closest("#sjg"))google();});

/* ---------- প্রথমবার: ধাপে ধাপে প্রোফাইল ---------- */
var W=null;
function steps(){var s=[{id:"level"}];if(W.level==="class9_10"||W.level==="hsc")s.push({id:"group"});
 if(EXTRA[W.level])s.push({id:"extra"});else if(W.level)s.push({id:"school"});s.push({id:"goal"});return s;}
function cards(list,sel){return'<div class="sjo-grid">'+list.map(function(x,i){var bg=okU(x.img)?"background-image:linear-gradient(#0000,#0008),url("+esc(x.img)+");color:#fff":"background:"+esc(x.c||"#E8EEFF");
 return'<button class="sjo-c'+(sel===x.k?" on":"")+'" data-k="'+esc(x.k)+'" style="'+bg+'"><span>'+esc(x.e||"")+"</span><em>"+esc(x.t)+"</em></button>";}).join("")+"</div>";}
function draw(){var st=steps(),i=W.i,id=st[i].id,h="",ok=false,last=id==="goal";
 if(id==="level"){h='<h1>তুমি কী নিয়ে পড়ছ বা কী শিখতে চাও?</h1><p class="mut">তোমার জন্য সঠিক কনটেন্ট সাজিয়ে দেব।</p>'+cards(W.levels,W.level);ok=!!W.level;}
 else if(id==="group"){h='<h1>তোমার গ্রুপ কোনটি?</h1><p class="mut">ক্লাস ৯ ও তার ওপরের জন্য।</p>'+cards(GROUPS,W.group);ok=!!W.group;}
 else if(id==="extra"){var x=EXTRA[W.level];h='<h1>'+x.q+'</h1><p class="mut">এটা জানলে তোমাকে আরও ভালো পরামর্শ দিতে পারব।</p>'+cards(x.o.map(function(o){return{k:o[0],t:o[0],e:o[1],c:"#E8EEFF"};}),W.target);ok=!!W.target;}
 else if(id==="school"){h='<h1>তোমার প্রতিষ্ঠানের নাম কী?</h1><p class="mut">ইচ্ছা না থাকলে ফাঁকা রাখতে পারো।</p><input id="sjo-sc" value="'+esc(W.school)+'" placeholder="যেমন: ঢাকা সিটি কলেজ" autocomplete="organization">';ok=true;}
 else{h='<h1>প্রতিদিন কতক্ষণ পড়বে?</h1><p class="mut">ছোট লক্ষ্যই ভালো, রোজ করাই আসল।</p>'+cards(GOALS.map(function(g){return{k:String(g[2]),t:g[0],e:g[1],c:"#FFF4CC"};}),W.goal);ok=!!W.goal;}
 W.root.innerHTML='<div class="sjo-top">'+(i>0?'<button class="sjo-x" data-a="back" aria-label="পিছনে">←</button>':'<span style="width:34px"></span>')+'<div class="sjo-bar"><i style="width:'+Math.round((i+1)*100/(st.length+1))+'%"></i></div><button class="sjo-x" data-a="skip">এখন নয়</button></div><div class="sjo-body"><div class="sjo-in">'+h+'</div></div><div class="sjo-bot"><button data-a="next"'+(ok?"":" disabled")+'>'+(last?"✅ শেষ করো":"পরের ধাপ →")+'</button></div>';
 var sc=W.root.querySelector("#sjo-sc");if(sc)sc.oninput=function(){W.school=sc.value;};}
async function finish(){W.root.innerHTML='<div class="sjo-hero"><div>🎉</div><h1>সব প্রস্তুত!</h1><p class="mut">তোমার জন্য সাজানো হচ্ছে…</p></div>';
 var data={level:W.level,onboarded:true,goalMin:Number(W.goal)||10,onboardedAt:null};delete data.onboardedAt;
 if(W.group&&(W.level==="class9_10"||W.level==="hsc"))data.group=W.group;if(W.target)data.target=W.target;if(W.school&&W.school.trim())data.school=W.school.trim();
 try{var L=await mods(),ref=L.F.doc(L.db,"users",W.uid),d=await L.F.getDoc(ref);data.onboardedAt=L.F.serverTimestamp();
  if(d.exists())await L.F.updateDoc(ref,data);else await L.F.setDoc(ref,Object.assign({email:W.email||"",role:"student",createdAt:L.F.serverTimestamp()},data));
  W.root.remove();W=null;location.hash="#/courses?level="+data.level+(data.group?"&group="+data.group:"");reload();}
 catch(e){W.root.innerHTML='<div class="sjo-hero"><div>⚠️</div><h1>সংরক্ষণ হয়নি</h1><p class="mut">'+esc(e&&(e.code||e.message)||e)+'</p><p><button class="sjo-x" data-a="close">বন্ধ করো</button></p></div>';}}
function wiz(uid,email,levels){css();var r=document.createElement("div");r.className="sjo";r.setAttribute("role","dialog");r.setAttribute("aria-modal","true");document.body.appendChild(r);
 W={root:r,uid:uid,email:email,levels:levels,i:0,level:"",group:"",target:"",school:"",goal:""};
 r.addEventListener("click",function(ev){var b=ev.target.closest&&ev.target.closest("[data-k],[data-a]");if(!b||!W)return;
  if(b.dataset.k!==undefined){var id=steps()[W.i].id;if(id==="level"){if(W.level!==b.dataset.k){W.target="";W.group="";}W.level=b.dataset.k;}else if(id==="group")W.group=b.dataset.k;else if(id==="extra")W.target=b.dataset.k;else W.goal=b.dataset.k;draw();return;}
  var a=b.dataset.a;if(a==="back"){W.i=Math.max(0,W.i-1);draw();}
  else if(a==="skip"){try{sessionStorage.sjoSkip="1";}catch(e){}r.remove();W=null;}
  else if(a==="close"){r.remove();W=null;}
  else if(a==="next"){var s=steps();if(W.i<s.length-1){W.i++;draw();}else finish();}});
 draw();}
async function check(u){if(!u||!u.emailVerified)return;try{if(sessionStorage.sjoSkip)return;}catch(e){}if(W)return;
 try{var L=await mods(),d=await L.F.getDoc(L.F.doc(L.db,"users",u.uid)),p=d.exists()?d.data():{};
  if(p.onboarded||p.level||p.role==="admin")return;
  var levels=LEVELS;try{var c=await L.F.getDoc(L.F.doc(L.db,"settings","onboarding"));if(c.exists()&&Array.isArray(c.data().levels)&&c.data().levels.length)levels=c.data().levels;}catch(e){}
  if(!d.exists())await L.F.setDoc(L.F.doc(L.db,"users",u.uid),{name:u.displayName||"",email:u.email||"",phone:"",role:"student",agreed:L.F.serverTimestamp(),createdAt:L.F.serverTimestamp()}).catch(function(){});
  wiz(u.uid,u.email,levels);}catch(e){}}
mods().then(function(L){L.A.onAuthStateChanged(L.auth,check);}).catch(function(){});
(function(){var app=document.getElementById("app")||document.body;new MutationObserver(injectLogin).observe(app,{childList:true});window.addEventListener("hashchange",function(){setTimeout(injectLogin,80);});injectLogin();})();
function splash(){try{if(sessionStorage.sjSplash)return;sessionStorage.sjSplash="1";}catch(e){}css();var d=document.createElement("div");d.className="sjsp";d.setAttribute("aria-hidden","true");
 d.innerHTML='<div class="cube"><i class="f1">SJ</i><i class="f2">🎓</i><i class="f3">📚</i><i class="f4">💡</i></div><h1>স্টাডি যাত্রা</h1><p>Learn • Practice • Improve • Succeed</p><div class="ld"><i></i></div>';document.body.appendChild(d);
 var ms=matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches?700:2100;setTimeout(function(){d.classList.add("out");setTimeout(function(){d.remove();},550);},ms);}
 splash();
window.sjoDefaults={levels:LEVELS};
})();
