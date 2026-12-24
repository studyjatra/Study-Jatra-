/* Study Jatra — নতুন হোম পাতা (ছোট প্যাচ; app.js বদলাতে হয় না)
   লগইন করা ও শ্রেণি বাছাই করা Student-এর জন্য: স্ট্রিক, XP, আজকের লক্ষ্য, "আজকের যাত্রা" এবং শুধু তার জন্য সাজানো গোল-কোণা কার্ড।
   কার্ড বদলানো: Firestore settings/ui ডকুমেন্টে homeCards তালিকা (k, t, e=আইকন, c=রং, img=ছবির লিংক, h=লিংক, on=false হলে লুকানো)। */
(function(){"use strict";
var FB="https://www.gstatic.com/firebasejs/10.12.2/";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var okU=function(u){return /^https:\/\//.test(u||"")||/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u||"")?u:"";};
var LV={class5:"ক্লাস ৫",class6:"ক্লাস ৬",class7:"ক্লাস ৭",class8:"ক্লাস ৮",class9_10:"ক্লাস ৯–১০ / SSC",hsc:"HSC",admission:"অ্যাডমিশন",ielts:"IELTS",skill:"স্কিল ডেভেলপমেন্ট"};
var GR={sci:"বিজ্ঞান",com:"ব্যবসায় শিক্ষা",art:"মানবিক"};
var CARDS=[{k:"courses",t:"কোর্স",e:"📚",c:"#CFE3FF",h:"#/courses?level={level}&group={group}"},{k:"exams",t:"পরীক্ষা",e:"📝",c:"#FFE3A3",h:"#/exams"},{k:"bank",t:"প্রশ্নব্যাংক",e:"🏦",c:"#D6F2DC",h:"#/bank"},
 {k:"study",t:"পড়ার টাইমার",e:"⏱️",c:"#E3D8FF",h:"#/study"},{k:"results",t:"ফলাফল ও র‍্যাঙ্ক",e:"🏆",c:"#FFD0D0",h:"#/results"},{k:"notices",t:"নোটিশ",e:"📢",c:"#CDEFF2",h:"#/notices"}];
var CSS='#sjhm{max-width:900px;margin:0 auto}#sjhm h2{margin:22px 0 10px}#sjhm .top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}#sjhm .chip{display:inline-block;background:var(--line);border-radius:99px;padding:3px 12px;font-size:.9rem}'
+'#sjhm .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}#sjhm .stats a,#sjhm .stats div{background:var(--card);border:1px solid var(--line);border-radius:20px;box-shadow:var(--sh);padding:12px 6px;text-align:center;color:inherit;text-decoration:none}#sjhm .stats b{display:block;font-size:1.5rem}'
+'#sjhm .bar{height:14px;border-radius:99px;background:var(--line);overflow:hidden;margin:6px 0}#sjhm .bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#F4B400,#FFD866);transition:width .5s}'
+'#sjhm .path{display:flex;flex-direction:column;align-items:center;gap:22px;padding:6px 0 4px}#sjhm .nd{display:flex;flex-direction:column;align-items:center;text-decoration:none;color:inherit;text-align:center;position:relative;width:200px}'
+'#sjhm .nd i{font-style:normal;width:76px;height:76px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:2rem;background:var(--line);box-shadow:0 6px 0 #0002;transition:transform .12s}#sjhm .nd:active i{transform:translateY(3px);box-shadow:0 3px 0 #0002}'
+'#sjhm .nd.done i{background:#2DB36B;color:#fff;box-shadow:0 6px 0 #1E8A50}#sjhm .nd.cur i{background:#F4B400;box-shadow:0 6px 0 #B98500,0 0 0 9px #F4B40040;animation:sjhp 1.8s ease-in-out infinite}#sjhm .nd small{color:var(--mut);display:block;margin-top:6px}@keyframes sjhp{50%{transform:scale(1.07)}}'
+'#sjhm .grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(min-width:700px){#sjhm .grid2{grid-template-columns:repeat(3,1fr)}}'
+'#sjhm .hc{aspect-ratio:1/0.95;border-radius:26px;border:2px solid var(--line);box-shadow:0 5px 0 var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:10px;text-decoration:none;color:#17215E;font-weight:700;text-align:center;background-size:cover;background-position:center;transition:transform .12s}'
+'#sjhm .hc:active{transform:scale(.96)}#sjhm .hc span{font-size:2.6rem;line-height:1}#sjhm .hc em{font-style:normal;background:#ffffffd9;border-radius:12px;padding:1px 10px}#sjhm .foot{margin:22px 0 8px;text-align:center}'
+'@media(prefers-reduced-motion:reduce){#sjhm .nd.cur i{animation:none}#sjhm *{transition:none!important}}';
function css(){if(document.getElementById("sjhm-css"))return;var s=document.createElement("style");s.id="sjhm-css";s.textContent=CSS;document.head.appendChild(s);}
var dk=function(d){return d.toLocaleDateString("en-CA");};
var mods=function(){return window.sjhLoad?window.sjhLoad():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-firestore.js")]).then(function(r){var a=r[0].getApp();return{db:r[2].getFirestore(a),user:r[1].getAuth(a).currentUser,f:r[2]};});};
function streakOf(days){var n=0,d=new Date();if(!days[dk(d)])d.setDate(d.getDate()-1);while(days[dk(d)]){n++;d.setDate(d.getDate()-1);}return n;}
async function build(){
 var L=await mods(),u=L.user;if(!u)return null;var f=L.f,db=L.db,uid=u.uid;
 var ud=await f.getDoc(f.doc(db,"users",uid));if(!ud.exists())return null;var p=ud.data();if(!p.level||!LV[p.level])return null;
 var res=await Promise.all([f.getDocs(f.collection(db,"users",uid,"study")),f.getDocs(f.collection(db,"users",uid,"results")),f.getDocs(f.collection(db,"users",uid,"enrollments")),f.getDoc(f.doc(db,"settings","ui")).catch(function(){return null;})]);
 var days={},mins={},xp=0,today=dk(new Date());
 res[0].docs.forEach(function(d){var x=d.data();if(!x.day)return;days[x.day]=1;mins[x.day]=(mins[x.day]||0)+(Number(x.sec)||0)/60;});
 var allMin=0;Object.keys(mins).forEach(function(k){allMin+=mins[k];});
 var examToday=false;
 res[1].docs.forEach(function(d){var r=d.data(),sec=r.at&&r.at.seconds;if(sec){var k=dk(new Date(sec*1000));days[k]=1;if(k===today)examToday=true;}xp+=(r.correct!=null?Number(r.correct):Math.max(0,Math.round(Number(r.score)||0)))*10;});
 xp+=Math.floor(allMin);
 var en=res[2].docs.map(function(d){return d.data();}).sort(function(a,b){return((b.at&&b.at.seconds)||0)-((a.at&&a.at.seconds)||0);});
 var cfg=res[3]&&res[3].exists&&res[3].exists()?res[3].data():{};
 var goal=Number(p.goalMin)||10,tm=Math.round(mins[today]||0),pct=Math.min(100,Math.round(tm*100/goal)),st=streakOf(days),lvl=Math.floor(xp/500)+1;
 var cards=Array.isArray(cfg.homeCards)&&cfg.homeCards.length?cfg.homeCards:CARDS;
 var g=p.group&&p.group!=="all"?p.group:"";
 var nodes=[{done:tm>=goal,e:"⏱️",t:"আজ পড়ো",s:tm+" / "+goal+" মিনিট",h:"#/study"},{done:examToday,e:"📝",t:"একটা পরীক্ষা দাও",s:examToday?"আজ দেওয়া হয়েছে":"নিজেকে যাচাই করো",h:"#/exams"},
  {done:false,e:"📚",t:en[0]?"কোর্স চালিয়ে যাও":"কোর্স দেখো",s:en[0]?esc(en[0].title||""):"তোমার শ্রেণির কোর্স",h:en[0]?"#/course?id="+encodeURIComponent(en[0].courseId||""):"#/courses?level="+p.level+(g?"&group="+g:"")}];
 var cur=nodes.findIndex(function(n){return!n.done;}),off=[0,46,-30];
 var h='<section id="sjhm"><div class="top"><div><div style="color:var(--mut)">👋 স্বাগতম</div><h1 style="margin:0">'+esc(p.name||"শিক্ষার্থী")+'</h1></div><span class="chip">'+esc(LV[p.level])+(g&&GR[g]?" · "+esc(GR[g]):"")+'</span></div>'
  +'<div class="stats"><div><b>🔥 '+st+'</b>দিনের স্ট্রিক</div><div><b>⭐ '+xp+'</b>XP · লেভেল '+lvl+'</div><a href="#/study"><b>🎯 '+pct+'%</b>আজকের লক্ষ্য</a></div>'
  +'<div class="bar" aria-label="আজকের লক্ষ্য"><i style="width:'+pct+'%"></i></div><div style="color:var(--mut);font-size:.9rem">প্রতি সঠিক উত্তরে ১০ XP, প্রতি ১ মিনিট পড়ায় ১ XP।</div>'
  +'<h2>🛤️ '+esc(cfg.homePathTitle||"আজকের যাত্রা")+'</h2><div class="path">'+nodes.map(function(n,i){return'<a class="nd '+(n.done?"done":i===cur?"cur":"")+'" href="'+esc(n.h)+'" style="margin-left:'+off[i]+'px"><i>'+(n.done?"✓":n.e)+'</i><b style="margin-top:8px">'+n.t+'</b><small>'+n.s+'</small></a>';}).join("")+'</div>'
  +'<h2>'+esc(cfg.homeCardsTitle||"আমার শ্রেণির জন্য")+'</h2><div class="grid2">'+cards.filter(function(c){return c&&c.on!==false;}).map(function(c){var bg=okU(c.img)?"background-image:linear-gradient(#0000,#0009),url("+esc(c.img)+");color:#fff":"background:"+esc(c.c||"#E8EEFF");
   var hr=String(c.h||"#/").replace("{level}",p.level).replace("{group}",g);return'<a class="hc" href="'+esc(hr)+'" style="'+bg+'"><span>'+esc(c.e||"")+'</span><em>'+esc(c.t)+'</em></a>';}).join("")+'</div>'
  +'<p class="foot"><a href="#/profile">✏️ প্রোফাইল / শ্রেণি বদলাও</a> · <a href="#/courses">অন্য শ্রেণির কোর্স দেখো</a></p></section>';
 return h;}
var busy=false;
function check(){var app=document.getElementById("app");if(!app||!/^(#\/?)?$/.test(location.hash))return;
 if(busy||app.querySelector("#sjhm")||!app.querySelector(".hero"))return;busy=true;css();var tmr=setTimeout(function(){app.style.visibility="";},4000);app.style.visibility="hidden";
 build().then(function(h){if(h&&/^(#\/?)?$/.test(location.hash)&&app.querySelector(".hero"))app.innerHTML=h;}).catch(function(){}).then(function(){clearTimeout(tmr);app.style.visibility="";busy=false;});}
var app=document.getElementById("app")||document.body;new MutationObserver(check).observe(app,{childList:true});window.addEventListener("hashchange",function(){setTimeout(check,60);});check();
})();
