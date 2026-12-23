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
window.sjParseQ=parseQ;
})();
