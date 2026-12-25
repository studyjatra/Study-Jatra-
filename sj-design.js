/* Study Jatra — Admin ডিজাইন প্যানেল (ছোট প্যাচ; app.js বদলাতে হয় না)
   Admin → "🎨 ডিজাইন কাস্টমাইজ": সাইটের রং, হোম পাতার কার্ড, শুরুর বাছাইয়ের কার্ড (নাম, আইকন, রং, ছবি, লিংক, সাজানো/লুকানো), লেখা।
   সংরক্ষণ হয় Firestore settings/ui ও settings/onboarding-এ। রং সবার জন্য এখান থেকেই প্রয়োগ হয়। */
(function(){"use strict";
var FB="https://www.gstatic.com/firebasejs/10.12.2/";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});};
var okU=function(u){return /^https:\/\//.test(u||"")||/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u||"")?u:"";};
var okC=function(c){return /^#[0-9a-fA-F]{6}$/.test(c||"")?c:"";};
var CARDS=[{k:"courses",t:"কোর্স",e:"📚",c:"#CFE3FF",h:"#/courses?level={level}&group={group}"},{k:"exams",t:"পরীক্ষা",e:"📝",c:"#FFE3A3",h:"#/exams"},{k:"bank",t:"প্রশ্নব্যাংক",e:"🏦",c:"#D6F2DC",h:"#/bank"},{k:"study",t:"পড়ার টাইমার",e:"⏱️",c:"#E3D8FF",h:"#/study"},{k:"results",t:"ফলাফল ও র‍্যাঙ্ক",e:"🏆",c:"#FFD0D0",h:"#/results"},{k:"notices",t:"নোটিশ",e:"📢",c:"#CDEFF2",h:"#/notices"}];
var LEVELS=[{k:"class5",t:"ক্লাস ৫",e:"🎒",c:"#FFE3A3"},{k:"class6",t:"ক্লাস ৬",e:"📒",c:"#FFD0D0"},{k:"class7",t:"ক্লাস ৭",e:"📐",c:"#CFE3FF"},{k:"class8",t:"ক্লাস ৮",e:"🔭",c:"#D6F2DC"},{k:"class9_10",t:"ক্লাস ৯–১০ / SSC",e:"📖",c:"#E3D8FF"},{k:"hsc",t:"HSC",e:"🎓",c:"#FFD9B8"},{k:"admission",t:"অ্যাডমিশন",e:"🏛️",c:"#CDEFF2"},{k:"ielts",t:"IELTS",e:"🌍",c:"#D6F2DC"},{k:"skill",t:"স্কিল ডেভেলপমেন্ট",e:"💻",c:"#FFE3A3"}];
var clone=function(o){return JSON.parse(JSON.stringify(o));};
var mods=function(){return window.sjdLoad?window.sjdLoad():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-firestore.js")]).then(function(r){var a=r[0].getApp();return{db:r[1].getFirestore(a),f:r[1]};});};
/* ---- সবার জন্য: রং প্রয়োগ ---- */
function applyTheme(th){var s=document.getElementById("sj-theme");if(!th||(!okC(th.pri)&&!okC(th.acc))){if(s)s.remove();return;}
 if(!s){s=document.createElement("style");s.id="sj-theme";document.head.appendChild(s);}
 s.textContent=":root{"+(okC(th.pri)?"--pri:"+th.pri+";":"")+(okC(th.acc)?"--acc:"+th.acc+";":"")+"}";}
function boot(n){mods().then(function(L){return L.f.getDoc(L.f.doc(L.db,"settings","ui"));}).then(function(d){if(d.exists())applyTheme(d.data().theme);}).catch(function(){if(n<12)setTimeout(function(){boot(n+1);},400);});}
boot(0);
/* ---- Admin প্যানেল ---- */
var CSS='#sjd .r{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0;padding:10px;border:2px solid var(--line);border-radius:16px;background:var(--card)}#sjd .r.off{opacity:.55}#sjd .r input[type=text]{width:100%}#sjd .r input[type=color]{width:100%;height:44px;padding:2px}'
+'#sjd .sw{display:flex;gap:6px;flex-wrap:wrap;grid-column:1/3;align-items:center}#sjd .sw button{padding:6px 10px}#sjd .pv{width:54px;height:54px;border-radius:16px;display:flex;align-items:center;justify-content:center;font-size:1.8rem;background-size:cover;background-position:center;border:2px solid var(--line)}#sjd .sticky{position:sticky;bottom:0;background:var(--bg);padding:10px 0}';
var D=null,M=null;
var okM=function(u){return /^https:\/\//.test(u||"")||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/.test(u||"")?u:"";};
var MOODS=[["all","সব মেজাজে একই ছবি"],["cheer","খুশি (৮০%-এর ওপরে)"],["good","ভালো (৫০–৭৯%)"],["try","উৎসাহ (৫০%-এর নিচে)"],["hello","স্বাগত (হোম পাতায়)"]];
var DEFM=function(m){var s=window.sjMascot&&window.sjMascot.messages;return s&&s[m]?s[m]:[];};
function rows(list,name,fixedKey){return D[list].map(function(c,i){return'<div class="r'+(c.on===false?" off":"")+'" data-l="'+list+'" data-i="'+i+'"><div class="sw"><span class="pv" style="'+(okU(c.img)?"background-image:url("+esc(c.img)+")":"background:"+esc(okC(c.c)||"#E8EEFF"))+'">'+(okU(c.img)?"":esc(c.e||""))+'</span><b style="flex:1">'+esc(c.t||"")+'</b>'
 +'<button class="alt" data-a="up" title="উপরে">↑</button><button class="alt" data-a="dn" title="নিচে">↓</button><button class="alt" data-a="tg">'+(c.on===false?"👁️ দেখাও":"🙈 লুকাও")+'</button>'+(fixedKey?"":'<button class="alt" data-a="del">🗑️</button>')+'</div>'
 +'<div><label>নাম</label><input type="text" data-f="t" value="'+esc(c.t)+'"></div><div><label>আইকন (ইমোজি)</label><input type="text" data-f="e" value="'+esc(c.e)+'" maxlength="4"></div>'
 +'<div><label>রং</label><input type="color" data-f="c" value="'+esc(okC(c.c)||"#E8EEFF")+'"></div><div><label>ছবি (ঐচ্ছিক)</label><input type="file" accept="image/*" data-a="img">'+(okU(c.img)?'<button class="alt" data-a="imgrm" style="margin-top:4px">ছবি সরাও</button>':"")+'</div>'
 +(fixedKey?"":'<div style="grid-column:1/3"><label>কোথায় যাবে (লিংক)</label><input type="text" data-f="h" value="'+esc(c.h||"")+'" placeholder="#/exams"></div>')+'</div>';}).join("");}
function paint(box){
 box.innerHTML='<h1>🎨 ডিজাইন কাস্টমাইজ</h1><p><a href="#/admin">← Admin</a></p><div id="sjd-m"></div>'
 +'<div class="card"><h2>সাইটের রং</h2><div class="grid"><div><label>প্রধান রং</label><input type="color" id="sjd-pri" value="'+esc(okC(D.theme.pri)||"#2f55d4")+'"></div><div><label>দ্বিতীয় রং</label><input type="color" id="sjd-acc" value="'+esc(okC(D.theme.acc)||"#f4b400")+'"></div></div><p><button class="alt" data-a="thr">আগের রঙে ফেরো</button></p></div>'
 +'<div class="card"><h2>লেখা</h2><label>হোমের "যাত্রা" অংশের শিরোনাম</label><input type="text" id="sjd-pt" value="'+esc(D.homePathTitle)+'" placeholder="আজকের যাত্রা"><label>হোমের কার্ড অংশের শিরোনাম</label><input type="text" id="sjd-ct" value="'+esc(D.homeCardsTitle)+'" placeholder="আমার শ্রেণির জন্য"></div>'
+'<div class="card" id="sjd-ms"><h2>🐧 মাস্কট ("'+esc(M.name||"যাত্রী")+'")</h2><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sjd-mon"'+(M.on===false?"":" checked")+' style="width:auto"> মাস্কট দেখাও</label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="sjd-msn"'+(M.sound===false?"":" checked")+' style="width:auto"> শব্দ চালু</label>'
 +'<label>নাম</label><input type="text" id="sjd-mn" value="'+esc(M.name||"")+'" placeholder="যাত্রী" maxlength="30">'
 +'<p class="mut">নিজের কার্টুন দিতে চাইলে ছবি বাছো। স্বচ্ছ (PNG) ছবি সবচেয়ে ভালো লাগে। ছবি না দিলে ডিফল্ট "যাত্রী" থাকবে।</p>'
 +MOODS.map(function(x){var u=okM((M.img||{})[x[0]]);return'<div class="r" data-mk="'+x[0]+'"><div class="sw"><span class="pv" style="'+(u?"background-image:url("+esc(u)+");background-size:contain;background-repeat:no-repeat;background-position:center":"")+'">'+(u?"":"🐧")+'</span><b style="flex:1">'+x[1]+'</b>'+(u?'<button class="alt" data-a="mrm">সরাও</button>':"")+'</div><div style="grid-column:1/3"><input type="file" accept="image/*" data-a="mimg"></div></div>';}).join("")
 +['cheer','good','try','hello'].map(function(m){var cur=(M.msgs&&M.msgs[m])||DEFM(m);return'<label>কথা: '+(MOODS.filter(function(x){return x[0]===m;})[0][1])+' (প্রতি লাইনে একটি)</label><textarea data-mm="'+m+'" rows="4">'+esc(cur.join("\n"))+'</textarea>';}).join("")
 +'<p><button class="alt" data-a="mri">🖼️ ডিফল্ট যাত্রীতে ফেরো</button> <button class="alt" data-a="mrm2">💬 ডিফল্ট কথায় ফেরো</button></p></div>'
 +'<div class="card"><h2>হোম পাতার কার্ড</h2><p class="mut">লিংকে {level} ও {group} লিখলে Student-এর শ্রেণি ও গ্রুপ বসে যাবে।</p>'+rows("cards","c",false)+'<p><button class="alt" data-a="add">➕ নতুন কার্ড</button> <button class="alt" data-a="rc">↩️ আগের কার্ডে ফেরো</button></p></div>'
 +'<div class="card"><h2>শুরুর বাছাইয়ের কার্ড (শ্রেণি/লক্ষ্য)</h2><p class="mut">নতুন Student প্রথমবার ঢুকে এই কার্ডগুলো দেখে। চাবি (key) বদলানো যায় না।</p>'+rows("levels","l",true)+'<p><button class="alt" data-a="rl">↩️ আগের কার্ডে ফেরো</button></p></div>'
 +'<div class="sticky"><button id="sjd-save" data-a="save" style="width:100%">💾 সংরক্ষণ করুন</button></div>';}
function msg(t,bad){var m=document.getElementById("sjd-m");if(m)m.innerHTML='<div class="card" style="'+(bad?"color:#b3261e":"color:#14633A")+'">'+t+"</div>";scrollTo(0,0);}
var shrink=function(file){return window.sjdShrink?window.sjdShrink(file):new Promise(function(res,rej){var r=new FileReader();r.onerror=rej;r.onload=function(){var im=new Image();im.onerror=rej;im.onload=function(){var w=320,s=Math.min(1,w/im.width),cv=document.createElement("canvas");cv.width=Math.round(im.width*s);cv.height=Math.round(im.height*s);var x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,cv.width,cv.height);x.drawImage(im,0,0,cv.width,cv.height);var q=.75,u=cv.toDataURL("image/jpeg",q);while(u.length>70000&&q>.3){q-=.1;u=cv.toDataURL("image/jpeg",q);}res(u);};im.src=r.result;};r.readAsDataURL(file);});};
var shrinkM=function(file){return window.sjdShrinkM?window.sjdShrinkM(file):new Promise(function(res,rej){var r=new FileReader();r.onerror=rej;r.onload=function(){var im=new Image();im.onerror=rej;im.onload=function(){var out="";[300,240,180,140].some(function(w){var s=Math.min(1,w/Math.max(im.width,im.height)),cv=document.createElement("canvas");cv.width=Math.max(1,Math.round(im.width*s));cv.height=Math.max(1,Math.round(im.height*s));cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height);out=cv.toDataURL("image/png");return out.length<=120000;});out.length<=120000?res(out):rej(new Error("big"));};im.src=r.result;};r.readAsDataURL(file);});};
async function save(){var L=await mods(),f=L.f;
 var th={pri:okC(D.theme.pri)||"",acc:okC(D.theme.acc)||""};
 var cl=function(a,full){return a.map(function(c){var o={k:String(c.k||"").slice(0,40),t:String(c.t||"").trim().slice(0,40),e:String(c.e||"").slice(0,4),c:okC(c.c)||"#E8EEFF"};if(okU(c.img))o.img=c.img;if(full){o.h=String(c.h||"#/").slice(0,200);}if(c.on===false)o.on=false;return o;}).filter(function(c){return c.t;});};
 var cards=cl(D.cards,1),levels=cl(D.levels,0);
 if(!cards.length)throw new Error("অন্তত একটি কার্ড রাখো।");if(!levels.some(function(c){return c.on!==false;}))throw new Error("শুরুর বাছাইয়ে অন্তত একটি কার্ড দেখাতে হবে।");
 cards.forEach(function(c,i){if(!c.k)c.k="c"+Date.now().toString(36)+i;});
 var size=JSON.stringify(cards).length+JSON.stringify(levels).length;if(size>700000)throw new Error("ছবির মোট আকার বেশি হয়ে গেছে। কয়েকটা ছবি সরাও।");
 await f.setDoc(f.doc(L.db,"settings","ui"),{homeCards:cards,homePathTitle:String(D.homePathTitle||"").trim().slice(0,60),homeCardsTitle:String(D.homeCardsTitle||"").trim().slice(0,60),theme:th},{merge:true});
 await f.setDoc(f.doc(L.db,"settings","onboarding"),{levels:levels},{merge:true});
 var mi={};Object.keys(M.img||{}).forEach(function(k){if(okM(M.img[k]))mi[k]=M.img[k];});var mm={};["cheer","good","try","hello"].forEach(function(k){var a=((M.msgs&&M.msgs[k])||[]).map(function(s){return String(s).trim().slice(0,160);}).filter(Boolean);if(a.length&&a.join("\n")!==DEFM(k).join("\n"))mm[k]=a;});
 var mdoc={on:M.on!==false,sound:M.sound!==false,name:String(M.name||"").trim().slice(0,30),img:mi,msgs:mm};if(JSON.stringify(mdoc).length>800000)throw new Error("মাস্কটের ছবির মোট আকার বেশি। কয়েকটা ছবি সরাও।");
 await f.setDoc(f.doc(L.db,"settings","mascot"),mdoc);applyTheme(th);D.cards=cards;D.levels=levels;D.theme=th;}
function bind(box){box.addEventListener("input",function(ev){var t=ev.target,r=t.closest&&t.closest("[data-l]");
 if(t.id==="sjd-mn")M.name=t.value;else if(t.id==="sjd-mon")M.on=t.checked;else if(t.id==="sjd-msn")M.sound=t.checked;else if(t.dataset&&t.dataset.mm){M.msgs=M.msgs||{};M.msgs[t.dataset.mm]=t.value.split("\n");}
 if(t.id==="sjd-pt")D.homePathTitle=t.value;else if(t.id==="sjd-ct")D.homeCardsTitle=t.value;else if(t.id==="sjd-pri")D.theme.pri=t.value;else if(t.id==="sjd-acc")D.theme.acc=t.value;
 if(!r||!t.dataset.f)return;D[r.dataset.l][+r.dataset.i][t.dataset.f]=t.value;});
 box.addEventListener("change",async function(ev){var t=ev.target;
 if(t.id==="sjd-mon")M.on=t.checked;if(t.id==="sjd-msn")M.sound=t.checked;
 if(t.dataset&&t.dataset.a==="mimg"&&t.files&&t.files[0]){var rr=t.closest("[data-mk]");try{var uu=await shrinkM(t.files[0]);M.img=M.img||{};M.img[rr.dataset.mk]=uu;sync(box);}catch(e){msg("ছবিটি বেশি বড় বা পড়া যায়নি। আরও ছোট ছবি দাও।",1);}return;}if(t.dataset&&t.dataset.a==="img"&&t.files&&t.files[0]){var r=t.closest("[data-l]");try{var u=await shrink(t.files[0]);D[r.dataset.l][+r.dataset.i].img=u;sync(box);}catch(e){msg("ছবিটি পড়া যায়নি।",1);}}});
 box.addEventListener("click",async function(ev){var b=ev.target.closest&&ev.target.closest("[data-a]");if(!b||b.type==="file")return;var a=b.dataset.a,r=b.closest("[data-l]"),l=r&&r.dataset.l,i=r?+r.dataset.i:-1,arr=l&&D[l];
 if(a==="up"&&i>0){var x=arr[i];arr[i]=arr[i-1];arr[i-1]=x;sync(box);}else if(a==="dn"&&i<arr.length-1){var y=arr[i];arr[i]=arr[i+1];arr[i+1]=y;sync(box);}
 else if(a==="tg"){arr[i].on=arr[i].on===false?true:false;sync(box);}else if(a==="del"){if(confirm("কার্ডটি মুছবে?")){arr.splice(i,1);sync(box);}}
 else if(a==="imgrm"){delete arr[i].img;sync(box);}else if(a==="add"){D.cards.push({k:"",t:"নতুন কার্ড",e:"⭐",c:"#E8EEFF",h:"#/"});sync(box);}
 else if(a==="rc"){if(confirm("সব হোম-কার্ড আগের অবস্থায় ফিরবে?")){D.cards=clone(CARDS);sync(box);}}else if(a==="rl"){if(confirm("শুরুর বাছাইয়ের কার্ড আগের অবস্থায় ফিরবে?")){D.levels=clone(LEVELS);sync(box);}}
 else if(a==="mrm"){var mk=b.closest("[data-mk]").dataset.mk;delete M.img[mk];sync(box);}else if(a==="mri"){if(confirm("সব মাস্কট-ছবি সরিয়ে ডিফল্ট যাত্রী ফিরবে?")){M.img={};sync(box);}}else if(a==="mrm2"){if(confirm("মাস্কটের সব কথা ডিফল্টে ফিরবে?")){M.msgs={};sync(box);}}
 else if(a==="thr"){D.theme={};document.getElementById("sjd-pri").value="#2f55d4";document.getElementById("sjd-acc").value="#f4b400";applyTheme(null);}
 else if(a==="save"){b.disabled=true;try{await save();msg("✅ সংরক্ষণ হয়েছে। Student-দের হোম পাতা রিফ্রেশ করলে নতুন ডিজাইন দেখবে।");}catch(e){msg("সংরক্ষণ হয়নি: "+esc(e&&(e.code||e.message)||e),1);}b.disabled=false;}});}
function sync(box){var y=window.scrollY;paint(box);window.scrollTo(0,y);}
async function open(app){if(app.querySelector("#sjd"))return;var L=await mods(),f=L.f,u=null,o=null;
 try{var d=await f.getDoc(f.doc(L.db,"settings","ui"));if(d.exists())u=d.data();}catch(e){}try{var d2=await f.getDoc(f.doc(L.db,"settings","onboarding"));if(d2.exists())o=d2.data();}catch(e){}
try{var d3=await f.getDoc(f.doc(L.db,"settings","mascot"));M=d3.exists()?d3.data():{};}catch(e){M={};}M.img=M.img||{};M.msgs=M.msgs||{};
 D={cards:Array.isArray(u&&u.homeCards)&&u.homeCards.length?clone(u.homeCards):clone(CARDS),levels:Array.isArray(o&&o.levels)&&o.levels.length?clone(o.levels):clone(LEVELS),theme:(u&&u.theme)||{},homePathTitle:(u&&u.homePathTitle)||"",homeCardsTitle:(u&&u.homeCardsTitle)||""};
 var st=document.getElementById("sjd-css");if(!st){st=document.createElement("style");st.id="sjd-css";st.textContent=CSS;document.head.appendChild(st);}
 var box=document.createElement("div");box.id="sjd";app.innerHTML="";app.appendChild(box);paint(box);bind(box);}
function check(){var app=document.getElementById("app");if(!app)return;var h=location.hash;
 if(/^#\/admin\?design=1/.test(h)){if(!app.querySelector("#sjd")&&!app.dataset.sjdb&&app.querySelector("h1,.card")){app.dataset.sjdb="1";open(app).catch(function(e){app.innerHTML='<p>ডিজাইন প্যানেল খোলা যায়নি: '+esc(e&&(e.code||e.message)||e)+'</p><p><a href="#/admin">← Admin</a></p>';}).then(function(){delete app.dataset.sjdb;});}return;}
 if(/^#\/admin\/?$/.test(h)&&app.querySelector("h1")&&!app.querySelector("#sjd-link")){var a=document.createElement("div");a.className="card";a.id="sjd-link";a.innerHTML='<a href="#/admin?design=1" style="text-decoration:none;color:inherit;display:flex;align-items:center;gap:12px"><span style="font-size:2rem">🎨</span><span><b>ডিজাইন কাস্টমাইজ</b><br><span class="mut">রং, কার্ড, ছবি ও লেখা নিজে বদলাও</span></span></a>';var h1=app.querySelector("h1");h1.insertAdjacentElement("afterend",a);}}
var app=document.getElementById("app")||document.body;new MutationObserver(check).observe(app,{childList:true});window.addEventListener("hashchange",function(){setTimeout(check,80);});check();
window.sjdApply=applyTheme;
})();
