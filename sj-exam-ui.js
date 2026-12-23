/* Study Jatra — প্রফেশনাল পরীক্ষা-স্ক্রিন (ছোট প্যাচ; app.js বদলাতে হয় না)
   পরীক্ষার "শুরু করুন" বোতামে চাপলে এই স্ক্রিন খোলে। ডেটা আগের মতোই users/{uid}/results-এ জমা হয়। */
(function(){
"use strict";
var FB="https://www.gstatic.com/firebasejs/10.12.2/";
var D={bn:{
 q:"প্রশ্ন",time:"সময়",total:"মোট প্রশ্ন",min:"মিনিট",nolimit:"সময়সীমা নেই",neg:"ভুল উত্তরে কাটা",
 ititle:"পরীক্ষার নিয়ম",r1:"একটি প্রশ্নের একটিই সঠিক উত্তর বাছুন।",r2:"উত্তর নিজে থেকেই সেভ হয়। বের হয়ে গেলেও ফিরে এসে চালিয়ে যেতে পারবে।",r3:"সময় শেষ হলে উত্তর নিজে থেকেই জমা হবে।",r4:"কঠিন লাগলে 🚩 চিহ্ন দিয়ে পরে ফিরে আসো।",
 begin:"▶️ শুরু করুন",cancel:"বাতিল",exit:"বের হবেন?",exittx:"তোমার উত্তরগুলো সেভ থাকবে। তবে সময় চলতে থাকবে।",stay:"পরীক্ষায় থাকুন",leave:"বের হোন",
 prev:"আগের",next:"পরের",submit:"জমা দিন",mark:"রিভিউ",marked:"চিহ্নিত",clear:"উত্তর মুছুন",grid:"প্রশ্নতালিকা",
 sub:"জমা দিতে চাও?",sub2:"জমা দিলে আর বদলানো যাবে না।",ans:"উত্তর দেওয়া",una:"বাকি",rev:"রিভিউ",back:"ফিরে যান",yes:"✅ হ্যাঁ, জমা দিন",
 up:"সময় শেষ!",up2:"তোমার উত্তরগুলো জমা হচ্ছে…",load:"লোড হচ্ছে…",err:"পরীক্ষা খোলা যায়নি",retry:"আবার চেষ্টা",
 ok:"সঠিক",bad:"ভুল",skip:"বাদ",taken:"সময় লেগেছে",score:"নম্বর",all:"সব",
 g1:"🌟 অসাধারণ!",g2:"👍 ভালো করেছ!",g3:"💪 আরও অনুশীলন করো",again:"🔁 আবার দিন",list:"📚 পরীক্ষার তালিকা",res:"🏆 আমার ফলাফল",
 notsaved:"ফল সংরক্ষণ করা যায়নি। ইন্টারনেট দেখে স্ক্রিনশট রেখে দাও।",yours:"তোমার উত্তর",corr:"সঠিক উত্তর",why:"ব্যাখ্যা",sk:"উত্তর দেওয়া হয়নি",resumed:"আগের উত্তরগুলো ফিরিয়ে আনা হয়েছে",LT:"কখগঘ"},
en:{
 q:"Question",time:"Time",total:"Questions",min:"min",nolimit:"No time limit",neg:"Negative marking",
 ititle:"Exam rules",r1:"Choose one correct answer for each question.",r2:"Answers save automatically. You can leave and come back to continue.",r3:"Your answers are submitted automatically when time is up.",r4:"Flag hard questions with 🚩 and return later.",
 begin:"▶️ Start",cancel:"Cancel",exit:"Leave the exam?",exittx:"Your answers stay saved, but the timer keeps running.",stay:"Stay in exam",leave:"Leave",
 prev:"Prev",next:"Next",submit:"Submit",mark:"Review",marked:"Flagged",clear:"Clear answer",grid:"Questions",
 sub:"Submit your exam?",sub2:"You can't change answers after submitting.",ans:"Answered",una:"Left",rev:"Review",back:"Go back",yes:"✅ Yes, submit",
 up:"Time's up!",up2:"Submitting your answers…",load:"Loading…",err:"Couldn't open the exam",retry:"Try again",
 ok:"Correct",bad:"Wrong",skip:"Skipped",taken:"Time taken",score:"Score",all:"All",
 g1:"🌟 Excellent!",g2:"👍 Well done!",g3:"💪 Keep practising",again:"🔁 Retake",list:"📚 All exams",res:"🏆 My results",
 notsaved:"Your result could not be saved. Check your internet and keep a screenshot.",yours:"Your answer",corr:"Correct answer",why:"Explanation",sk:"Not answered",resumed:"Your earlier answers were restored",LT:"ABCD"}};
var lang=function(){return localStorage.sjLang==="en"?"en":"bn";};
var T=function(k){return D[lang()][k]||k;};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var okP=function(u){return /^https:\/\//.test(u||"")||/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u||"")?u:"";};
var pic=function(u,h){u=okP(u);return u?'<img class="sjx-img" src="'+esc(u)+'" alt="" style="max-height:'+(h||300)+'px">':"";};
var normQ=function(x){return x.o?{no:x.no||0,q:x.q,qi:x.qi||"",o:x.o,oi:x.oi||[],oe:x.oe||[],a:x.a,ex:x.ex!==undefined?x.ex:(x.e||""),exi:x.exi||""}:x;};

var CSS='.sjx{position:fixed;inset:0;z-index:9000;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;--ok:#16a34a;--bad:#dc2626;--warn:#f59e0b;font:16px/1.6 system-ui,"Noto Sans Bengali",sans-serif}'
+'.sjx *{box-sizing:border-box}.sjx button{font:inherit;cursor:pointer;border:0;border-radius:12px;padding:10px 14px;background:var(--pri);color:#fff;transition:transform .12s,opacity .12s}.sjx button:active{transform:scale(.96)}.sjx button:focus-visible{outline:3px solid var(--acc);outline-offset:2px}.sjx button.alt{background:var(--line);color:var(--ink)}.sjx button:disabled{opacity:.45}'
+'.sjx-top{display:flex;align-items:center;gap:10px;padding:10px 14px;background:var(--card);border-bottom:1px solid var(--line)}.sjx-top b{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
+'.sjx-x{width:40px;height:40px;padding:0!important;font-size:18px}.sjx-timer{font-weight:700;padding:6px 12px;border-radius:99px;background:var(--line);white-space:nowrap}.sjx-timer.w{background:#fde7c4;color:#6a4200}.sjx-timer.d{background:#fde0e0;color:#7a1111;animation:sjxp 1s infinite}'
+'@keyframes sjxp{50%{transform:scale(1.06)}}@keyframes sjxin{from{opacity:0;transform:translateY(14px) scale(.97)}}'
+'.sjx-bar{height:6px;background:var(--line)}.sjx-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--pri),var(--acc));transition:width .3s}'
+'.sjx-body{flex:1;overflow:auto;padding:16px 14px 120px}.sjx-in{max-width:760px;margin:0 auto}'
+'.sjx-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;box-shadow:var(--sh);margin:0 0 14px;animation:sjxin .25s}'
+'.sjx-chip{display:inline-flex;gap:6px;align-items:center;font-size:.85rem;padding:3px 10px;border-radius:99px;background:var(--line);margin:0 6px 8px 0}.sjx-chip.f{background:#fde7c4;color:#6a4200}'
+'.sjx-q{font-size:1.15rem;font-weight:700;white-space:pre-line;margin:2px 0 8px}.sjx-img{max-width:100%;border-radius:12px;display:block;margin:8px 0}'
+'.sjx .o{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;background:var(--bg);color:var(--ink);border:2px solid var(--line);border-radius:14px;padding:12px;margin:10px 0}.sjx .o.s{border-color:var(--pri);background:color-mix(in srgb,var(--pri) 14%,var(--bg))}'
+'.sjx .o em{font-style:normal;flex:none;width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font-weight:700;background:var(--line)}.sjx .o.s em{background:var(--pri);color:#fff}.sjx .o span{flex:1;padding-top:3px}'
+'.sjx-bot{position:fixed;left:0;right:0;bottom:0;display:flex;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line);justify-content:center}.sjx-bot button{flex:1;max-width:190px;min-height:46px}'
+'.sjx-ov{position:absolute;inset:0;background:#0009;display:flex;align-items:center;justify-content:center;padding:16px;z-index:5}.sjx-m{background:var(--card);color:var(--ink);border-radius:22px;max-width:420px;width:100%;max-height:90%;overflow:auto;padding:22px;text-align:center;animation:sjxin .22s;box-shadow:0 20px 60px #0007}'
+'.sjx-m .ic{font-size:46px;line-height:1.1}.sjx-m h3{margin:8px 0 4px;font-size:1.25rem}.sjx-m p{margin:6px 0;color:var(--mut)}.sjx-m .bt{display:flex;gap:10px;margin-top:16px;flex-wrap:wrap}.sjx-m .bt button{flex:1;min-width:120px}'
+'.sjx-li{list-style:none;padding:0;margin:12px 0;text-align:left}.sjx-li li{padding:8px 10px;border-radius:10px;background:var(--bg);margin:6px 0}.sjx-st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}.sjx-st div{background:var(--bg);border-radius:12px;padding:8px}.sjx-st b{display:block;font-size:1.3rem}'
+'.sjx-pal{display:grid;grid-template-columns:repeat(auto-fill,minmax(46px,1fr));gap:8px;margin:12px 0}.sjx-pal button{background:var(--line);color:var(--ink);padding:10px 0}.sjx-pal .a{background:var(--ok);color:#fff}.sjx-pal .f{background:var(--warn);color:#fff}.sjx-pal .c{outline:3px solid var(--pri);outline-offset:2px}'
+'.sjx-ring{width:150px;height:150px;border-radius:50%;margin:8px auto;display:grid;place-items:center}.sjx-ring div{width:116px;height:116px;border-radius:50%;background:var(--card);display:grid;place-items:center;font-size:1.7rem;font-weight:800}'
+'.sjx-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}.sjx-tabs button{background:var(--line);color:var(--ink);padding:6px 12px}.sjx-tabs button.on{background:var(--pri);color:#fff}'
+'.sjx .ro{padding:10px;border-radius:12px;margin:8px 0;background:var(--line);color:var(--ink)}.sjx .ro.r{background:#d9f5e1;color:#111}.sjx .ro.w{background:#fde0e0;color:#111}.sjx .ro p{margin:.3em 0 0;font-size:.95rem}.sjx-ex{background:var(--line);border-radius:12px;padding:10px;margin-top:10px;white-space:pre-line}'
+'@media(prefers-reduced-motion:reduce){.sjx *{animation:none!important;transition:none!important}}';

var ST=null,root=null,tm=null;
var key=function(){return"sjx_"+ST.uid+"_"+ST.id;};
var save=function(){try{localStorage.setItem(key(),JSON.stringify({start:ST.start,ans:ST.ans,mark:ST.mark}));}catch(e){}};
var dur=function(){return Number(ST.e.duration)>0?Number(ST.e.duration):0;};
var endAt=function(){return dur()?ST.start+dur()*60000:0;};
var fmt=function(s){s=Math.max(0,Math.round(s));var m=Math.floor(s/60);return m+":"+String(s%60).padStart(2,"0");};

function ensureCss(){if(document.getElementById("sjx-css"))return;var s=document.createElement("style");s.id="sjx-css";s.textContent=CSS;document.head.appendChild(s);}
function open(){ensureCss();if(!root){root=document.createElement("div");root.className="sjx";root.id="sjx";root.setAttribute("role","dialog");root.setAttribute("aria-modal","true");document.body.appendChild(root);document.body.style.overflow="hidden";root.addEventListener("click",onClick);}}
function closeAll(){clearInterval(tm);tm=null;if(root){root.remove();root=null;}document.body.style.overflow="";ST=null;}
function modal(o){var m=document.getElementById("sjx-m");if(m)m.remove();var d=document.createElement("div");d.className="sjx-ov";d.id="sjx-m";
 d.innerHTML='<div class="sjx-m" role="document"><div class="ic">'+(o.icon||"")+'</div><h3>'+esc(o.title||"")+'</h3>'+(o.html||"")+'<div class="bt">'+(o.btns||[]).map(function(b){return'<button class="'+(b.cls||"")+'" data-a="'+b.a+'">'+b.l+'</button>';}).join("")+'</div></div>';
 root.appendChild(d);var f=d.querySelector("button");if(f)f.focus();}
function unmodal(){var m=document.getElementById("sjx-m");if(m)m.remove();}

function counts(){var a=0,m=0;ST.qs.forEach(function(_,i){if(ST.ans[i]>=0)a++;if(ST.mark[i])m++;});return{a:a,u:ST.qs.length-a,m:m};}
function draw(){
 var q=ST.qs[ST.i],i=ST.i,n=ST.qs.length,c=counts(),LT=T("LT");
 root.innerHTML='<div class="sjx-top"><button class="alt sjx-x" data-a="exit" aria-label="'+esc(T("exit"))+'">✕</button><b>📝 '+esc(ST.e.title)+'</b><span class="sjx-timer" id="sjx-t">⏱️</span></div>'
 +'<div class="sjx-bar"><i style="width:'+Math.round(c.a*100/n)+'%"></i></div>'
 +'<div class="sjx-body"><div class="sjx-in"><div class="sjx-card"><span class="sjx-chip">❓ '+T("q")+' '+(i+1)+' / '+n+'</span>'+(ST.mark[i]?'<span class="sjx-chip f">🚩 '+T("marked")+'</span>':'')
 +'<div class="sjx-q">'+esc(q.q)+'</div>'+pic(q.qi,300)
 +q.o.map(function(o,j){return'<button class="o'+(ST.ans[i]===j?" s":"")+'" data-a="opt" data-j="'+j+'"><em>'+LT[j]+'</em><span>'+esc(o)+pic((q.oi||[])[j],160)+'</span></button>';}).join("")
 +(ST.ans[i]>=0?'<button class="alt" data-a="clr" style="margin-top:4px">↩️ '+T("clear")+'</button>':'')+'</div></div></div>'
 +'<div class="sjx-bot"><button class="alt" data-a="prev"'+(i===0?" disabled":"")+'>← '+T("prev")+'</button><button class="alt" data-a="grid" aria-label="'+esc(T("grid"))+'">▦ '+c.a+'/'+n+'</button><button class="alt" data-a="mark">🚩 '+T("mark")+'</button>'
 +(i===n-1?'<button data-a="sub">✅ '+T("submit")+'</button>':'<button data-a="next">'+T("next")+' →</button>')+'</div>';
 tick();
}
function tick(){var el=document.getElementById("sjx-t");if(!el||!ST)return;var e=endAt();
 if(!e){el.textContent="♾️ "+T("nolimit");return;}
 var left=(e-Date.now())/1000;el.textContent="⏱️ "+fmt(left);el.className="sjx-timer"+(left<=60?" d":left<=300?" w":"");
 if(left<=0&&!ST.done){ST.done=true;clearInterval(tm);modal({icon:"⏰",title:T("up"),html:"<p>"+T("up2")+"</p>"});setTimeout(function(){finish(true);},900);}}
function go(i){ST.i=Math.max(0,Math.min(ST.qs.length-1,i));draw();}
function onClick(ev){var b=ev.target.closest&&ev.target.closest("[data-a]");if(!b||!ST)return;var a=b.dataset.a,i=ST.i;
 if(a==="opt"){var j=+b.dataset.j;ST.ans[i]=ST.ans[i]===j?-1:j;save();draw();}
 else if(a==="clr"){ST.ans[i]=-1;save();draw();}
 else if(a==="prev")go(i-1);else if(a==="next")go(i+1);
 else if(a==="mark"){ST.mark[i]=!ST.mark[i];save();draw();}
 else if(a==="grid")palette();
 else if(a==="pj"){unmodal();go(+b.dataset.n);}
 else if(a==="close")unmodal();
 else if(a==="exit")modal({icon:"🚪",title:T("exit"),html:"<p>"+T("exittx")+"</p>",btns:[{l:T("stay"),a:"close"},{l:T("leave"),a:"leave",cls:"alt"}]});
 else if(a==="leave"){closeAll();}
 else if(a==="sub")confirmSubmit();
 else if(a==="go"){finish(false);}
 else if(a==="tab"){ST.tab=b.dataset.t;result();}
 else if(a==="again"){var id=ST.id;closeAll();begin(id);}
 else if(a==="list"){closeAll();location.hash="#/exams";}
 else if(a==="res"){closeAll();location.hash="#/results";}}
function palette(){var c=counts();modal({icon:"▦",title:T("grid"),html:'<div class="sjx-st"><div><b>'+c.a+'</b>'+T("ans")+'</div><div><b>'+c.u+'</b>'+T("una")+'</div><div><b>'+c.m+'</b>'+T("rev")+'</div></div><div class="sjx-pal">'
 +ST.qs.map(function(_,k){return'<button data-a="pj" data-n="'+k+'" class="'+(ST.mark[k]?"f":ST.ans[k]>=0?"a":"")+(k===ST.i?" c":"")+'">'+(k+1)+'</button>';}).join("")+'</div>',
 btns:[{l:T("back"),a:"close",cls:"alt"},{l:"✅ "+T("submit"),a:"sub"}]});}
function confirmSubmit(){var c=counts();modal({icon:c.u?"🤔":"📤",title:T("sub"),html:'<div class="sjx-st"><div><b>'+c.a+'</b>'+T("ans")+'</div><div><b>'+c.u+'</b>'+T("una")+'</div><div><b>'+c.m+'</b>'+T("rev")+'</div></div><p>'+T("sub2")+'</p>',btns:[{l:T("back"),a:"close",cls:"alt"},{l:T("yes"),a:"go"}]});}

async function finish(auto){
 if(!ST)return;ST.done=true;clearInterval(tm);unmodal();
 var S0=ST,qs=S0.qs,neg=Number(S0.e.neg)||0,c=0,w=0,s=0,k0=key();
 qs.forEach(function(x,i){var a=S0.ans[i];if(!(a>=0))s++;else if(a===x.a)c++;else w++;});
 var score=Math.round((c-w*neg)*100)/100,e=endAt(),used=Math.round(((e?Math.min(Date.now(),e):Date.now())-S0.start)/1000);
 var R=S0.R={c:c,w:w,s:s,score:score,used:used,saved:null};S0.tab="all";result();
 try{var L=await load();await L.f.addDoc(L.f.collection(L.db,"users",S0.uid,"results"),{examId:S0.id,title:S0.e.title,score:score,total:qs.length,correct:c,wrong:w,skipped:s,seconds:used,answers:S0.ans,at:L.f.serverTimestamp()});R.saved=true;
  try{localStorage.removeItem(k0);}catch(x){}
  board(L,S0,R);}catch(x){R.saved=false;}
 if(root&&ST===S0)result();}
/* লিডারবোর্ড: প্রতি পরীক্ষায় শুধু প্রথমবারের ফল জমা হয় (আবার দিলে Rules নিজেই আটকায়)। নাম ডিফল্টভাবে লুকানো। */
async function board(L,S0,R){try{var f=L.f,db=L.db,show=false,name=(L.user&&L.user.displayName)||"";
 try{var u=await f.getDoc(f.doc(db,"users",S0.uid));if(u.exists()){var d=u.data();show=d.lbShow===true;name=d.name||name;}}catch(x){}
 var pc=Math.max(0,Math.round(R.score*100/(S0.qs.length||1)));
 await f.setDoc(f.doc(db,"leaderboard",S0.id+"_"+S0.uid),{uid:S0.uid,examId:S0.id,examTitle:S0.e.title,name:name||"শিক্ষার্থী",score:R.score,total:S0.qs.length,pct:pc,seconds:R.used,hidden:!show,at:f.serverTimestamp()});}catch(x){}}

function result(){var pb=root.querySelector(".sjx-body"),prev=pb?pb.scrollTop:0,R=ST.R,n=ST.qs.length,pc=Math.max(0,Math.round(R.score*100/(n||1))),LT=T("LT"),f=ST.tab;
 var rows=ST.qs.map(function(x,i){return{x:x,i:i,a:ST.ans[i]};}).filter(function(r){return f==="all"||(f==="ok"&&r.a===r.x.a)||(f==="bad"&&r.a>=0&&r.a!==r.x.a)||(f==="skip"&&!(r.a>=0));});
 var col=pc>=80?"var(--ok)":pc>=50?"var(--warn)":"var(--bad)";
 root.innerHTML='<div class="sjx-top"><b>🏆 '+esc(ST.e.title)+'</b></div><div class="sjx-body"><div class="sjx-in">'
 +'<div class="sjx-card" style="text-align:center"><div class="sjx-ring" style="background:conic-gradient('+col+' '+pc+'%,var(--line) 0)"><div>'+pc+'%</div></div>'
 +'<h2 style="margin:4px 0">'+(pc>=80?T("g1"):pc>=50?T("g2"):T("g3"))+'</h2><p class="mut" style="color:var(--mut)">'+T("score")+': <b>'+R.score+' / '+n+'</b></p>'
 +'<div class="sjx-st" style="grid-template-columns:repeat(4,1fr)"><div><b style="color:var(--ok)">'+R.c+'</b>'+T("ok")+'</div><div><b style="color:var(--bad)">'+R.w+'</b>'+T("bad")+'</div><div><b>'+R.s+'</b>'+T("skip")+'</div><div><b>'+fmt(R.used)+'</b>'+T("taken")+'</div></div>'
 +(R.saved===false?'<p style="color:var(--bad)">⚠️ '+T("notsaved")+'</p>':'')
 +'<div class="bt" style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button data-a="again">'+T("again")+'</button><button class="alt" data-a="list">'+T("list")+'</button><button class="alt" data-a="res">'+T("res")+'</button></div></div>'
 +'<div class="sjx-tabs">'+[["all",T("all")],["ok","✅ "+T("ok")],["bad","❌ "+T("bad")],["skip","⏭️ "+T("skip")]].map(function(t){return'<button data-a="tab" data-t="'+t[0]+'" class="'+(f===t[0]?"on":"")+'">'+t[1]+'</button>';}).join("")+'</div>'
 +rows.map(function(r){var x=r.x,a=r.a;return'<div class="sjx-card"><b>'+(a===x.a?"✅":a>=0?"❌":"⏭️")+' '+(r.i+1)+'. '+esc(x.q)+'</b>'+pic(x.qi,260)
  +x.o.map(function(o,j){return'<div class="ro '+(j===x.a?"r":j===a?"w":"")+'"><b>'+(j===x.a?"✅":j===a?"❌":"▫️")+' '+LT[j]+') '+esc(o)+'</b>'+(j===a?' <small>('+T("yours")+')</small>':'')+pic((x.oi||[])[j],140)+((x.oe||[])[j]?'<p>💡 '+esc(x.oe[j])+'</p>':'')+'</div>';}).join("")
  +(a>=0?'':'<p style="color:var(--mut)">'+T("sk")+'</p>')+((x.ex||x.exi)?'<div class="sjx-ex"><b>'+T("why")+'</b><br>'+esc(x.ex||"")+pic(x.exi,240)+'</div>':'')+'</div>';}).join("")
 +'</div></div>';
 var body=root.querySelector(".sjx-body");if(body)body.scrollTop=prev;}

var load=function(){return window.sjxLoad?window.sjxLoad():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-firestore.js")]).then(function(r){var app=r[0].getApp();return{db:r[2].getFirestore(app),user:r[1].getAuth(app).currentUser,f:r[2]};});};
async function begin(id){
 open();root.innerHTML='<div class="sjx-body"><div class="sjx-in" style="text-align:center;padding-top:30vh">⏳ '+T("load")+'</div></div>';
 try{var L=await load();if(!L.user)throw new Error("login");
  var d=await L.f.getDoc(L.f.doc(L.db,"exams",id));if(!d.exists())throw new Error("none");var e=d.data(),qs;
  if(e.qs&&e.qs.length)qs=e.qs.map(normQ);else{var sn=await L.f.getDocs(L.f.collection(L.db,"exams",id,"qs"));qs=sn.docs.map(function(x){return Object.assign({id:x.id},normQ(x.data()));}).sort(function(a,b){return(a.no||0)-(b.no||0);});}
  qs=qs.filter(function(x){return x.o&&x.o.length>=2;});if(!qs.length)throw new Error("empty");
  ST={e:e,id:id,qs:qs,uid:L.user.uid,ans:qs.map(function(){return-1;}),mark:qs.map(function(){return false;}),i:0,start:0,done:false};
  var sv=null;try{sv=JSON.parse(localStorage.getItem(key()));}catch(x){}
  if(sv&&sv.start){ST.start=sv.start;ST.ans=qs.map(function(_,k){return sv.ans&&sv.ans[k]>=0?sv.ans[k]:-1;});ST.mark=qs.map(function(_,k){return!!(sv.mark&&sv.mark[k]);});
   if(endAt()&&Date.now()>=endAt()){ST.done=true;return finish(true);}
   run();var tt=document.createElement("div");tt.className="sjx-ov";tt.id="sjx-m";tt.style.cssText="inset:auto 0 90px 0;background:none;pointer-events:none";tt.innerHTML='<div class="sjx-m" style="padding:10px 16px;max-width:360px">✅ '+T("resumed")+'</div>';root.appendChild(tt);setTimeout(function(){if(tt.parentNode)tt.remove();},2500);return;}
  draw0();
 }catch(x){root.innerHTML="";ST=null;modal({icon:"⚠️",title:T("err"),html:"<p>"+esc(x&&x.message||x)+"</p>",btns:[{l:T("retry"),a:"again2"},{l:T("cancel"),a:"leave",cls:"alt"}]});
  root.querySelector('[data-a="again2"]').onclick=function(){closeAll();begin(id);};root.querySelector('[data-a="leave"]').onclick=closeAll;}
}
function draw0(){var e=ST.e,neg=Number(e.neg)||0;root.innerHTML="";
 modal({icon:"📝",title:e.title,html:'<div class="sjx-st"><div><b>'+ST.qs.length+'</b>'+T("total")+'</div><div><b>'+(dur()?dur():"♾️")+'</b>'+(dur()?T("min"):"")+'</div><div><b>'+(neg?"−"+neg:"০")+'</b>'+T("neg")+'</div></div><ul class="sjx-li"><li>☑️ '+T("r1")+'</li><li>💾 '+T("r2")+'</li><li>⏰ '+T("r3")+'</li><li>🚩 '+T("r4")+'</li></ul>',
  btns:[{l:T("cancel"),a:"leave",cls:"alt"},{l:T("begin"),a:"st"}]});
 root.querySelector('[data-a="leave"]').onclick=closeAll;
 root.querySelector('[data-a="st"]').onclick=function(){ST.start=Date.now();save();run();};}
function run(){draw();clearInterval(tm);tm=setInterval(tick,1000);}

document.addEventListener("click",function(ev){
 var b=ev.target&&ev.target.closest&&ev.target.closest("#st");if(!b||!/^#\/exam\?/.test(location.hash))return;
 var id=new URLSearchParams(location.hash.split("?")[1]||"").get("id");if(!id)return;
 ev.stopImmediatePropagation();ev.preventDefault();begin(id);
},true);
window.addEventListener("hashchange",function(){if(root&&!/^#\/exam\?/.test(location.hash))closeAll();});
document.addEventListener("keydown",function(ev){if(!root||!ST||ST.done||!ST.start)return;if(document.getElementById("sjx-m"))return;
 if(ev.key==="ArrowRight")go(ST.i+1);else if(ev.key==="ArrowLeft")go(ST.i-1);});
})();
