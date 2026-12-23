/* Study Jatra — "টেক্সট থেকে একসঙ্গে যোগ" উন্নত সংস্করণ (ছোট প্যাচ; app.js বদলাতে হয় না)
   • নানা ধরনের লেখা পড়ে: ক) (ক) A) ... "উত্তর:" / "সঠিক উত্তর:" ...
   • প্রতিটি অপশনের নিচে "ব্যাখ্যা:" দিলে সেটা ওই অপশনের ব্যাখ্যা হয়; "উত্তর:" লাইনের পরের "ব্যাখ্যা:" হয় পুরো প্রশ্নের ব্যাখ্যা। */
(function(){
const LET="কখগঘ",UP="ABCD";
const parseQ=txt=>{const qs=[],bad=[];
const lines=String(txt||"").replace(/\r/g,"").split("\n").map(x=>x.trim());
let cur=null,n=0,tgt=null,blank=false;
const idx=c=>{c=String(c||"").charAt(0).toUpperCase();return Math.max(LET.indexOf(c),UP.indexOf(c));};
const start=()=>({q:"",o:[],w:[],a:-1,e:""});
const fin=()=>{if(!cur)return;n++;if(cur.q&&cur.o.length>=2&&cur.o.length<=4&&cur.a>=0&&cur.a<cur.o.length)qs.push({q:cur.q,o:cur.o,a:cur.a,e:cur.e,w:cur.o.map((_,i)=>cur.w[i]||"")});else bad.push(n);cur=null;tgt=null;};
const add=t=>{if(tgt==="q")cur.e+=(cur.e?" ":"")+t;else cur.w[tgt]=(cur.w[tgt]?cur.w[tgt]+" ":"")+t;};
const numQ=/^(?:প্রশ্ন|Q(?:uestion)?)?\s*[\d১২৩৪৫৬৭৮৯০]+\s*[.)।:]\s*\S/i;
for(const l of lines){let m;if(!l){blank=true;continue;}const wasBlank=blank;blank=false;
 if(m=l.match(/^(?:সঠিক\s*)?(?:উত্তর|ans(?:wer)?|correct(?:\s*answer)?)\s*[:：\-–]\s*(.+)$/i)){
  if(!cur)cur=start();tgt=null;let v=m[1].trim(),k=-1;
  const mm=v.match(/^[(（\[]?\s*([কখগঘABCDabcd])\s*[)）\].।:]?(?:\s|$)/);
  if(mm)k=idx(mm[1]);else{const t=v.replace(/^[(（\[]?[কখগঘABCDabcd][)）\].।]\s*/,"").trim();k=cur.o.findIndex(x=>x===v||x===t);}
  if(k<0){const d=v.charAt(0);k=Math.max("১২৩৪".indexOf(d),"1234".indexOf(d));}
  cur.a=k;continue;}
 if(m=l.match(/^(?:ব্যাখ্যা|সমাধান|কারণ|exp(?:lanation)?|solution)\s*[:：\-–]\s*(.*)$/i)){
  if(!cur)cur=start();
  if(cur.a<0&&cur.o.length)tgt=cur.o.length-1;else tgt="q";
  add(m[1].trim());continue;}
 if(m=l.match(/^[(（\[]?\s*([কখগঘABCDabcd])\s*[)）\].।:]\s*(.*)$/)){
  if(cur&&cur.o.length>=4&&(cur.a>=0||tgt!=null))fin();
  if(!cur)cur=start();cur.o.push(m[2].trim());tgt=null;continue;}
 if(cur&&tgt!=null&&!wasBlank&&!numQ.test(l)){add(l);continue;}
 if(cur&&(tgt!=null||(cur.o.length&&(cur.a>=0||cur.o.length>=4))))fin();
 if(!cur)cur=start();
 cur.q+=(cur.q?" ":"")+l.replace(/^(?:প্রশ্ন|Q(?:uestion)?)?\s*[\d১২৩৪৫৬৭৮৯০]+\s*[.)।:]\s*/i,"");}
fin();return{qs,bad};};

