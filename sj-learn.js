/* Study Jatra — ধাপে ধাপে একাডেমিক লার্নিং (#/learn): শ্রেণি → বিভাগ → বিষয় → কোর্স → অধ্যায় → লেসন */
(function(){"use strict";
var FB="https://www.gstatic.com/firebasejs/10.12.2/";
var LV={class5:["🎒","ক্লাস ৫"],class6:["📒","ক্লাস ৬"],class7:["📐","ক্লাস ৭"],class8:["🔭","ক্লাস ৮"],class9_10:["📘","ক্লাস ৯–১০ / SSC"],hsc:["🎓","HSC"],admission:["🏛️","অ্যাডমিশন"],ielts:["🌍","IELTS"],skill:["💻","স্কিল ডেভেলপমেন্ট"]};
var GR={sci:["🔬","বিজ্ঞান"],com:["📊","ব্যবসায় শিক্ষা"],art:["🎨","মানবিক"]};
var GROUPED={class9_10:1,hsc:1,admission:1};
var CSS="#sjln{max-width:900px;margin:0 auto}#sjln .bc{font-size:.9rem;color:var(--mut)}#sjln .bc a{color:inherit}#sjln .g{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}@media(min-width:700px){#sjln .g{grid-template-columns:repeat(3,1fr)}}"
+"#sjln .c{min-height:140px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:12px;border:2px solid var(--line);border-radius:24px;background:var(--card);box-shadow:0 5px 0 var(--line);text-decoration:none;color:inherit;font-weight:700}#sjln .c i{font-style:normal;font-size:2.4rem}#sjln .c small{font-weight:400;color:var(--mut)}#sjln .c:active{transform:scale(.96)}"
+"#sjln .bar{height:10px;border-radius:9px;background:var(--line);overflow:hidden;margin:8px 0}#sjln .bar b{display:block;height:100%;background:#2DB36B}#sjln iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:16px}#sjln .btn{display:block;width:100%;margin:10px 0;text-align:center;box-sizing:border-box}";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
var subs=function(c){return String(c.subject||"").split(/\s*[,|]\s*/).filter(Boolean);};
var cache={},seq=0;
function load(){return window.sjhLoad?window.sjhLoad():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-firestore.js")]).then(function(r){var a=r[0].getApp(),au=r[1].getAuth(a);return au.authStateReady().then(function(){return{db:r[2].getFirestore(a),user:au.currentUser,f:r[2]};});});}
function memo(k,fn){return cache[k]||(cache[k]=fn().catch(function(e){delete cache[k];throw e;}));}
function url(q){return"#/learn"+(Object.keys(q).length?"?"+new URLSearchParams(q):"");}
function card(h,i,t,s){return'<a class="c" href="'+esc(h)+'"><i>'+i+"</i>"+esc(t)+(s?"<small>"+esc(s)+"</small>":"")+"</a>";}
function prog(list,done){var n=list.filter(function(x){return done[x.key];}).length;return n+" / "+list.length+" শেষ";}
function mark(n,t){return n===t?"🟢":n?"🔵":"⚪";}
function uniq(a){return a.filter(function(x,i){return a.indexOf(x)===i;});}
async function view(q){
 var L=await load(),f=L.f,db=L.db,u=L.user;
 if(!u||!u.emailVerified)return{t:"পড়া শুরু করো",h:'<p>আগে ভেরিফাইড ইমেইল দিয়ে <a href="#/profile">লগইন</a> করো।</p>'};
 var me=await f.getDoc(f.doc(db,"users",u.uid)),p=me.exists()?me.data():{};
 var done={};(p.doneLessons||[]).forEach(function(k){done[k]=1;});
 var all=await memo("courses",function(){return f.getDocs(f.collection(db,"courses")).then(function(s){return s.docs.map(function(d){return Object.assign({id:d.id},d.data());}).filter(function(c){return!c.archived;});});});
 var go=function(o){return url(Object.assign({},q,o));};
 var crumbs=[["একাডেমিক",{}]],keep={};
 ["l","g","s","c","ch"].forEach(function(k){if(q[k]!==undefined){keep[k]=q[k];var n=k==="l"?(LV[q[k]]||[])[1]:k==="g"?(GR[q[k]]||[0,"সব"])[1]:k==="c"?(all.find(function(c){return c.id===q[k];})||{}).title:q[k]||"সাধারণ";crumbs.push([n,Object.assign({},keep)]);}});
 var out=function(t,h){return{t:t,h:h,crumbs:crumbs};};
 var grid=function(a){return a.length?'<div class="g">'+a.join("")+"</div>":'<p>📭 এখানে এখনো কিছু যোগ হয়নি।</p>';};
 if(!q.l){var lv=Object.keys(LV).filter(function(k){return all.some(function(c){return c.level===k;});});
  lv.sort(function(a,b){return(b===p.level)-(a===p.level);});
  return out("শ্রেণি বাছাই করো",grid(lv.map(function(k){return card(url({l:k}),LV[k][0],LV[k][1],k===p.level?"তোমার শ্রেণি":"");})));}
 var cs=all.filter(function(c){return c.level===q.l;});
 if(GROUPED[q.l]&&q.g===undefined)return out("বিভাগ বাছাই করো",grid(Object.keys(GR).map(function(k){return card(go({g:k}),GR[k][0],GR[k][1],k===p.group?"তোমার বিভাগ":"");})));
 if(q.g)cs=cs.filter(function(c){return!c.group||c.group==="all"||c.group===q.g;});
 if(q.s===undefined){var names=uniq([].concat.apply([],cs.map(function(c){var s=subs(c);return s.length?s:[""];})));
  return out("বিষয় বাছাই করো",grid(names.map(function(n){return card(go({s:n}),"📚",n||"সাধারণ");})));}
 cs=cs.filter(function(c){var s=subs(c);return q.s?s.indexOf(q.s)>-1:!s.length;});
 if(!q.c)return out("কোর্স বাছাই করো",grid(cs.map(function(c){return card(go({c:c.id}),"🎓",c.title,c.teacher||"");})));
 var les=await memo("l/"+q.c,function(){return f.getDocs(f.collection(db,"courses",q.c,"lessons")).then(function(s){return s.docs.map(function(d){return Object.assign({id:d.id,key:q.c+"/"+d.id},d.data());}).filter(function(x){return!x.archived;}).sort(function(a,b){return(a.no||0)-(b.no||0);});});});
 if(q.s)les=les.filter(function(x){return!x.subject||x.subject===q.s;});
 var chs=uniq(les.map(function(x){return x.chapter||"";}));
 if(q.ch===undefined)return out("অধ্যায় বাছাই করো",grid(chs.map(function(ch){var a=les.filter(function(x){return(x.chapter||"")===ch;}),n=a.filter(function(x){return done[x.key];}).length;return card(go({ch:ch}),mark(n,a.length),ch||"সাধারণ",prog(a,done));})));
 var a=les.filter(function(x){return(x.chapter||"")===q.ch;});
 var bar='<div class="bar"><b style="width:'+(a.length?a.filter(function(x){return done[x.key];}).length*100/a.length:0)+'%"></b></div><p>'+prog(a,done)+"</p>";
 if(!q.ls)return out("লেসন বাছাই করো",bar+grid(a.map(function(x){return card(go({ls:x.id}),done[x.key]?"🟢":"⚪",x.topic||"লেসন",done[x.key]?"সম্পন্ন":"শুরু হয়নি");})));
 var i=a.findIndex(function(x){return x.id===q.ls;}),x=a[i];if(!x)return out("লেসন পাওয়া যায়নি","");
 var y=String(x.youtube||"").match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/);
 var h=(y?'<iframe src="https://www.youtube-nocookie.com/embed/'+y[1]+'" allowfullscreen title="ভিডিও"></iframe>':"")+(x.note?'<div class="card" style="white-space:pre-wrap">'+esc(x.note)+"</div>":"")
  +(/^https:\/\//.test(x.pdf||"")?'<p><a href="'+esc(x.pdf)+'" target="_blank" rel="noopener">📄 PDF নোট খোলো</a></p>':"")
  +'<button class="btn" id="sjdone" data-k="'+esc(x.key)+'"'+(done[x.key]?" disabled":"")+">"+(done[x.key]?"✅ সম্পন্ন হয়েছে":"✔️ পড়া শেষ")+"</button>"
  +'<a class="btn" href="'+esc(a[i+1]?go({ls:a[i+1].id}):url(keep))+'">'+(a[i+1]?"পরের লেসন →":"অধ্যায়ের তালিকায় ফিরো")+"</a>";
 var r=out(x.topic||"লেসন",h);
 r.done=function(){return f.updateDoc(f.doc(db,"users",u.uid),{doneLessons:f.arrayUnion(x.key)});};
 return r;}
function render(){
 var app=document.getElementById("app");if(!app)return;
 app.querySelectorAll('#sjhm a.hc[href^="#/courses"]').forEach(function(a){a.setAttribute("href","#/learn");});
 var h=location.hash;if(!/^#\/learn(\?|$)/.test(h))return;
 var box=app.querySelector("#sjln");if(box&&box.dataset.h===h)return;
 if(!document.getElementById("sjln-css")){var s=document.createElement("style");s.id="sjln-css";s.textContent=CSS;document.head.appendChild(s);}
 var my=++seq;app.innerHTML='<section id="sjln" data-h="'+esc(h)+'"><p>⏳ লোড হচ্ছে…</p></section>';
 view(Object.fromEntries(new URLSearchParams(h.split("?")[1]||""))).then(function(r){
  var el=app.querySelector("#sjln");if(my!==seq||!el)return;
  var c=r.crumbs||[],back=c.length>1?url(c[c.length-2][1]):"#/";
  if(/[?&]ls=/.test(h))back=url(c[c.length-1][1]);
  el.innerHTML='<p><a href="'+esc(back)+'">← পেছনে</a></p><div class="bc">'+c.map(function(x){return'<a href="'+esc(url(x[1]))+'">'+esc(x[0])+"</a>";}).join(" › ")+"</div><h1>"+esc(r.t)+"</h1>"+r.h;
  var b=el.querySelector("#sjdone");if(b&&r.done)b.onclick=function(){b.disabled=true;r.done().then(function(){b.textContent="✅ সম্পন্ন হয়েছে";}).catch(function(e){b.disabled=false;b.textContent="সেভ হয়নি, আবার চাপো ("+(e.code||"error")+")";});};
 }).catch(function(e){var el=app.querySelector("#sjln");if(my===seq&&el)el.innerHTML='<p>লোড করা যায়নি ('+esc(e.code||e.message)+')। পেজ রিফ্রেশ করো।</p><p><a href="#/">হোম</a></p>';});}
var root=document.getElementById("app")||document.body;
new MutationObserver(render).observe(root,{childList:true,subtree:true});
window.addEventListener("hashchange",function(){setTimeout(render,60);});render();
})();
