/* Study Jatra — "আমার ফলাফল" পাতায় বিশ্লেষণ ও ভুল প্রশ্নের খাতা (ছোট প্যাচ; app.js বদলাতে হয় না) */
(function(){
"use strict";
var FB="https://www.gstatic.com/firebasejs/10.12.2/";
var D={bn:{h:"📊 আমার বিশ্লেষণ",n:"পরীক্ষা দেওয়া",avg:"গড় নম্বর",best:"সেরা ফল",sub:"বিষয় অনুযায়ী ফল",oth:"অন্যান্য",weak:"মনোযোগ দরকার",wk2:"এই বিষয়ে আরও অনুশীলন করো",go:"পরীক্ষা দেখো",
 mb:"📕 ভুল প্রশ্নের খাতা",none:"এখনো কোনো ভুল প্রশ্ন জমা হয়নি। নতুন পরীক্ষা দিলে ভুলগুলো এখানে জমবে।",yours:"তোমার উত্তর",corr:"সঠিক উত্তর",more:"আরও দেখুন",again:"🔁 আবার দাও",load:"বিশ্লেষণ তৈরি হচ্ছে…",err:"বিশ্লেষণ লোড করা যায়নি",LT:"কখগঘ",trend:"শেষ পরীক্ষাগুলো",note:"শুধু নতুন স্ক্রিনে দেওয়া পরীক্ষার ভুল এখানে জমে।"},
en:{h:"📊 My analysis",n:"Exams taken",avg:"Average",best:"Best",sub:"Performance by subject",oth:"Other",weak:"Needs attention",wk2:"Practise this subject more",go:"See exams",
 mb:"📕 Mistake book",none:"No mistakes saved yet. Mistakes from new exams will collect here.",yours:"Your answer",corr:"Correct answer",more:"Show more",again:"🔁 Retake",load:"Building your analysis…",err:"Couldn't load the analysis",LT:"ABCD",trend:"Recent exams",note:"Only mistakes from exams taken on the new screen are saved here."}};
var T=function(k){return D[localStorage.sjLang==="en"?"en":"bn"][k]||k;};
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var normQ=function(x){return x.o?{q:x.q,o:x.o,oe:x.oe||[],a:x.a,ex:x.ex!==undefined?x.ex:(x.e||"")}:x;};
var load=function(){return window.sjpLoad?window.sjpLoad():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-firestore.js")]).then(function(r){var a=r[0].getApp();return{db:r[2].getFirestore(a),user:r[1].getAuth(a).currentUser,f:r[2]};});};
var CSS='#sjp{margin-top:22px}#sjp h2{margin:.2em 0 .5em}#sjp .st{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center}#sjp .st div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 6px;box-shadow:var(--sh)}#sjp .st b{display:block;font-size:1.5rem}'
+'#sjp .bar{height:12px;border-radius:99px;background:var(--line);overflow:hidden;margin:4px 0 12px}#sjp .bar i{display:block;height:100%;border-radius:99px}#sjp .mb{border-top:1px solid var(--line);padding:12px 0}#sjp .mb:first-child{border-top:0}'
+'#sjp .ok{color:#16a34a}#sjp .bad{color:#dc2626}#sjp .tip{background:#fde7c4;color:#6a4200;border-radius:12px;padding:10px;margin:10px 0}#sjp .trend{display:flex;gap:6px;align-items:flex-end;height:64px;margin:6px 0}#sjp .trend i{flex:1;border-radius:6px 6px 0 0;background:var(--pri);min-height:4px}'
+'#sjp .ex{background:var(--line);border-radius:10px;padding:8px 10px;margin-top:6px;white-space:pre-line}';
function css(){if(document.getElementById("sjp-css"))return;var s=document.createElement("style");s.id="sjp-css";s.textContent=CSS;document.head.appendChild(s);}
var pct=function(r){return r.total?Math.max(0,Math.round(r.score*100/r.total)):0;};
var col=function(p){return p>=80?"#16a34a":p>=50?"#f59e0b":"#dc2626";};

async function build(box){
 var L=await load();if(!L.user)return;var f=L.f,db=L.db,uid=L.user.uid;
 var rs=(await f.getDocs(f.collection(db,"users",uid,"results"))).docs.map(function(d){return d.data();}).sort(function(a,b){return((b.at&&b.at.seconds)||0)-((a.at&&a.at.seconds)||0);});
 if(!rs.length){box.remove();return;}
 var avg=Math.round(rs.reduce(function(s,r){return s+pct(r);},0)/rs.length),best=Math.max.apply(null,rs.map(pct));
 var ids=[];rs.forEach(function(r){if(r.examId&&ids.indexOf(r.examId)<0)ids.push(r.examId);});ids=ids.slice(0,40);
 var meta={};await Promise.all(ids.map(function(id){return f.getDoc(f.doc(db,"exams",id)).then(function(d){if(d.exists())meta[id]=d.data();}).catch(function(){});}));
 var by={};rs.forEach(function(r){var m=meta[r.examId],k=(m&&m.subject)||T("oth");(by[k]=by[k]||[]).push(pct(r));});
 var subs=Object.keys(by).map(function(k){return{k:k,n:by[k].length,p:Math.round(by[k].reduce(function(a,b){return a+b;},0)/by[k].length)};}).sort(function(a,b){return a.p-b.p;});
 var weak=subs.filter(function(s){return s.p<60&&s.k!==T("oth");}).slice(0,2);
 var last=rs.slice(0,8).reverse();
 // ভুল প্রশ্ন: প্রতিটি পরীক্ষার সর্বশেষ চেষ্টা, যেখানে answers সংরক্ষিত
 var seen={},tries=[];rs.forEach(function(r){if(r.examId&&Array.isArray(r.answers)&&!seen[r.examId]&&tries.length<6){seen[r.examId]=1;tries.push(r);}});
 var wrongs=[];
 await Promise.all(tries.map(async function(r){try{var e=meta[r.examId]||{},qs;
   if(e.qs&&e.qs.length)qs=e.qs.map(normQ);else{var sn=await f.getDocs(f.collection(db,"exams",r.examId,"qs"));qs=sn.docs.map(function(d){var x=d.data();return Object.assign({no:x.no||0},normQ(x));}).sort(function(a,b){return(a.no||0)-(b.no||0);});}
   qs=qs.filter(function(x){return x.o;});
   qs.forEach(function(x,i){var a=r.answers[i];if(a>=0&&a!==x.a)wrongs.push({t:r.title,id:r.examId,x:x,a:a});});}catch(e2){}}));
 var LT=T("LT"),shown=8;
 function paint(){
  box.innerHTML='<h2>'+T("h")+'</h2><div class="st"><div><b>'+rs.length+'</b>'+T("n")+'</div><div><b style="color:'+col(avg)+'">'+avg+'%</b>'+T("avg")+'</div><div><b style="color:'+col(best)+'">'+best+'%</b>'+T("best")+'</div></div>'
  +'<div class="card"><b>'+T("trend")+'</b><div class="trend">'+last.map(function(r){var p=pct(r);return'<i title="'+p+'%" style="height:'+Math.max(4,p)+'%;background:'+col(p)+'"></i>';}).join("")+'</div></div>'
  +'<div class="card"><b>'+T("sub")+'</b><div style="margin-top:8px">'+subs.map(function(s){return'<div style="display:flex;justify-content:space-between"><span>'+esc(s.k)+' <small class="mut">('+s.n+')</small></span><b style="color:'+col(s.p)+'">'+s.p+'%</b></div><div class="bar"><i style="width:'+s.p+'%;background:'+col(s.p)+'"></i></div>';}).join("")+'</div>'
  +weak.map(function(w){return'<div class="tip">⚠️ <b>'+esc(w.k)+'</b> — '+T("wk2")+' <a href="#/exams?s='+encodeURIComponent(w.k)+'">'+T("go")+' →</a></div>';}).join("")+'</div>'
  +'<div class="card"><b>'+T("mb")+' ('+wrongs.length+')</b>'+(wrongs.length?wrongs.slice(0,shown).map(function(w){var x=w.x;var why=(x.oe&&x.oe[x.a])||"";return'<div class="mb"><span class="badge">'+esc(w.t)+'</span><p style="margin:.4em 0"><b>'+esc(x.q)+'</b></p><div class="bad">❌ '+T("yours")+': '+LT[w.a]+') '+esc(x.o[w.a])+'</div><div class="ok">✅ '+T("corr")+': '+LT[x.a]+') '+esc(x.o[x.a])+'</div>'
   +((why||x.ex)?'<div class="ex">💡 '+esc(why||x.ex)+(why&&x.ex?"\n"+esc(x.ex):"")+'</div>':"")+'<p style="margin:.5em 0 0"><a href="#/exam?id='+esc(w.id)+'">'+T("again")+'</a></p></div>';}).join("")
   +(wrongs.length>shown?'<p><button class="alt" id="sjp-more">'+T("more")+' ▾</button></p>':"")
   :'<p class="mut">'+T("none")+'</p>')+'<p class="mut" style="font-size:.85rem">'+T("note")+'</p></div>';
  var b=box.querySelector("#sjp-more");if(b)b.onclick=function(){shown+=10;paint();};}
 paint();
}
var busy=false;
function check(){var app=document.getElementById("app");if(!app||!/^#\/results/.test(location.hash))return;
 if(app.querySelector(".sjs")||!app.querySelector("h1")||app.querySelector("#sjp")||busy)return;
 css();var box=document.createElement("section");box.id="sjp";box.innerHTML='<p class="mut">⏳ '+T("load")+'</p>';app.appendChild(box);busy=true;
 build(box).catch(function(e){box.innerHTML='<p class="mut">'+T("err")+'</p>';}).finally(function(){busy=false;});}
var app=document.getElementById("app")||document.body;
new MutationObserver(check).observe(app,{childList:true});
window.addEventListener("hashchange",function(){setTimeout(check,50);});
check();
})();