const ser=qs=>qs.map(x=>x.q+"\n"+x.o.map((v,j)=>LET[j]+") "+v).join("\n")+"\nউত্তর: "+LET[x.a]+(x.e?"\nব্যাখ্যা: "+x.e:"")).join("\n\n");
const FB="https://www.gstatic.com/firebasejs/10.12.2/";
const load=()=>window.sjLoadFirebase?window.sjLoadFirebase():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-firestore.js")]).then(([a,f])=>({db:f.getFirestore(a.getApp()),f}));
async function saveWithOptionNotes(id,qs){
  const {db,f}=await load();
  const col=f.collection(db,"exams",id,"qs");
  const cur=(await f.getDocs(col)).docs;let n=cur.reduce((m,d)=>Math.max(m,d.data().no||0),0);
  await Promise.all(qs.map(x=>f.addDoc(col,{no:++n,q:x.q,qi:"",o:x.o,oi:x.o.map(()=>""),oe:x.w,a:x.a,ex:x.e,exi:"",at:f.serverTimestamp()})));
  const total=(await f.getDocs(col)).size;await f.updateDoc(f.doc(db,"exams",id),{count:total});
}
document.addEventListener("click",function(ev){
  var b=ev.target&&ev.target.closest&&ev.target.closest("#bgo");if(!b)return;
  var ta=document.getElementById("bq");if(!ta)return;
  var r=parseQ(ta.value);
  if(r.bad.length){ev.stopImmediatePropagation();ev.preventDefault();
    alert("এই নম্বরের প্রশ্ন পড়া যায়নি: "+r.bad.join(", ")+"\n(প্রতিটি প্রশ্নে প্রশ্ন, ২-৪টি অপশন ও সঠিক উত্তর লাগবে)");return;}
  if(!r.qs.length)return;
  var hasNotes=r.qs.some(x=>x.w.some(Boolean));
  if(!hasNotes){ta.value=ser(r.qs);return;}               // সাধারণ পথ: সাইটের নিজের কোড সংরক্ষণ করবে
  ev.stopImmediatePropagation();ev.preventDefault();      // অপশন-ব্যাখ্যা থাকলে এই প্যাচ নিজে সংরক্ষণ করবে
  var id=new URLSearchParams((location.hash.split("?")[1]||"")).get("qs");
  if(!id){alert("পরীক্ষা খুঁজে পাওয়া যায়নি। পরীক্ষার প্রশ্ন-পাতা থেকে আবার চেষ্টা করুন।");return;}
  b.disabled=true;
  saveWithOptionNotes(id,r.qs).then(function(){ta.value="";window.dispatchEvent(new HashChangeEvent("hashchange"));})
   .catch(function(e){alert("সংরক্ষণ হয়নি: "+(e&&(e.code||e.message)||e));})
   .finally(function(){b.disabled=false;});
},true);

