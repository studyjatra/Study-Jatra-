/* Study Jatra — "টেক্সট থেকে একসঙ্গে যোগ" উন্নত পার্সার (ছোট প্যাচ; app.js বদলাতে হয় না)
   যেভাবে কাজ করে: যোগ বোতাম চাপলে আগে এই কোড লেখাটাকে সাইটের নিজস্ব ফরম্যাটে সাজিয়ে দেয়,
   তারপর সাইটের আসল কোড সেটা পড়ে ও সংরক্ষণ করে। */
(function(){
const parseQ=txt=>{const qs=[],bad=[];const LET="কখগঘ",UP="ABCD";
const lines=String(txt||"").replace(/\r/g,"").split("\n").map(x=>x.trim());
let cur=null,n=0,inEx=false,blank=false;
const idx=c=>{c=String(c||"").charAt(0).toUpperCase();return Math.max(LET.indexOf(c),UP.indexOf(c));};
const fin=()=>{if(!cur)return;n++;if(cur.q&&cur.o.length>=2&&cur.o.length<=4&&cur.a>=0&&cur.a<cur.o.length)qs.push({q:cur.q,o:cur.o,a:cur.a,e:cur.e});else bad.push(n);cur=null;inEx=false;};
const start=()=>({q:"",o:[],a:-1,e:""});
for(const l of lines){let m;if(!l){blank=true;continue;}const wasBlank=blank;blank=false;
 if(m=l.match(/^(?:সঠিক\s*)?(?:উত্তর|ans(?:wer)?|correct(?:\s*answer)?)\s*[:：\-–]\s*(.+)$/i)){
  if(!cur)cur=start();inEx=false;let v=m[1].trim(),k=-1;
  const mm=v.match(/^[(（\[]?\s*([কখগঘABCDabcd])\s*[)）\].।:]?(?:\s|$)/);
  if(mm)k=idx(mm[1]);else{const t=v.replace(/^[(（\[]?[কখগঘABCDabcd][)）\].।]\s*/,"").trim();k=cur.o.findIndex(x=>x===v||x===t);}
  if(k<0){const d=v.charAt(0);k=Math.max("১২৩৪".indexOf(d),"1234".indexOf(d));}
  cur.a=k;continue;}
 if(m=l.match(/^(?:ব্যাখ্যা|সমাধান|exp(?:lanation)?|solution)\s*[:：\-–]\s*(.*)$/i)){if(!cur)cur=start();cur.e=m[1].trim();inEx=true;continue;}
 if(m=l.match(/^[(（\[]?\s*([কখগঘABCDabcd])\s*[)）\].।:]\s*(.*)$/)){
  if(cur&&(cur.a>=0||cur.o.length>=4)&&inEx===false&&cur.o.length>=4)fin();
  if(!cur)cur=start();inEx=false;cur.o.push(m[2].trim());continue;}
 if(cur&&inEx&&!wasBlank&&!/^(?:প্রশ্ন|Q(?:uestion)?)?\s*[\d১২৩৪৫৬৭৮৯০]+\s*[.)।:]\s*\S/i.test(l)){cur.e+=(cur.e?" ":"")+l;continue;}
 if(cur&&inEx)fin();
 if(cur&&cur.o.length&&(cur.a>=0||cur.o.length>=4))fin();
 if(!cur)cur=start();
 cur.q+=(cur.q?" ":"")+l.replace(/^(?:প্রশ্ন|Q(?:uestion)?)?\s*[\d১২৩৪৫৬৭৮৯০]+\s*[.)।:]\s*/i,"");}
fin();return{qs,bad};};

const ser=qs=>qs.map(x=>x.q+"\n"+x.o.map((v,j)=>"কখগঘ"[j]+") "+v).join("\n")+"\nউত্তর: "+"কখগঘ"[x.a]+(x.e?"\nব্যাখ্যা: "+x.e:"")).join("\n\n");
document.addEventListener("click",function(ev){
  var b=ev.target&&ev.target.closest&&ev.target.closest("#bgo");if(!b)return;
  var ta=document.getElementById("bq");if(!ta)return;
  var r=parseQ(ta.value);
  if(r.bad.length){ev.stopImmediatePropagation();ev.preventDefault();
    alert("এই নম্বরের প্রশ্ন পড়া যায়নি: "+r.bad.join(", ")+"\n(প্রতিটি প্রশ্নে প্রশ্ন, ২-৪টি অপশন ও সঠিক উত্তর লাগবে)");return;}
  if(r.qs.length)ta.value=ser(r.qs);
},true);
})();