/* ===== নতুন: (১) প্রশ্নব্যাংকে টেক্সট থেকে একসঙ্গে যোগ (২) পরীক্ষার ফর্মে "ভুল উত্তরে কাটা নম্বর" ===== */
var esc2=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var hq=function(){return new URLSearchParams(location.hash.split("?")[1]||"");};
var pend=null;
function injectAdmin(){
 var app=document.getElementById("app");if(!app||!/^#\/admin/.test(location.hash))return;
 var esv=app.querySelector("#esv"),ed=app.querySelector("#ed");
 if(esv&&ed&&!app.querySelector("#sjn")){
  ed.insertAdjacentHTML("afterend",'<label>ভুল উত্তরে কাটা নম্বর (যেমন ০.২৫; কাটতে না চাইলে ০ বা ফাঁকা)</label><input id="sjn" type="number" min="0" max="5" step="0.05" placeholder="0">');
  var ee=hq().get("ee");
  if(ee)load().then(function(L){return L.f.getDoc(L.f.doc(L.db,"exams",ee));}).then(function(d){var n=d.exists()&&d.data().neg;var el=app.querySelector("#sjn");if(el&&n>0)el.value=n;}).catch(function(){});
 }
 var bsv=app.querySelector("#bsv"),bk=app.querySelector("#bk");
 if(bsv&&!app.querySelector("#sjb")&&(!bk||bk.value==="mcq")&&!hq().get("be")){
  var card=bsv.closest(".card");if(!card)return;
  card.insertAdjacentHTML("afterend",'<div class="card" id="sjb"><h2>📋 টেক্সট থেকে একসঙ্গে যোগ (MCQ)</h2>'
   +'<p class="mut">উপরের ফর্মের শ্রেণি, বিষয়, টপিক, বোর্ড, সাল, ফোল্ডার সবগুলো এই প্রশ্নগুলোতে বসবে। <b>আগে বিষয় লিখে নাও।</b></p>'
   +'<p class="mut" style="white-space:pre-line">ফরম্যাট (প্রতিটি প্রশ্নের মাঝে ফাঁকা লাইন):\nপ্রশ্ন?\nক) অপশন   (বা (ক) অথবা A))\nব্যাখ্যা: এই অপশনের ব্যাখ্যা (ঐচ্ছিক)\nখ) অপশন\nগ) অপশন\nঘ) অপশন\nউত্তর: খ   (বা সঠিক উত্তর: (খ))\nব্যাখ্যা: পুরো প্রশ্নের ব্যাখ্যা (ঐচ্ছিক)</p>'
   +'<textarea id="sjb-ta" rows="10" placeholder="এখানে পেস্ট করো"></textarea><p><button id="sjb-go">➕ সবগুলো যোগ করুন</button></p><div id="sjb-m"></div></div>');
 }
}
async function bankBulk(btn){
 var $=function(i){return document.getElementById(i);},m=$("sjb-m"),say=function(t,bad){m.innerHTML='<p class="msg'+(bad?" err":"")+'">'+t+'</p>';};
 var r=parseQ($("sjb-ta").value);
 if(r.bad.length)return say("এই নম্বরের প্রশ্ন পড়া যায়নি: "+r.bad.join(", ")+" (প্রশ্ন, ২-৪টি অপশন ও সঠিক উত্তর লাগবে)",1);
 if(!r.qs.length)return say("কোনো প্রশ্ন পাওয়া যায়নি।",1);
 var v=function(i){var e=$(i);return e?String(e.value||"").trim():"";};
 var meta={level:v("bl"),group:v("bg"),subject:v("bs"),topic:v("bt"),board:v("bb"),year:v("by"),inst:v("bi"),src:v("bsr"),paper:v("bpp"),folder:v("bfd")};
 if(!meta.subject)return say("আগে উপরের ফর্মে বিষয় লিখো।",1);
 btn.disabled=true;say("⏳ যোগ হচ্ছে…");
 try{var L=await load(),f=L.f,db=L.db,fpath=[];
  if(meta.folder){var fs=(await f.getDocs(f.collection(db,"qfolders"))).docs,par={};fs.forEach(function(d){par[d.id]=d.data().parent;});var c=meta.folder,n=0;while(c&&n++<20){fpath.unshift(c);c=par[c];}}
  await Promise.all(r.qs.map(function(x){return f.addDoc(f.collection(db,"qbank"),Object.assign({no:1,q:x.q,qi:"",o:x.o,oi:x.o.map(function(){return"";}),oe:x.w,a:x.a,ex:x.e,exi:"",hasImg:false},meta,{kind:"mcq",fpath:fpath,at:f.serverTimestamp()}));}));
  $("sjb-ta").value="";say("✅ "+r.qs.length+"টি প্রশ্ন প্রশ্নব্যাংকে যোগ হয়েছে। নিচের তালিকা দেখতে পাতাটি রিফ্রেশ করো।");
 }catch(e){say("যোগ করা যায়নি: "+esc2(e&&(e.code||e.message)||e),1);}
 btn.disabled=false;
}
async function applyNeg(){if(!pend)return;var p=pend,id=p.ee||hq().get("qs");if(!id)return;pend=null;
 try{var L=await load();await L.f.updateDoc(L.f.doc(L.db,"exams",id),{neg:p.v});}catch(e){}}
document.addEventListener("click",function(ev){var t=ev.target&&ev.target.closest&&ev.target.closest("#esv,#sjb-go");if(!t)return;
 if(t.id==="sjb-go"){ev.preventDefault();bankBulk(t);return;}
 var el=document.getElementById("sjn");if(!el)return;pend={v:Math.max(0,Number(el.value)||0),ee:hq().get("ee")||""};
 setTimeout(function(){pend=null;},20000);},true);
window.addEventListener("hashchange",function(){setTimeout(applyNeg,150);setTimeout(injectAdmin,200);});
(function(){var app=document.getElementById("app")||document.body;new MutationObserver(injectAdmin).observe(app,{childList:true});injectAdmin();})();
window.sjParseQ=parseQ;
})();
