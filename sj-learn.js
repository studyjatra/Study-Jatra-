/* Study Jatra — ধাপে ধাপে একাডেমিক লার্নিং (#/learn): শ্রেণি → বিভাগ → বিষয় → কোর্স → অধ্যায় → লেসন */
(function(){"use strict";
function upsertUser(f,ref,data){
  return f.getDoc(ref).then(function(snap){
    if(!snap.exists()) data.role="student";
    return f.setDoc(ref,data,{merge:true});
  });
}

var FB="https://www.gstatic.com/firebasejs/10.12.2/";
var LV={class5:["🎒","ক্লাস ৫"],class6:["📒","ক্লাস ৬"],class7:["📐","ক্লাস ৭"],class8:["🔭","ক্লাস ৮"],class9_10:["📘","ক্লাস ৯–১০ / SSC"],hsc:["🎓","HSC"],admission:["🏛️","অ্যাডমিশন"],ielts:["🌍","IELTS"],skill:["💻","স্কিল ডেভেলপমেন্ট"]};
var GR={sci:["🔬","বিজ্ঞান"],com:["📊","ব্যবসায় শিক্ষা"],art:["🎨","মানবিক"]};
var GROUPED={class9_10:1,hsc:1,admission:1};
var CSS="#sjln{max-width:900px;margin:0 auto}#sjln .bc{font-size:.9rem;color:var(--mut)}#sjln .bc a{color:inherit}#sjln .g{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}@media(min-width:700px){#sjln .g{grid-template-columns:repeat(3,1fr)}}"
+"#sjln .c{min-height:140px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:12px;overflow:hidden;width:100%;box-sizing:border-box;border:2px solid var(--line);border-radius:24px;background:var(--card);box-shadow:0 5px 0 var(--line);text-decoration:none;color:inherit;font-weight:700}#sjln .c i{font-style:normal;font-size:2.4rem}#sjln .c small{font-weight:400;color:var(--mut)}#sjln .c:active{transform:scale(.96)}"
+"#sjln .bar{height:10px;border-radius:9px;background:var(--line);overflow:hidden;margin:8px 0}#sjln .bar b{display:block;height:100%;background:#2DB36B}#sjln iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:16px}#sjln .c img{width:calc(100% + 24px);margin:-12px 0 4px;aspect-ratio:16/9;object-fit:cover}#sjln .w{display:flex;flex-direction:column}#sjln .w .c{flex:1}#sjln .ad{display:flex;gap:4px;margin-top:10px}#sjln .ad button{flex:1;margin:0;padding:6px;font-size:.8rem}#sjln .btn{display:block;width:100%;margin:10px 0;text-align:center;box-sizing:border-box}";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
var subs=function(c){return String(c.subject||"").split(/\s*[,|]\s*/).filter(Boolean);};
var cache={},seq=0;
function load(){return window.sjhLoad?window.sjhLoad():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-firestore.js")]).then(function(r){var a=r[0].getApp(),au=r[1].getAuth(a);return au.authStateReady().then(function(){return{db:r[2].getFirestore(a),user:au.currentUser,f:r[2]};});});}
function memo(k,fn){return cache[k]||(cache[k]=fn().catch(function(e){delete cache[k];throw e;}));}
function url(q){return"#/learn"+(Object.keys(q).length?"?"+new URLSearchParams(q):"");}
var okU=function(x){return /^https:\/\//.test(x||"")||/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(x||"")?x:"";};
var nf=function(x){return String(x||"").normalize("NFC");};
var PAPER=new RegExp("\\s*[-–(]?\\s*((?:১ম|২\u09AF\u09BC|প্রথম|দ্বিতী\u09AF\u09BC)\\s*পত্র)\\s*\\)?$");
var base=function(n){return nf(n).replace(PAPER,"").trim()||nf(n);};
var tid=function(k){return"th_"+encodeURIComponent(k).slice(0,1400);};
var ic=function(p){return'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+p+"</svg>";};
var BOOK=ic('<path d="M4 19V5a2 2 0 012-2h14v15H6a2 2 0 00-2 2 2 2 0 002 2h14"/>'),PLAY=ic('<path d="M8 5l11 7-11 7z"/>'),TEST=ic('<path d="M9 4h6v3H9zM15 5h3v16H6V5h3M9 12h6M9 16h4"/>'),TICK=ic('<path d="M5 13l4 4L19 7"/>');
var yid=function(v){var y=String(v||"").match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/);return y?y[1]:"";};
function lessons(f,db,cid){return memo("l/"+cid,function(){return f.getDocs(f.collection(db,"courses",cid,"lessons")).then(function(s){return s.docs.map(function(d){return Object.assign({id:d.id,cid:cid,key:cid+"/"+d.id},d.data());}).filter(function(x){return!x.archived;}).sort(function(a,b){return(a.no||0)-(b.no||0);});});});}
function redraw(){cache={};var b=document.querySelector("#sjln");if(b)b.dataset.h="";render();}
/* নিচ থেকে ওঠা পপ-আপ: বোতামের তালিকা অথবা ফর্ম */
function pop(icon,title,body){var d=document.createElement("div");d.className="sjpop";
 d.innerHTML='<div role="dialog" aria-modal="true"><span class="hd">'+icon+"</span><h2>"+esc(title)+"</h2>"+body+'<button class="x" data-x0>বন্ধ করো</button></div>';
 document.body.appendChild(d);d.addEventListener("click",function(e){if(e.target===d||e.target.hasAttribute("data-x0"))d.remove();});return d;}
function menu(icon,title,items){return new Promise(function(ok){var d=pop(icon,title,items.map(function(i){return'<button class="it" data-v="'+esc(i[1])+'">'+esc(i[0])+"</button>";}).join(""));
 d.addEventListener("click",function(e){var v=e.target.dataset.v;if(v){d.remove();ok(v);}else if(e.target===d||e.target.hasAttribute("data-x0"))ok(null);});});}
function why(e){return e&&e.code==="permission-denied"?"অনুমতি নেই (permission-denied)। Firebase Rules ও অ্যাডমিন ইমেইল যাচাই দেখো।":String(e&&(e.code||e.message)||e);}
async function addSubject(c,name,hash){
 try{var L=await load(),f=L.f,db=L.db;
  var old=(await f.getDocs(f.collection(db,"subjects"))).docs.map(function(d){return d.data();}).some(function(x){return!x.archived&&x.level===c.l&&nf(x.name)===nf(name)&&(!x.group||x.group==="all"||x.group===c.g);});
  if(!old)await f.addDoc(f.collection(db,"subjects"),{name:name,level:c.l,group:c.g,order:99,archived:false,createdAt:f.serverTimestamp()});
  cache={};location.hash=hash;redraw();
  pop(old?"ℹ️":"✅",old?"এটি আগে থেকেই আছে":"যোগ হয়েছে",'<p>'+esc(name)+" — এখন “＋ নতুন ক্লাস” চেপে ভিডিও, PDF ও কুইজ দাও।</p>");
 }catch(e){pop("⚠️","যোগ হয়নি",'<p>'+esc(why(e))+"</p>");}}
function add(kind,c){
 var q={l:c.l};if(c.g!=="all")q.g=c.g;
 if(kind==="paper")return menu("➕","কোন পত্র যোগ করবে?",[["১ম পত্র","১ম পত্র"],["২য় পত্র","২য় পত্র"]]).then(function(n){if(!n)return;var name=base(c.sub)+" "+n;return addSubject(c,nf(name),url(Object.assign(q,{s:base(c.sub),p:nf(name)})));});
 var d=pop("➕","নতুন বিষয়",'<input name="name" placeholder="বিষয়ের নাম" maxlength="80"><button class="ok">যোগ করো</button>');
 d.querySelector(".ok").onclick=function(){var v=nf(d.querySelector("input").value.trim()).replace(/[,|]/g," ");if(!v)return d.querySelector("input").focus();d.remove();addSubject(c,v,url(Object.assign(q,{s:base(v)},base(v)!==v?{p:v}:{})));};}
function classForm(c,T,n){
 var x=n<0?{}:T.list[n],m=n<0?{}:T.meta[n];
 var inp=function(k,label,hint){return"<label>"+label+'<input name="'+k+'" value="'+esc(x[k]||"")+'" placeholder="'+hint+'"></label>';};
 var quiz=T.ex.map(function(e){var on=n>=0&&(m.ex?m.ex.indexOf(e.id)>-1:x.topic&&nf(e.title).indexOf(nf(x.topic))>-1);return'<label class="chk"><input type="checkbox" value="'+esc(e.id)+'"'+(on?" checked":"")+"> "+esc(e.title)+"</label>";}).join("");
 var d=pop("🎬",n<0?"নতুন ক্লাস":"ক্লাস সম্পাদনা",
  inp("title","🏷️ ক্লাসের টাইটেল *","যেমন: ক্লাস ১ — নেটওয়ার্ক পরিচিতি")+inp("topic","📌 টপিকের নাম","যেমন: নেটওয়ার্ক টপোলজি")+inp("chapter","📚 অধ্যায়","যেমন: অধ্যায় ২")+inp("teacher","👨‍🏫 শিক্ষকের নাম","যেমন: রাকিব স্যার")
  +inp("youtube","▶️ ভিডিও (YouTube লিংক)","https://youtu.be/...")+inp("pdf","📄 PDF (Google Drive লিংক)","https://drive.google.com/...")
  +"<label>📝 ছোট নোট<textarea name=\"note\" rows=\"3\">"+esc(x.note||"")+"</textarea></label>"
  +'<div class="qz"><b>❓ এই ক্লাসের কুইজ</b>'+(quiz||"<p>এই বিষয়ে এখনো কোনো কুইজ নেই।</p>")+'<a href="#/admin" data-x0>＋ নতুন কুইজ বানাও</a></div><p class="er"></p><button class="ok">সেভ করো</button>');
 var b=d.querySelector(".ok"),er=d.querySelector(".er");
 b.onclick=async function(){var v={};d.querySelectorAll("input[name],textarea").forEach(function(i){v[i.name]=i.value.trim();});
  if(!v.title&&!v.topic)return er.textContent="ক্লাসের টাইটেল লিখো।";
  if(v.youtube&&!yid(v.youtube))return er.textContent="ভিডিও লিংকটি সঠিক YouTube লিংক নয়।";
  if(v.pdf&&!/^https:\/\//.test(v.pdf))return er.textContent="PDF লিংক https:// দিয়ে শুরু হতে হবে।";
  if(!v.topic)v.topic=v.title;if(!v.title)v.title=v.topic;
  b.disabled=true;
  try{var L=await load(),f=L.f,db=L.db,key=x.key;
   if(n<0){var cid=c.course;if(!cid)cid=c.course=(await f.addDoc(f.collection(db,"courses"),{title:c.sub+" ক্লাস",subject:c.sub,level:c.l,group:c.g,desc:"",at:f.serverTimestamp()})).id;
    var ref=await f.addDoc(f.collection(db,"courses",cid,"lessons"),Object.assign(v,{subject:c.sub,no:Date.now(),at:f.serverTimestamp()}));key=cid+"/"+ref.id;
    x=Object.assign({cid:cid,id:ref.id,key:key},v);n=0;T={list:[x],meta:[{}],ex:T.ex};}
   else await f.updateDoc(f.doc(db,"courses",x.cid,"lessons",x.id),v);
   if(T.ex.length)await f.setDoc(f.doc(db,"settings",tid("ls:"+key)),{ex:[].map.call(d.querySelectorAll(".chk input:checked"),function(i){return i.value;})},{merge:true});
   d.remove();redraw();}catch(e){b.disabled=false;er.textContent="সেভ হয়নি ("+(e.code||e.message)+")";}};}
function topicExam(T,n){var x=T.list[n],m=T.meta[n],linked=T.ex.filter(function(e){return m.ex?m.ex.indexOf(e.id)>-1:x.topic&&nf(e.title).indexOf(nf(x.topic))>-1;});
 var h=linked.map(function(e){var r=T.taken[e.id];return'<a class="it" href="#/exam?id='+encodeURIComponent(e.id)+'">'+esc(e.title)+"<small>"+(r?"✅ দিয়েছ, স্কোর "+esc(r.score)+" / "+esc(r.total):"এখনো দাওনি, শুরু করো")+"</small></a>";}).join("")||"<p>এই টপিকে এখনো পরীক্ষা যোগ হয়নি।</p>";
 if(T.admin)h+='<button class="it" data-link>＋ পরীক্ষা যুক্ত করো</button>';
 var d=pop("📝",x.topic||"পরীক্ষা",h);
 d.addEventListener("click",function(e){if(e.target.closest("a"))return d.remove();if(!e.target.hasAttribute("data-link"))return;d.remove();
  if(!T.ex.length)return pop("📝","আগে পরীক্ষা বানাও",'<p>অ্যাডমিনে গিয়ে এই বিষয়ের নামে পরীক্ষা তৈরি করো, তারপর এখানে যুক্ত করো।</p>');
  var p=pop("🔗","কোন পরীক্ষা এই টপিকের?",T.ex.map(function(a){return'<label><input type="checkbox" value="'+esc(a.id)+'"'+(linked.indexOf(a)>-1?" checked":"")+"> "+esc(a.title)+"</label>";}).join("")+'<button class="ok">সেভ করো</button>');
  p.querySelector(".ok").onclick=function(){var ids=[].map.call(p.querySelectorAll("input:checked"),function(i){return i.value;});save("ls:"+x.key,{ex:ids}).then(function(){p.remove();redraw();}).catch(fail);};});}
var pst=document.createElement("style");pst.textContent="#sjln .g{gap:14px 12px}#sjln .w{position:relative}#sjln .w .c{display:block;min-height:0;padding:0 0 10px;border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh)}#sjln .w .c img,#sjln .w .c .ph{display:flex;align-items:center;justify-content:center;width:100%;margin:0 0 8px;aspect-ratio:16/9;object-fit:cover}#sjln .ph{background:linear-gradient(135deg,#3F4FE0,#17215E);color:#F4B400}#sjln .ph svg{width:36px;height:36px}#sjln .w .c b,#sjln .w .c small{display:block;padding:0 8px}"
+"#sjln .more{position:absolute;top:6px;right:6px;width:34px;height:34px;min-height:0;padding:0;border-radius:50%;background:#fff;color:#17215E;font-size:1.2rem;font-weight:800;box-shadow:0 2px 8px #0005}#sjln .add{display:block;width:100%;margin:10px 0;background:none;border:2px dashed var(--pri);color:var(--pri)}"
+"#sjln .ln{display:flex;align-items:center;gap:8px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:8px;margin:10px 0;box-shadow:var(--sh)}#sjln .ln a{display:flex;gap:10px;align-items:center;flex:1;min-width:0;color:inherit;text-decoration:none}#sjln .ln img,#sjln .ln .ph{width:108px;flex:none;aspect-ratio:16/9;border-radius:10px;object-fit:cover;display:flex;align-items:center;justify-content:center}#sjln .ln .ph svg{width:24px;height:24px}#sjln .tx{min-width:0}#sjln .tx b,#sjln .tx small{display:block}#sjln .tx small{color:var(--mut)}"
+"#sjln .xm{flex:none;width:58px;padding:0;background:none;color:inherit;box-shadow:none}#sjln .xm svg{display:block;box-sizing:border-box;width:44px;height:44px;margin:0 auto;padding:10px;border-radius:50%;background:linear-gradient(145deg,#FFD55C,#F4B400);color:#17215E;box-shadow:0 4px 10px -3px #F4B400}#sjln .xm.ok svg{background:linear-gradient(145deg,#35C777,#16834A);color:#fff}#sjln .xm.no svg{background:var(--line);box-shadow:none}#sjln .xm i{font-style:normal;font-size:.72rem}#sjln .crs{display:block;margin:12px 0;color:var(--mut)}"
+".sjpop{position:fixed;inset:0;z-index:9998;background:#0B123099;display:flex;align-items:flex-end;justify-content:center}.sjpop>div{width:100%;max-width:480px;max-height:85vh;overflow:auto;box-sizing:border-box;background:var(--card);color:var(--ink);border-radius:28px 28px 0 0;padding:20px 18px calc(18px + env(safe-area-inset-bottom));text-align:center}.sjpop .hd{display:inline-flex;align-items:center;justify-content:center;width:60px;height:60px;border-radius:50%;background:#F4B40033;font-size:1.8rem}.sjpop .it,.sjpop .ok,.sjpop .x,.sjpop input:not([type=checkbox]){display:block;width:100%;box-sizing:border-box;margin:8px 0}.sjpop .it{background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:14px;padding:13px;text-decoration:none;font-weight:600}.sjpop .it small{display:block;font-weight:400;color:var(--mut)}.sjpop .x{background:none;color:var(--mut)}.sjpop label{text-align:left}.sjpop label input{width:auto;min-height:0}";
pst.textContent+="#sjln .ln{flex-wrap:wrap}#sjln .acts{display:flex;gap:8px;width:100%}#sjln .acts>*{flex:1;display:flex;align-items:center;justify-content:center;min-height:38px;margin:0;padding:4px;border-radius:10px;background:var(--bg);border:1px solid var(--line);color:var(--pri);font-size:.85rem;font-weight:600;text-decoration:none}#sjln .acts .pdf{color:var(--err)}.sjpop label{display:block;margin-top:10px;font-weight:600}.sjpop label input,.sjpop textarea{font-weight:400;margin-top:4px;width:100%;box-sizing:border-box}.sjpop label.chk{font-weight:400}.sjpop label.chk input{width:auto}.sjpop .qz{margin:14px 0;padding:10px;border:1px dashed var(--pri);border-radius:14px;text-align:left}.sjpop .er{color:var(--err)}";
pst.textContent+="#sjln .guide{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;text-align:center;line-height:2}#sjln .acts{flex-wrap:wrap}";
document.head.appendChild(pst);
function card(k,h,i,t,s,img){return{k:k,h:h,i:i,t:t,s:s,img:img};}
function prog(list,done){var n=list.filter(function(x){return done[x.key];}).length;return n+" / "+list.length+" শেষ";}
function mark(n,t){return n===t?"🟢":n?"🔵":"⚪";}
function uniq(a){return a.filter(function(x,i){return a.indexOf(x)===i;});}
async function view(q){
 var L=await load(),f=L.f,db=L.db,u=L.user;
 if(!u||!u.emailVerified)return{t:"পড়া শুরু করো",h:'<p>আগে ভেরিফাইড ইমেইল দিয়ে <a href="#/profile">লগইন</a> করো।</p>'};
 var me=await f.getDoc(f.doc(db,"users",u.uid)),p=me.exists()?me.data():{};
 var done={};(p.doneLessons||[]).forEach(function(k){done[k]=1;});
 var all=await memo("courses",function(){return f.getDocs(f.collection(db,"courses")).then(function(s){return s.docs.map(function(d){return Object.assign({id:d.id},d.data());}).filter(function(c){return!c.archived;});});});
 var admin=p.role==="admin";
 var th=function(k){return memo(tid(k),function(){return f.getDoc(f.doc(db,"settings",tid(k))).then(function(d){return d.exists()&&d.data()||{};});}).catch(function(){return{};});};
 var list=function(n){return memo(n,function(){return f.getDocs(f.collection(db,n)).then(function(s){return s.docs.map(function(d){return Object.assign({id:d.id},d.data());}).filter(function(x){return!x.archived;});});}).catch(function(){return[];});};
 var go=function(o){return url(Object.assign({},q,o));};
 var crumbs=[["একাডেমিক",{}]],keep={};
 ["l","g","s","p","c","ch"].forEach(function(k){if(q[k]!==undefined){keep[k]=q[k];var n=k==="l"?(LV[q[k]]||[])[1]:k==="g"?(GR[q[k]]||[0,"সব"])[1]:k==="c"?(all.find(function(c){return c.id===q[k];})||{}).title:q[k]||"সাধারণ";crumbs.push([n,Object.assign({},keep)]);}});
 var out=function(t,h){return{t:t,h:h,crumbs:crumbs,ctx:{l:q.l,g:q.g||"all",sub:q.s}};};
 var grid=async function(a,extra){
  var t=await Promise.all(a.map(function(c){return th(c.k);}));
  return(a.length?'<div class="g">'+a.map(function(c,n){var x=t[n],img=okU(x.img)||okU(c.img),cap=x.cap||c.s;
   return'<div class="w"><a class="c" href="'+esc(c.h)+'">'+(img?'<img alt="" src="'+esc(img)+'">':'<span class="ph">'+BOOK+'</span>')+'<b>'+esc(c.t)+"</b>"+(cap?"<small>"+esc(cap)+"</small>":"")+"</a>"
   +(admin?'<button class="more" aria-label="সম্পাদনা" data-k="'+esc(c.k)+'">⋮</button>':"")+"</div>";}).join("")+"</div>":extra?"":'<p>📭 এখানে এখনো কিছু যোগ হয়নি।</p>')+(extra||"");};
 var plus=function(a,t){return admin?'<button class="add" data-add="'+a+'">＋ '+t+'</button>':"";};
 var exams=await list("exams");
 var catSnap=null; try{catSnap=await f.getDoc(f.doc(db,"settings","catalog"));}catch(e){}
 var catHidden=catSnap&&catSnap.exists()?catSnap.data().hidden:undefined;
 var SC=window.SJCore, allowedKeys=null, hiddenKeys=[];
 if(SC){
   if(!admin&&p&&SC.classById(p.classId)) allowedKeys=SC.legacyKeysFor({classId:p.classId,courses:p.courses||[]});
   SC.normalizeHidden(catHidden).forEach(function(id){var k=SC.LEGACY_CLASS[id]||SC.LEGACY_COURSE[id]; if(k) hiddenKeys.push(k);});
 }
 var keyOK=function(k){ if(admin) return true; if(hiddenKeys.indexOf(k)>=0) return false; return !allowedKeys||allowedKeys.indexOf(k)>=0; };
 if(q.l&&!keyOK(q.l)) return out("পাওয়া যায়নি",'<p>এই শ্রেণি বা কোর্সটি এখন তোমার জন্য দেখানো হচ্ছে না।</p>');
 if(!q.l){var lv=Object.keys(LV).filter(function(k){return keyOK(k)&&(admin||all.concat(exams).some(function(c){return c.level===k;}));});
  lv.sort(function(a,b){return(b===p.level)-(a===p.level);});
  return out("শ্রেণি বাছাই করো",await grid(lv.map(function(k){return card("l:"+k,url({l:k}),LV[k][0],LV[k][1],k===p.level?"তোমার শ্রেণি":"");})));}
 var cs=all.filter(function(c){return c.level===q.l;});
 if(GROUPED[q.l]&&q.g===undefined)return out("বিভাগ বাছাই করো",await grid(Object.keys(GR).map(function(k){return card("g:"+q.l+":"+k,go({g:k}),GR[k][0],GR[k][1],k===p.group?"তোমার বিভাগ":"");})));
 var inG=function(c){return c.level===q.l&&(!q.g||!c.group||c.group==="all"||c.group===q.g);};
 cs=cs.filter(inG);
 var ex=exams.filter(inG),sj=(await list("subjects")).filter(inG),ctx=q.l+":"+(q.g||"");
 var full=uniq([].concat.apply([],cs.map(function(c){var s=subs(c);return s.length?s.map(nf):[""];})).concat(ex.map(function(x){return nf(x.subject).trim();}).filter(Boolean),admin?sj.map(function(x){return nf(x.name);}):[]));
 var simg=function(n){return(sj.find(function(x){return base(x.name)===n||nf(x.name)===n;})||{}).img;};
 if(q.s===undefined)return out("বিষয় বাছাই করো",await grid(uniq(full.map(base)).map(function(n){return card("s:"+ctx+":"+n,go({s:n}),"📚",n||"সাধারণ","",simg(n));}),plus("sub","নতুন বিষয়")));
 var papers=full.filter(function(n){return base(n)===q.s&&n!==q.s;});
 if(papers.length&&q.p===undefined){if(full.indexOf(q.s)>-1)papers.unshift(q.s);
  return out("পত্র বাছাই করো",await grid(papers.map(function(n){return card("p:"+ctx+":"+n,go({p:n}),"📗",n,"",simg(n));}),plus("paper","নতুন পত্র")));}
 var sub=q.p||q.s;
 cs=cs.filter(function(c){var s=subs(c).map(nf);return sub?s.indexOf(sub)>-1:!s.length;});
 ex=ex.filter(function(x){return nf(x.subject).trim()===sub;});
 if(q.x)return out("এই বিষয়ের পরীক্ষা",await grid(ex.map(function(x){return card("e:"+x.id,"#/exam?id="+encodeURIComponent(x.id),x.kind==="cq"?"✍️":"📝",x.title,x.count?x.count+"টি প্রশ্ন":"",x.thumb);})));
 if(!q.c){var got=await Promise.all(cs.map(function(c){return lessons(f,db,c.id);}));
  var all2=[].concat.apply([],got).filter(function(x){return!x.subject||nf(x.subject)===sub;});
  var taken={};try{(await f.getDocs(f.collection(db,"users",u.uid,"results"))).docs.forEach(function(d){var r=d.data();taken[r.examId]=r;});}catch(e){}
  var meta=await Promise.all(all2.map(function(x){return th("ls:"+x.key);}));
  var last=null,h=all2.map(function(x,n){var m=meta[n],y=yid(x.youtube),img=okU(m.img)||okU(x.img)||(y?"https://i.ytimg.com/vi/"+y+"/mqdefault.jpg":""),ch=x.chapter||"",head=ch!==last&&ch?"<h3>"+esc(ch)+"</h3>":"";last=ch;
   var linked=ex.filter(function(e){return m.ex?m.ex.indexOf(e.id)>-1:x.topic&&nf(e.title).indexOf(nf(x.topic))>-1;});
   var ok=linked.some(function(e){return taken[e.id];});
   return head+'<div class="ln"><a href="'+esc(go({c:x.cid,ch:ch,ls:x.id,f:1}))+'">'+(img?'<img alt="" src="'+esc(img)+'">':'<span class="ph">'+PLAY+'</span>')+'<span class="tx"><b>'+esc(x.title||x.topic||"ক্লাস")+"</b><small>"+esc([x.title&&x.topic!==x.title&&x.topic,x.teacher].filter(Boolean).join(" · "))+(done[x.key]?" ✅ দেখা হয়েছে":"")+'</small></span></a><button class="xm'+(ok?" ok":linked.length?"":" no")+'" data-x="'+n+'" aria-label="এই টপিকের পরীক্ষা">'+(ok?TICK:TEST)+"<i>কুইজ</i></button>"+(/^https:\/\//.test(x.pdf||"")||admin?'<div class="acts">'+(admin&&!y?'<button data-e="'+n+'">▶️ ভিডিও যোগ</button>':"")+(/^https:\/\//.test(x.pdf||"")?'<a class="pdf" href="'+esc(x.pdf)+'" target="_blank" rel="noopener">📄 PDF নোট</a>':admin?'<button data-e="'+n+'">📄 PDF যোগ</button>':"")+(admin?'<button data-e="'+n+'">✏️ সম্পাদনা</button>':"")+"</div>":"")+"</div>";}).join("");
  var foot=(ex.length?'<a class="btn" href="'+esc(go({x:1}))+'">📝 এই বিষয়ের সব পরীক্ষা ('+ex.length+")</a>":"")+cs.map(function(c){return'<a class="crs" href="'+esc(go({c:c.id}))+'">🎓 '+esc(c.title)+": অধ্যায়, সার্টিফিকেট ও রিভিউ</a>";}).join("");
  var r1=out(sub+" ক্লাস",plus("class","নতুন ক্লাস")+(q.p?"":plus("paper","নতুন পত্র"))+(h||(admin?'<div class="guide"><b>এই পাতায় ক্লাস সাজাও</b><p>“＋ নতুন ক্লাস” চাপলে এই ঘরগুলো পাবে:</p><p>🏷️ টাইটেল · 📌 টপিক · 📚 অধ্যায় · 👨‍🏫 শিক্ষক<br>▶️ ভিডিও · 📄 PDF · ❓ কুইজ</p><small>সংস্করণ ৪</small></div>':"<p>📭 এখনো কোনো ক্লাস যোগ হয়নি।</p>"))+foot);
  r1.topics={list:all2,meta:meta,ex:ex,taken:taken,admin:admin};r1.ctx={l:q.l,g:q.g||"all",sub:sub,course:cs[0]&&cs[0].id};
  return r1;}
 var les=await memo("l/"+q.c,function(){return f.getDocs(f.collection(db,"courses",q.c,"lessons")).then(function(s){return s.docs.map(function(d){return Object.assign({id:d.id,key:q.c+"/"+d.id},d.data());}).filter(function(x){return!x.archived;}).sort(function(a,b){return(a.no||0)-(b.no||0);});});});
 if(sub)les=les.filter(function(x){return!x.subject||nf(x.subject)===sub;});
 var chs=uniq(les.map(function(x){return x.chapter||"";}));
 if(q.ch===undefined){var title=(cs.find(function(c){return c.id===q.c;})||{}).title||"",full100=les.length&&les.every(function(x){return done[x.key];});
  var r0=out("অধ্যায় বাছাই করো",(full100?'<button class="btn" id="sjcert">🎓 সার্টিফিকেট ডাউনলোড করো</button>':les.length?'<p>🎓 সব লেসন শেষ করলে সার্টিফিকেট পাবে ('+prog(les,done)+")</p>":"")+await grid(chs.map(function(ch){var a=les.filter(function(x){return(x.chapter||"")===ch;}),n=a.filter(function(x){return done[x.key];}).length;return card("ch:"+q.c+":"+ch,go({ch:ch}),mark(n,a.length),ch||"সাধারণ",prog(a,done));})));
  if(full100)r0.cert={name:p.name||u.displayName||"শিক্ষার্থী",course:title+(sub&&sub!==title?" ("+sub+")":"")};
  r0.rev={id:q.c,can:full100,admin:admin,uid:u.uid,name:p.name||u.displayName||"শিক্ষার্থী"};
  return r0;}
 var a=les.filter(function(x){return(x.chapter||"")===q.ch;});
 var bar='<div class="bar"><b style="width:'+(a.length?a.filter(function(x){return done[x.key];}).length*100/a.length:0)+'%"></b></div><p>'+prog(a,done)+"</p>";
 if(!q.ls)return out("লেসন বাছাই করো",bar+await grid(a.map(function(x){return card("ls:"+x.key,go({ls:x.id}),done[x.key]?"🟢":"⚪",x.topic||"লেসন",done[x.key]?"✅ সম্পন্ন":x.teacher||"",x.img);})));
 var i=a.findIndex(function(x){return x.id===q.ls;}),x=a[i];if(!x)return out("লেসন পাওয়া যায়নি","");
 var y=String(x.youtube||"").match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([\w-]{11})/);
 var h=(x.teacher||x.topic?"<p>"+esc([x.topic,x.teacher].filter(Boolean).join(" · "))+"</p>":"")+(y?'<iframe src="https://www.youtube-nocookie.com/embed/'+y[1]+'" allowfullscreen title="ভিডিও"></iframe>':"")+(x.note?'<div class="card" style="white-space:pre-wrap">'+esc(x.note)+"</div>":"")
  +(/^https:\/\//.test(x.pdf||"")?'<p><a href="'+esc(x.pdf)+'" target="_blank" rel="noopener">📄 PDF নোট খোলো</a></p>':"")
  +'<button class="btn" id="sjdone" data-k="'+esc(x.key)+'"'+(done[x.key]?" disabled":"")+">"+(done[x.key]?"✅ সম্পন্ন হয়েছে":"✔️ পড়া শেষ")+"</button>"
  +'<a class="btn" href="'+esc(a[i+1]?go({ls:a[i+1].id}):url(keep))+'">'+(a[i+1]?"পরের লেসন →":"অধ্যায়ের তালিকায় ফিরো")+"</a>";
 var r=out(x.title||x.topic||"লেসন",h);
 r.done=function(){return f.updateDoc(f.doc(db,"users",u.uid),{doneLessons:f.arrayUnion(x.key)});};
 return r;}
function render(){
 var app=document.getElementById("app");if(!app)return;syncNames().catch(function(){});
 extras(app);
 app.querySelectorAll('#sjhm a.hc[href^="#/courses"]').forEach(function(a){a.setAttribute("href","#/learn");});
 ["courses","admin"].forEach(function(n){if(location.hash.split("?")[0]==="#/"+n&&location.hash.indexOf("?")<0&&app.firstElementChild&&!app.querySelector("#sjgo"))app.insertAdjacentHTML("afterbegin",'<p id="sjgo"><a href="#/learn">📚 ধাপে ধাপে পড়ো'+(n==="admin"?" / থাম্বনেল যোগ করো":"")+' →</a></p>');});
 var hm=app.querySelector("#sjhm .foot");if(hm&&!app.querySelector("#sjblgo"))hm.insertAdjacentHTML("beforebegin",'<p id="sjblgo" style="text-align:center;margin-top:18px"><a href="#/blog">📰 ব্লগ ও পড়ার টিপস →</a></p>');
 if(location.hash==="#/admin"&&app.querySelector("#sjgo")&&!app.querySelector("#sjblad"))app.querySelector("#sjgo").insertAdjacentHTML("afterend",'<p id="sjblad"><a href="#/blog">📰 ব্লগ লেখো →</a></p>');
 if(hm&&!app.querySelector("#sjsugo"))hm.insertAdjacentHTML("beforebegin",'<p id="sjsugo" style="text-align:center"><a href="#/setup">✏️ প্রোফাইল ঠিক করো</a></p>');
 if(hm&&!app.querySelector("#sjfdgo"))hm.insertAdjacentHTML("beforebegin",'<p id="sjfdgo" style="text-align:center"><a href="#/feed">💬 শিক্ষার্থী ফিড →</a></p>');
 if(hm&&!app.querySelector("#sjchgo"))hm.insertAdjacentHTML("beforebegin",'<p id="sjchgo" style="text-align:center"><a href="#/parent">👪 অভিভাবক</a></p>');
 idBox(app);myNo();checkUser().catch(function(){});inboxLink(app);studentBar();adminHub(app);
 if(location.hash==="#/admin"&&app.querySelector("#sjgo")&&!app.querySelector("#sjstgo"))app.querySelector("#sjgo").insertAdjacentHTML("afterend",'<p id="sjstgo"><a href="#/students">🔍 শিক্ষার্থী খোঁজো →</a></p>');
 if(hm&&!app.querySelector("#sjpfgo"))hm.insertAdjacentHTML("beforebegin",'<p id="sjpfgo" style="text-align:center"><a href="#/portfolio">🧑‍🎓 আমার পোর্টফোলিও →</a></p>');
 var h=location.hash;if(/^#\/premium(\?|$)/.test(h))return premium(app);if(/^#\/mysub(\?|$)/.test(h))return mysub(app);if(/^#\/feed(\?|$)/.test(h))return feed(app);if(/^#\/chat(\?|$)/.test(h))return chat(app,h);if(/^#\/parent(\?|$)/.test(h))return parent(app);if(/^#\/control(\?|$)/.test(h))return control(app);if(/^#\/features(\?|$)/.test(h))return features(app);if(/^#\/setup(\?|$)/.test(h))return setup(app);if(/^#\/students(\?|$)/.test(h))return students(app,h);if(/^#\/inbox(\?|$)/.test(h))return inbox(app,h);if(/^#\/teacher(\?|$)/.test(h))return teacher(app,h);if(/^#\/portfolio(\?|$)/.test(h))return portfolio(app,h);if(/^#\/blog(\?|$)/.test(h))return blog(app,h);if(!/^#\/learn(\?|$)/.test(h))return;
 var box=app.querySelector("#sjln");if(box&&box.dataset.h===h)return;
 if(!document.getElementById("sjln-css")){var s=document.createElement("style");s.id="sjln-css";s.textContent=CSS;document.head.appendChild(s);}
 var my=++seq;app.innerHTML='<section id="sjln" data-h="'+esc(h)+'"><p>⏳ লোড হচ্ছে…</p></section>';
 view(Object.fromEntries(new URLSearchParams(h.split("?")[1]||""))).then(function(r){
  var el=app.querySelector("#sjln");if(my!==seq||!el)return;
  var c=r.crumbs||[],back=c.length>1?url(c[c.length-2][1]):"#/";
  if(/[?&]ls=/.test(h))back=url(c[c.length-1][1]);
  if(/[?&]f=1/.test(h)){var bq=Object.assign({},c[c.length-1][1]);delete bq.c;delete bq.ch;back=url(bq);}
  el.innerHTML='<p><a href="'+esc(back)+'">← পেছনে</a></p><div class="bc">'+c.map(function(x){return'<a href="'+esc(url(x[1]))+'">'+esc(x[0])+"</a>";}).join(" › ")+"</div><h1>"+esc(r.t)+"</h1>"+r.h;
  el.querySelectorAll(".more").forEach(function(bt){bt.onclick=function(){menu("✏️","কী বদলাবে?",[["ছবি (থাম্বনেল)","img"],["নিচের লেখা","cap"],["ছবি ও লেখা মুছো","del"]]).then(function(a){if(a)edit(bt.dataset.k,a);});};});
  el.querySelectorAll("[data-add]").forEach(function(bt){bt.onclick=function(){if(bt.dataset.add==="class")classForm(r.ctx,r.topics,-1);else add(bt.dataset.add,r.ctx);};});
  el.querySelectorAll("[data-e]").forEach(function(bt){bt.onclick=function(){classForm(r.ctx,r.topics,+bt.dataset.e);};});
  el.querySelectorAll("[data-x]").forEach(function(bt){bt.onclick=function(){topicExam(r.topics,+bt.dataset.x);};});
  if(r.rev)reviews(el,r.rev);
  var ct=el.querySelector("#sjcert");if(ct&&r.cert)ct.onclick=function(){certificate(r.cert);};
  var b=el.querySelector("#sjdone");if(b&&r.done)b.onclick=function(){b.disabled=true;r.done().then(function(){b.textContent="✅ সম্পন্ন হয়েছে";}).catch(function(e){b.disabled=false;b.textContent="সেভ হয়নি, আবার চাপো ("+(e.code||"error")+")";});};
 }).catch(function(e){var el=app.querySelector("#sjln");if(my===seq&&el)el.innerHTML='<p>লোড করা যায়নি ('+esc(e.code||e.message)+')। পেজ রিফ্রেশ করো।</p><p><a href="#/">হোম</a></p>';});}
function shrink(file){return new Promise(function(ok,no){var im=new Image(),u=URL.createObjectURL(file);
 im.onload=function(){var c=document.createElement("canvas"),W=640,H=360,r=Math.max(W/im.width,H/im.height),q=.85,d;c.width=W;c.height=H;
  var x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,W,H);x.drawImage(im,(W-im.width*r)/2,(H-im.height*r)/2,im.width*r,im.height*r);
  do{d=c.toDataURL("image/jpeg",q);q-=.1;}while(d.length>95000&&q>.3);URL.revokeObjectURL(u);ok(d);};
 im.onerror=no;im.src=u;});}
function save(k,o){return load().then(function(L){return L.f.setDoc(L.f.doc(L.db,"settings",tid(k)),o,{merge:true});}).then(function(){delete cache[tid(k)];var b=document.querySelector("#sjln");if(b)b.dataset.h="";render();});}
function certificate(c){
 var v=document.createElement("canvas");v.width=1600;v.height=1130;var x=v.getContext("2d");
 x.fillStyle="#FFFDF5";x.fillRect(0,0,1600,1130);x.strokeStyle="#F4B400";x.lineWidth=26;x.strokeRect(40,40,1520,1050);x.strokeStyle="#17215E";x.lineWidth=5;x.strokeRect(78,78,1444,974);
 var t=function(s,y,size,col,w){x.fillStyle=col||"#17215E";x.font=(w||700)+" "+size+"px sans-serif";x.textAlign="center";x.fillText(s,800,y,1340);};
 t("Study Jatra · স্টাডি যাত্রা",210,52);t("🎓 কোর্স সমাপনী সার্টিফিকেট",340,72,"#B98500");t("এই মর্মে জানানো যাচ্ছে যে",450,38,"#555",400);
 t(c.name,570,84);t("সফলভাবে সব লেসন শেষ করেছে",670,38,"#555",400);t(c.course,780,60);
 t("তারিখ: "+new Date().toLocaleDateString("bn-BD",{dateStyle:"long"}),900,36,"#555",400);t("এটি সরকারি বা স্বীকৃত একাডেমিক সনদ নয়।",1010,26,"#777",400);
 var a=document.createElement("a");a.href=v.toDataURL("image/png");a.download="study-jatra-certificate.png";document.body.appendChild(a);a.click();a.remove();}
/* ---- ব্লগ (#/blog): pages কালেকশনে blog_* ডকুমেন্ট ---- */
var CATS=["পড়ার টিপস","পরীক্ষার প্রস্তুতি","SSC","HSC","অ্যাডমিশন","ইংরেজি","ICT","ক্যারিয়ার","শিক্ষা সংবাদ"];
async function blog(app,h){
 var box=app.querySelector("#sjbl");if(box&&box.dataset.h===h)return;
 app.innerHTML='<section id="sjbl" data-h="'+esc(h)+'"><p>⏳ লোড হচ্ছে…</p></section>';box=app.querySelector("#sjbl");
 try{var q=Object.fromEntries(new URLSearchParams(h.split("?")[1]||"")),L=await load(),f=L.f,db=L.db,u=L.user,admin=false;
  if(u)try{var d=await f.getDoc(f.doc(db,"users",u.uid));admin=d.exists()&&d.data().role==="admin";}catch(e){}
  var all=(await f.getDocs(f.collection(db,"pages"))).docs.filter(function(d){return d.id.indexOf("blog_")===0;}).map(function(d){return Object.assign({id:d.id},d.data());}).sort(function(a,b){return b.id.localeCompare(a.id);});
  if(location.hash!==h||!box.isConnected)return;
  var x=all.find(function(a){return a.id===q.p;}),img=function(a){return okU(a.img)?'<img alt="" src="'+esc(a.img)+'" style="width:100%;border-radius:18px;aspect-ratio:16/9;object-fit:cover">':"";};
  var F='style="width:100%;box-sizing:border-box;margin:0 0 10px;padding:12px;font-size:1rem"';
  if(q.edit&&admin){var o=all.find(function(a){return a.id===q.edit;})||{},pic=o.img||"";
   box.innerHTML='<p><a href="#/blog">← ব্লগ</a></p><h1>'+(o.id?"লেখা সম্পাদনা":"নতুন লেখা")+'</h1><input id="bt" '+F+' placeholder="শিরোনাম" value="'+esc(o.title)+'"><select id="bc" '+F+'>'+CATS.map(function(c){return"<option"+(c===o.cat?" selected":"")+">"+c+"</option>";}).join("")+'</select><textarea id="bb" rows="12" '+F+' placeholder="পুরো লেখা">'+esc(o.body)+'</textarea><p><label>কভার ছবি <input id="bi" type="file" accept="image/*"></label></p><button id="bs">প্রকাশ করো</button>';
   box.querySelector("#bi").onchange=function(){if(this.files[0])shrink(this.files[0]).then(function(r){pic=r;}).catch(fail);};
   box.querySelector("#bs").onclick=function(){var btn=this,t=box.querySelector("#bt").value.trim(),b=box.querySelector("#bb").value.trim();
    if(!t||!b)return sheet({icon:"⚠️",title:"শিরোনাম ও লেখা দুটোই দাও",one:1});btn.disabled=true;
    f.setDoc(f.doc(db,"pages",o.id||"blog_"+Date.now()),{title:t.slice(0,150),body:b,cat:box.querySelector("#bc").value,img:pic}).then(function(){location.hash="#/blog";}).catch(function(e){btn.disabled=false;fail(e);});};
  }else if(x){
   box.innerHTML='<p><a href="#/blog">← ব্লগ</a></p>'+img(x)+'<p>'+esc(x.cat)+" · "+Math.max(1,Math.round(String(x.body).split(/\s+/).length/150))+' মিনিটের পড়া</p><h1>'+esc(x.title)+'</h1><div class="card" style="white-space:pre-wrap">'+esc(x.body)+"</div>"+(admin?'<p><a href="#/blog?edit='+x.id+'">✏️ সম্পাদনা</a></p><button id="bd">🗑️ মুছে ফেলো</button>':"");
   var del=box.querySelector("#bd");if(del)del.onclick=function(){sheet({icon:"🗑️",title:"লেখাটি স্থায়ীভাবে মুছবে?",ok:"মুছে ফেলো"}).then(function(y){if(y)f.deleteDoc(f.doc(db,"pages",x.id)).then(function(){location.hash="#/blog";}).catch(fail);});};
  }else{
   var list=all.filter(function(a){return!q.cat||a.cat===q.cat;});
   box.innerHTML='<p><a href="#/">← হোম</a></p><h1>📰 ব্লগ ও পড়ার টিপস</h1>'+(admin?'<p><a href="#/blog?edit=new">➕ নতুন লেখা</a></p>':"")+'<p>'+[""].concat(CATS.filter(function(c){return all.some(function(a){return a.cat===c;});})).map(function(c){return'<a href="#/blog'+(c?"?cat="+encodeURIComponent(c):"")+'" style="margin-right:12px;display:inline-block">'+(c||"সব")+"</a>";}).join("")+"</p>"
    +(list.length?list.map(function(a){return'<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/blog?p='+a.id+'">'+img(a)+"<h2>"+esc(a.title)+"</h2><p>"+esc(a.cat)+"</p></a>";}).join(""):"<p>📭 এখনো কোনো লেখা নেই।</p>");}
 }catch(e){if(box.isConnected)box.innerHTML='<p>ব্লগ লোড হয়নি ('+esc(e.code||e.message)+')</p><p><a href="#/">হোম</a></p>';}}
/* ---- পোর্টফোলিও (#/portfolio): প্রাইভেট, নিজের ডেটা থেকে ---- */
async function portfolio(app,h){
 if(app.querySelector("#sjpf"))return;
 app.innerHTML='<section id="sjpf" style="max-width:900px;margin:0 auto"><p>⏳ লোড হচ্ছে…</p></section>';var box=app.querySelector("#sjpf");
 try{var L=await load(),f=L.f,db=L.db,u=L.user;
  if(!u||!u.emailVerified){box.innerHTML='<p>আগে ভেরিফাইড ইমেইল দিয়ে <a href="#/profile">লগইন</a> করো।</p>';return;}
  var ref=f.doc(db,"users",u.uid),me=await f.getDoc(ref),p=me.exists()?me.data():{},pf=p.portfolio||{},done=p.doneLessons||[];
  var rs=(await f.getDocs(f.collection(db,"users",u.uid,"results"))).docs.map(function(d){return d.data();}).filter(function(r){return r.total>0;});
  var ids=uniq(done.map(function(k){return k.split("/")[0];}));
  var courses=(await Promise.all(ids.map(async function(id){try{var c=await f.getDoc(f.doc(db,"courses",id));if(!c.exists())return null;
    var ls=(await f.getDocs(f.collection(db,"courses",id,"lessons"))).docs.filter(function(d){return!d.data().archived;});
    var n=ls.filter(function(d){return done.indexOf(id+"/"+d.id)>-1;}).length;return ls.length?{title:c.data().title||"কোর্স",n:n,t:ls.length}:null;}catch(e){return null;}}))).filter(Boolean);
  if(!box.isConnected)return;
  var pct=rs.map(function(r){return Math.max(0,r.score*100/r.total);}),avg=pct.length?Math.round(pct.reduce(function(a,b){return a+b;},0)/pct.length):0;
  var full=courses.filter(function(c){return c.n===c.t;}),name=p.name||u.displayName||"শিক্ষার্থী",bn=function(n){return n.toLocaleString("bn-BD");};
  var stat=function(i,n,t){return'<div class="card" style="text-align:center;margin:0"><div style="font-size:2rem">'+i+'</div><b style="font-size:1.4rem">'+n+'</b><div>'+t+'</div></div>';};
  var badges=[[done.length>=1,"🌱","প্রথম লেসন"],[done.length>=10,"📚","১০টি লেসন"],[rs.length>=1,"📝","প্রথম পরীক্ষা"],[rs.length>=10,"🔥","১০টি পরীক্ষা"],[pct.some(function(x){return x>=90;}),"👑","৯০%+ স্কোর"],[full.length>=1,"🎓","কোর্স সম্পন্ন"]].filter(function(b){return b[0];});
  var F='style="width:100%;box-sizing:border-box;margin:0 0 10px;padding:12px;font-size:1rem"';
  box.innerHTML='<p><a href="#/">← হোম</a></p><h1>🧑‍🎓 '+esc(name)+'</h1><p>'+esc((LV[p.level]||[0,""])[1])+(p.school?" · "+esc(p.school):"")+'<br>🔒 প্রাইভেট: অন্য শিক্ষার্থীরা দেখতে পায় না</p>'
   +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'+stat("✅",bn(done.length),"লেসন শেষ")+stat("📝",bn(rs.length),"পরীক্ষা")+stat("🎯",pct.length?bn(avg)+"%":"–","গড় স্কোর")+stat("🎓",bn(full.length),"কোর্স সম্পন্ন")+'</div>'
   +'<h2>🏅 অর্জন</h2><p>'+(badges.length?badges.map(function(b){return'<span class="card" style="display:inline-block;margin:0 8px 8px 0">'+b[1]+" "+b[2]+"</span>";}).join(""):"প্রথম লেসন শেষ করলেই প্রথম ব্যাজ পাবে।")+'</p>'
   +'<h2>📘 আমার কোর্স</h2>'+(courses.length?courses.map(function(c,i){return'<div class="card"><b>'+esc(c.title)+'</b><p>'+bn(c.n)+" / "+bn(c.t)+" লেসন</p>"+(c.n===c.t?'<button data-c="'+i+'">🎓 সার্টিফিকেট</button>':"")+"</div>";}).join(""):'<p>📭 এখনো কোনো কোর্স শুরু করোনি। <a href="#/learn">শুরু করো →</a></p>')
   +'<h2>✍️ আমার সম্পর্কে</h2><textarea id="pa" rows="3" maxlength="500" '+F+' placeholder="নিজের পরিচয় ও লক্ষ্য">'+esc(pf.about)+'</textarea><input id="ps" maxlength="200" '+F+' placeholder="দক্ষতা (যেমন: গণিত, টাইপিং)" value="'+esc(pf.skills)+'"><textarea id="pp" rows="3" maxlength="800" '+F+' placeholder="প্রজেক্ট বা কাজ">'+esc(pf.projects)+'</textarea><button id="pv" class="btn">সেভ করো</button>';
  box.querySelectorAll("[data-c]").forEach(function(b){b.onclick=function(){certificate({name:name,course:courses[b.dataset.c].title});};});
  box.querySelector("#pv").onclick=function(){var b=this;b.disabled=true;
   f.updateDoc(ref,{portfolio:{about:box.querySelector("#pa").value.trim(),skills:box.querySelector("#ps").value.trim(),projects:box.querySelector("#pp").value.trim()}}).then(function(){b.textContent="✅ সেভ হয়েছে";b.disabled=false;}).catch(function(e){b.disabled=false;fail(e);});};
 }catch(e){if(box.isConnected)box.innerHTML='<p>পোর্টফোলিও লোড হয়নি ('+esc(e.code||e.message)+')</p><p><a href="#/">হোম</a></p>';}}
/* ---- কোর্স রিভিউ ও রেটিং: reviews/{courseId_uid} ---- */
async function reviews(el,o){
 var box=document.createElement("div");el.appendChild(box);
 try{var L=await load(),f=L.f,db=L.db;
  var all=(await f.getDocs(f.query(f.collection(db,"reviews"),f.where("courseId","==",o.id)))).docs.map(function(d){return Object.assign({id:d.id},d.data());});
  var mine=all.find(function(r){return r.uid===o.uid;}),st=function(n){n=Math.max(1,Math.min(5,Math.round(n)));return"★".repeat(n)+"☆".repeat(5-n);};
  var avg=all.length?all.reduce(function(a,r){return a+r.stars;},0)/all.length:0;
  var F='style="width:100%;box-sizing:border-box;margin:0 0 10px;padding:12px;font-size:1rem"';
  box.innerHTML='<h2>⭐ রিভিউ</h2><p>'+(all.length?st(avg)+" "+avg.toFixed(1)+" ("+all.length+"টি)":"এখনো কোনো রিভিউ নেই।")+"</p>"
   +(o.can?'<div class="card"><select id="rs" '+F+'>'+[5,4,3,2,1].map(function(n){return'<option value="'+n+'"'+(mine&&mine.stars===n?" selected":"")+">"+st(n)+"</option>";}).join("")+'</select><textarea id="rt" rows="3" maxlength="500" '+F+' placeholder="কোর্সটি কেমন লাগল?">'+esc(mine&&mine.text)+'</textarea><p><label><input id="rn" type="checkbox"'+(mine&&mine.name?" checked":"")+'> আমার নাম দেখাও</label></p><button id="rb" class="btn">'+(mine?"রিভিউ বদলাও":"রিভিউ দাও")+"</button></div>":"<p><small>সব লেসন শেষ করলে রিভিউ দিতে পারবে।</small></p>")
   +all.map(function(r){return'<div class="card"><b>'+st(r.stars)+"</b> "+esc(r.name||"শিক্ষার্থী")+'<p style="white-space:pre-wrap">'+esc(r.text)+"</p>"+(o.admin||r.uid===o.uid?'<button data-d="'+esc(r.id)+'">🗑️ মুছো</button>':"")+"</div>";}).join("");
  var again=function(){box.remove();reviews(el,o);};
  var b=box.querySelector("#rb");if(b)b.onclick=function(){b.disabled=true;
   f.setDoc(f.doc(db,"reviews",o.id+"_"+o.uid),{courseId:o.id,uid:o.uid,stars:Number(box.querySelector("#rs").value),text:box.querySelector("#rt").value.trim().slice(0,500),name:box.querySelector("#rn").checked?o.name.slice(0,60):""}).then(again).catch(function(e){b.disabled=false;fail(e);});};
  box.querySelectorAll("[data-d]").forEach(function(d){d.onclick=function(){sheet({icon:"🗑️",title:"রিভিউটি মুছবে?",ok:"মুছে ফেলো"}).then(function(y){if(y)f.deleteDoc(f.doc(db,"reviews",d.dataset.d)).then(again).catch(fail);});};});
 }catch(e){box.innerHTML="<p><small>রিভিউ লোড হয়নি ("+esc(e.code||e.message)+")</small></p>";}}
/* ---- শিক্ষক ড্যাশবোর্ড ও উপস্থিতি (#/teacher): শুধু role=teacher/admin ---- */
var syncedOnce=false;
async function syncNames(){if(syncedOnce)return;syncedOnce=true;var L=await load(),u=L.user;if(!u||!u.emailVerified)return;
 var me=await L.f.getDoc(L.f.doc(L.db,"users",u.uid)),nm=(me.exists()&&me.data().name)||u.displayName;if(!nm)return;
 var es=await L.f.getDocs(L.f.collection(L.db,"users",u.uid,"enrollments"));
 await Promise.all(es.docs.filter(function(d){return d.data().sname!==nm;}).map(function(d){return L.f.updateDoc(d.ref,{sname:String(nm).slice(0,60)});}));}
function teacher(app,h){
 var box=app.querySelector("#sjtc");if(box&&box.dataset.h===h)return;
 app.innerHTML='<section id="sjtc" data-h="'+esc(h)+'" style="max-width:900px;margin:0 auto"><p>⏳ লোড হচ্ছে…</p></section>';box=app.querySelector("#sjtc");
 var q=Object.fromEntries(new URLSearchParams(h.split("?")[1]||""));
 load().then(async function(L){var f=L.f,db=L.db,u=L.user;
  if(!u||!u.emailVerified){box.innerHTML='<p>আগে ভেরিফাইড ইমেইল দিয়ে <a href="#/profile">লগইন</a> করো।</p>';return;}
  var me=await f.getDoc(f.doc(db,"users",u.uid)),p=me.exists()?me.data():{};
  if(p.role!=="teacher"&&p.role!=="admin"){box.innerHTML='<p>🔒 এই পেজ শুধু শিক্ষকদের জন্য।</p><p><a href="#/">← হোম</a></p>';return;}
  var adm=p.role==="admin";
  if(!q.c){var cs=(await f.getDocs(adm?f.collection(db,"courses"):f.query(f.collection(db,"courses"),f.where("teacherUids","array-contains",u.uid)))).docs.filter(function(d){return!d.data().archived;});
   box.innerHTML='<p><a href="#/">← হোম</a></p><h1>👩‍🏫 শিক্ষক ড্যাশবোর্ড</h1>'+(cs.length?cs.map(function(d){return'<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/teacher?c='+encodeURIComponent(d.id)+'"><b>'+esc(d.data().title)+"</b><p>"+esc((LV[d.data().level]||[0,""])[1])+"</p></a>";}).join(""):'<p>📭 আপনাকে এখনো কোনো কোর্স দেওয়া হয়নি।</p>');
   return;}
  var cd=await f.getDoc(f.doc(db,"courses",q.c));
  if(!cd.exists()||(!adm&&(cd.data().teacherUids||[]).indexOf(u.uid)<0)){box.innerHTML='<p>এই কোর্সটি তোমার জন্য নয়।</p><p><a href="#/teacher">← আমার কোর্স</a></p>';return;}
  var course=cd.data(),today=new Date(Date.now()+6*36e5).toISOString().slice(0,10),date=/^\d{4}-\d{2}-\d{2}$/.test(q.d||"")?q.d:today;
  var en=(await f.getDocs(f.query(f.collectionGroup(db,"enrollments"),f.where("courseId","==",q.c)))).docs;
  var stu=en.map(function(d){return{uid:d.ref.parent.parent.id,name:d.data().sname||"নাম নেই"};}).sort(function(a,b){return a.name.localeCompare(b.name,"bn");});
  var ad=await f.getDoc(f.doc(db,"attendance",q.c+"_"+date)),st={};
  var old=ad.exists()?(ad.data().marks||{}):{};stu.forEach(function(s){st[s.uid]=old[s.uid]||"";});
  var M=[["P","✅ উপস্থিত"],["A","❌ অনুপস্থিত"],["L","⏰ দেরি"],["E","📝 অনুমোদিত"]];
  box.innerHTML='<p><a href="#/teacher">← আমার কোর্স</a></p><h1>'+esc(course.title)+'</h1><p>📅 তারিখ <input type="date" id="td" value="'+date+'"></p>'
   +(stu.length?stu.map(function(s){return'<div class="card"><b>'+esc(s.name)+'</b><div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px">'+M.map(function(m){return'<button data-u="'+esc(s.uid)+'" data-m="'+m[0]+'" style="margin:0;padding:8px 10px;font-size:.9rem">'+m[1]+"</button>";}).join("")+"</div></div>";}).join("")+'<button id="ts" class="btn">💾 উপস্থিতি সেভ করো</button>':'<p>📭 এখনো কোনো শিক্ষার্থী ইনরোল করেনি।</p>');
  var paint=function(){box.querySelectorAll("[data-u]").forEach(function(b){var on=st[b.dataset.u]===b.dataset.m;b.style.background=on?"#F4B400":"";b.style.color=on?"#17215E":"";b.style.fontWeight=on?"700":"";});};paint();
  box.querySelector("#td").onchange=function(){location.hash="#/teacher?c="+encodeURIComponent(q.c)+"&d="+this.value;};
  box.querySelectorAll("[data-u]").forEach(function(b){b.onclick=function(){st[b.dataset.u]=st[b.dataset.u]===b.dataset.m?"":b.dataset.m;paint();};});
  var sv=box.querySelector("#ts");if(sv)sv.onclick=function(){sv.disabled=true;var marks={};Object.keys(st).forEach(function(k){if(st[k])marks[k]=st[k];});
   f.setDoc(f.doc(db,"attendance",q.c+"_"+date),{courseId:q.c,date:date,marks:marks,by:u.uid,at:f.serverTimestamp()}).then(function(){sheet({icon:"✅",title:"উপস্থিতি সেভ হয়েছে",one:1});sv.disabled=false;}).catch(function(e){sv.disabled=false;fail(e);});};
 }).catch(function(e){if(box.isConnected)box.innerHTML='<p>লোড হয়নি ('+esc(e.code||e.message)+')</p>';});}
/* ---- স্টুডেন্ট আইডি, প্রোফাইল ঠিক করা (#/setup), অ্যাডমিন সার্চ (#/students) ---- */
var sid=function(n){return n?"SJ-"+String(n).padStart(6,"0"):"";},noP=null;
function myNo(){return noP||(noP=load().then(function(L){var f=L.f,db=L.db,u=L.user;if(!u||!u.emailVerified){noP=null;return 0;}
 var ur=f.doc(db,"users",u.uid),cr=f.doc(db,"counters","students");
 return f.runTransaction(db,async function(tx){var s=await tx.get(ur);if(!s.exists())return 0;if(s.data().sjNo||s.data().role!=="student")return s.data().sjNo||0;
  var c=await tx.get(cr),n=(c.exists()?c.data().n:0)+1;tx.set(cr,{n:n,uid:u.uid});tx.update(ur,{sjNo:n});return n;}).then(function(n){if(n)return f.setDoc(f.doc(db,"sjIndex",sid(n)),{uid:u.uid},{merge:true}).then(function(){return n;});return n;});}).catch(function(){noP=null;return 0;}));}
function idBox(app){if(location.hash.split("?")[0]!=="#/profile"||!app.firstElementChild||app.querySelector("#sjid"))return;
 load().then(function(L){if(!L.user||app.querySelector("#sjid")||location.hash.split("?")[0]!=="#/profile")return;
  app.insertAdjacentHTML("afterbegin",'<div class="card" id="sjid"><b></b><p><a href="#/setup">✏️ পড়ার প্রোফাইল ঠিক করো →</a></p></div>');
  myNo().then(function(n){var b=app.querySelector("#sjid b");if(b&&n)b.textContent="🪪 স্টুডেন্ট আইডি: "+sid(n);});});}
async function setup(app){
 if(app.querySelector("#sjsu"))return;
 app.innerHTML='<section id="sjsu" style="max-width:520px;margin:0 auto"><p>⏳ লোড হচ্ছে…</p></section>';var box=app.querySelector("#sjsu");
 try{var L=await load(),f=L.f,db=L.db,u=L.user;
  if(!u||!u.emailVerified){box.innerHTML='<p>আগে <a href="#/profile">লগইন</a> করো।</p>';return;}
  var ref=f.doc(db,"users",u.uid),me=await f.getDoc(ref),p=me.exists()?me.data():{},no=await myNo();
  var W={name:p.name||u.displayName||"",phone:p.phone||"",level:p.level||"",group:p.group||"",school:p.school||"",target:p.target||"",goalMin:p.goalMin||10},step=0;
  var F='style="width:100%;box-sizing:border-box;margin:0 0 12px;padding:14px;font-size:1rem"';
  var steps=function(){return["me","level"].concat(GROUPED[W.level]?["group"]:[],["school","goal"]);};
  var pick=function(k,list){return'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px">'+list.map(function(o){var on=String(W[k])===String(o[0]);return'<button data-k="'+k+'" data-v="'+o[0]+'" style="margin:0;padding:18px 8px;border-radius:20px;font-size:1rem'+(on?";background:#F4B400;color:#17215E;font-weight:800":"")+'">'+o[1]+"<br>"+o[2]+"</button>";}).join("")+"</div>";};
  var draw=function(){var all=steps(),c=all[step],h="";
   if(c==="me")h='<h1>তোমার পরিচয়</h1><input data-i="name" maxlength="60" '+F+' placeholder="নাম" value="'+esc(W.name)+'"><input data-i="phone" type="tel" maxlength="15" '+F+' placeholder="মোবাইল (ঐচ্ছিক)" value="'+esc(W.phone)+'">';
   if(c==="level")h="<h1>কোন ক্লাসে পড়ো?</h1>"+pick("level",Object.keys(LV).map(function(k){return[k,LV[k][0],LV[k][1]];}));
   if(c==="group")h="<h1>তোমার বিভাগ?</h1>"+pick("group",Object.keys(GR).map(function(k){return[k,GR[k][0],GR[k][1]];}));
   if(c==="school")h='<h1>প্রতিষ্ঠান ও লক্ষ্য</h1><input data-i="school" maxlength="80" '+F+' placeholder="স্কুল / কলেজ" value="'+esc(W.school)+'"><input data-i="target" maxlength="60" '+F+' placeholder="লক্ষ্য (যেমন: মেডিকেল)" value="'+esc(W.target)+'">';
   if(c==="goal")h="<h1>দিনে কতক্ষণ পড়বে?</h1>"+pick("goalMin",[[0,"⏭️","এখন দরকার নেই"],[5,"🌱","৫ মিনিট"],[10,"🌿","১০ মিনিট"],[15,"🌳","১৫ মিনিট"],[30,"🏆","৩০ মিনিট"]]);
   box.innerHTML=(no?"<p>🪪 "+sid(no)+"</p>":"")+'<div class="bar" style="height:10px;background:var(--line);border-radius:9px"><div style="height:10px;border-radius:9px;background:#2DB36B;width:'+(step+1)*100/all.length+'%"></div></div>'+h
    +'<button id="nx" class="btn" style="width:100%">'+(step===all.length-1?"💾 সেভ করো":"পরের ধাপ →")+'</button><p style="text-align:center"><a href="'+(step?"javascript:void 0":"#/profile")+'" id="bk">← পেছনে</a></p>';
   box.querySelectorAll("[data-i]").forEach(function(i){i.oninput=function(){W[i.dataset.i]=i.value;};});
   box.querySelectorAll("[data-k]").forEach(function(b){b.onclick=function(){W[b.dataset.k]=b.dataset.v;draw();};});
   box.querySelector("#bk").onclick=function(){if(step){step--;draw();return false;}};
   box.querySelector("#nx").onclick=function(){if((c==="me"&&!W.name.trim())||(c==="level"&&!W.level)||(c==="group"&&!W.group))return sheet({icon:"⚠️",title:"এই ধাপটা পূরণ করো",one:1});
    if(step<all.length-1){step++;return draw();}
    var btn=this;btn.disabled=true;
    upsertUser(f,ref,{name:W.name.trim(),phone:W.phone.trim(),level:W.level,group:GROUPED[W.level]?W.group:"",school:W.school.trim(),target:W.target.trim(),goalMin:Number(W.goalMin)||0,onboarded:true}).then(function(){location.hash="#/";location.reload();}).catch(function(e){btn.disabled=false;fail(e);});};};
  draw();
 }catch(e){box.innerHTML='<p>লোড হয়নি ('+esc(e.code||e.message)+')</p>';}}
var norm=function(x){return nf(x).toLowerCase().replace(/[০-৯]/g,function(d){return"০১২৩৪৫৬৭৮৯".indexOf(d);});};
async function students(app,h){
 var box=app.querySelector("#sjst");if(box&&box.dataset.h===h)return;
 app.innerHTML='<section id="sjst" data-h="'+esc(h)+'" style="max-width:800px;margin:0 auto"><p>⏳ লোড হচ্ছে…</p></section>';box=app.querySelector("#sjst");
 var q=Object.fromEntries(new URLSearchParams(h.split("?")[1]||""));
 try{var L=await load(),f=L.f,db=L.db,u=L.user,me=u&&await f.getDoc(f.doc(db,"users",u.uid));
  if(!me||!me.exists()||me.data().role!=="admin"){box.innerHTML='<p>🔒 শুধু অ্যাডমিন।</p><p><a href="#/">← হোম</a></p>';return;}
  if(q.u)return sDetail(box,L,q.u,h);
  var all=(await f.getDocs(f.collection(db,"users"))).docs.map(function(d){var x=d.data();
   return{id:d.id,x:x,key:norm([d.id,sid(x.sjNo),x.sjNo,x.name,x.email,x.phone,x.school,x.target,x.goalMin,x.blockNote,(LV[x.level]||[0,""])[1],(GR[x.group]||[0,""])[1]].join(" | "))};}).sort(function(a,b){return(a.x.sjNo||1e9)-(b.x.sjNo||1e9);});
  box.innerHTML='<p><a href="#/admin">← অ্যাডমিন</a></p><h1>🔍 শিক্ষার্থী খোঁজো</h1><input id="sq" style="width:100%;box-sizing:border-box;padding:14px;font-size:1rem" placeholder="আইডি, নাম, ইমেইল, মোবাইল, স্কুল…"><div id="sr"></div>';
  var sr=box.querySelector("#sr");
  var draw=function(){var qq=norm(box.querySelector("#sq").value.trim()),list=all.filter(function(a){return a.key.indexOf(qq)>-1;});
   sr.innerHTML="<p>"+list.length+" জন"+(list.length>50?" (প্রথম ৫০ দেখানো হচ্ছে)":"")+"</p>"+list.slice(0,50).map(function(a){var x=a.x;
    return'<div class="card" style="display:flex;gap:10px;align-items:center;justify-content:space-between"><a href="#/students?u='+encodeURIComponent(a.id)+'" style="flex:1;text-decoration:none;color:inherit;min-width:0"><b>'+esc(sid(x.sjNo)||"আইডি নেই")+" · "+esc(x.name)+"</b>"+(x.blocked?' <span style="color:#c00">🚫 বন্ধ</span>':"")+"<p>"+[x.email,x.phone,(LV[x.level]||[0,""])[1],(GR[x.group]||[0,""])[1],x.school].filter(Boolean).map(esc).join(" · ")+'</p></a><button data-b="'+esc(a.id)+'" style="margin:0;padding:8px 12px;white-space:nowrap">'+(x.blocked?"✅ আনব্লক":"🚫 ব্লক")+"</button></div>";}).join("");
   sr.querySelectorAll("[data-b]").forEach(function(b){b.onclick=function(){var a=all.find(function(z){return z.id===b.dataset.b;}),nb=!a.x.blocked;
    sheet({icon:nb?"🚫":"✅",title:(nb?"ব্লক করবেন: ":"আনব্লক করবেন: ")+(a.x.name||""),ok:nb?"ব্লক করো":"আনব্লক করো"}).then(function(y){if(!y)return;
     return f.updateDoc(f.doc(db,"users",a.id),{blocked:nb,blockedAt:Date.now()}).then(function(){a.x.blocked=nb;draw();});}).catch(fail);};});};
  box.querySelector("#sq").oninput=draw;draw();
 }catch(e){box.innerHTML='<p>লোড হয়নি ('+esc(e.code||e.message)+')</p>';}}
async function sDetail(box,L,uid,h){
 var f=L.f,db=L.db,ur=f.doc(db,"users",uid),s=await f.getDoc(ur);
 var F='style="width:100%;box-sizing:border-box;margin:0 0 8px;padding:12px;font-size:1rem"';
 if(!s.exists()){box.innerHTML='<p>ব্যবহারকারী পাওয়া যায়নি।</p><p><a href="#/students">← তালিকা</a></p>';return;}
 var x=s.data(),docs=function(sn){return sn.docs.map(function(d){return Object.assign({id:d.id},d.data());});};
 var ens=docs(await f.getDocs(f.collection(db,"users",uid,"enrollments")));
 var res=docs(await f.getDocs(f.collection(db,"users",uid,"results"))).sort(function(a,b){return((b.at&&b.at.seconds)||0)-((a.at&&a.at.seconds)||0);});
 var done=x.doneLessons||[];
 var courses=await Promise.all(ens.map(async function(e){var cid=e.courseId||e.id,ls=[],att={P:0,A:0,L:0,E:0};
  try{ls=docs(await f.getDocs(f.collection(db,"courses",cid,"lessons"))).filter(function(l){return!l.archived;});}catch(err){}
  try{docs(await f.getDocs(f.query(f.collection(db,"attendance"),f.where("courseId","==",cid)))).forEach(function(r){var m=(r.marks||{})[uid];if(m&&att[m]!==undefined)att[m]++;});}catch(err){}
  var ch={};ls.forEach(function(l){var k=l.chapter||"সাধারণ";ch[k]=ch[k]||{t:0,d:0};ch[k].t++;if(done.indexOf(cid+"/"+l.id)>-1)ch[k].d++;});
  var doneN=ls.filter(function(l){return done.indexOf(cid+"/"+l.id)>-1;}).length;
  return{id:cid,title:e.title||cid,total:ls.length,doneN:doneN,ch:ch,att:att};}));
 var pct=res.map(function(r){return r.total?Math.round(r.score*100/r.total):0;}),avg=pct.length?Math.round(pct.reduce(function(a,b){return a+b;},0)/pct.length):0;
 var fld=function(k,v){return v?"<p><b>"+k+":</b> "+esc(v)+"</p>":"";};
 var chapHtml=function(c){return Object.keys(c.ch).map(function(k){var o=c.ch[k];return"<p>"+esc(k)+": "+o.d+" / "+o.t+" লেসন "+(o.d===o.t&&o.t?"🟢":o.d?"🔵":"⚪")+"</p>";}).join("");};
  var sel=function(id,opts,v){return'<select id="'+id+'" '+F+'>'+opts.map(function(o){return'<option value="'+o[0]+'"'+(String(v)===String(o[0])?" selected":"")+">"+o[1]+"</option>";}).join("")+"</select>";};
 var ed='<h2>✏️ প্রোফাইল এডিট</h2><div class="card"><input id="e_n" maxlength="60" '+F+' placeholder="নাম" value="'+esc(x.name)+'"><input id="e_p" maxlength="15" '+F+' placeholder="মোবাইল" value="'+esc(x.phone)+'">'+sel("e_l",[["","ক্লাস নেই"]].concat(Object.keys(LV).map(function(k){return[k,LV[k][1]];})),x.level)+sel("e_g",[["","বিভাগ নেই"]].concat(Object.keys(GR).map(function(k){return[k,GR[k][1]];})),x.group)+'<input id="e_s" maxlength="80" '+F+' placeholder="স্কুল" value="'+esc(x.school)+'"><input id="e_t" maxlength="60" '+F+' placeholder="লক্ষ্য" value="'+esc(x.target)+'">'+sel("e_m",[[5,"৫ মিনিট"],[10,"১০ মিনিট"],[15,"১৫ মিনিট"],[30,"৩০ মিনিট"]],x.goalMin||10)+'<button id="es" class="btn">💾 সেভ করো</button></div>';
 box.innerHTML='<p><a href="#/students">← তালিকা</a></p><h1>'+esc(x.name||"নাম নেই")+'</h1><p>🪪 <b>'+esc(sid(x.sjNo)||"আইডি নেই")+'</b>'+(x.blocked?' · <span style="color:#c00">🚫 বন্ধ</span>':"")+'</p>'
  +'<div class="card">'+fld("ইমেইল",x.email)+fld("মোবাইল",x.phone)+fld("ক্লাস",(LV[x.level]||[0,""])[1])+fld("বিভাগ",(GR[x.group]||[0,""])[1])+fld("স্কুল/কলেজ",x.school)+fld("লক্ষ্য",x.target)+fld("দৈনিক লক্ষ্য",x.goalMin?x.goalMin+" মিনিট":"")+'</div>'
  +'<h2>📘 কোর্স ও অধ্যায়</h2>'+(courses.length?courses.map(function(c){return'<div class="card"><b>'+esc(c.title)+"</b><p>"+c.doneN+" / "+c.total+" লেসন</p>"+chapHtml(c)+"</div>";}).join(""):"<p>কোনো কোর্সে ইনরোল করেনি।</p>")
  +'<h2>📝 পরীক্ষার ফল</h2>'+(res.length?'<p>গড়: '+avg+'% · মোট '+res.length+'টি</p>'+res.map(function(r,i){return'<div class="card"><b>'+esc(r.title||"পরীক্ষা")+"</b><p>"+esc(r.score)+" / "+esc(r.total)+" ("+pct[i]+"%) · ভুল: "+esc(r.wrong||0)+"</p></div>";}).join(""):"<p>এখনো কোনো পরীক্ষা দেয়নি।</p>")
  +'<h2>🗓️ উপস্থিতি</h2>'+(courses.some(function(c){return c.att.P+c.att.A+c.att.L+c.att.E>0;})?courses.map(function(c){return"<p>"+esc(c.title)+": ✅"+c.att.P+" ❌"+c.att.A+" ⏰"+c.att.L+" 📝"+c.att.E+"</p>";}).join(""):"<p>এখনো উপস্থিতির রেকর্ড নেই।</p>")
  +'<p><a href="#/chat?u='+encodeURIComponent(uid)+'">💬 এই শিক্ষার্থীর সাথে চ্যাট →</a></p>'+ed+'<h2>✉️ বার্তা পাঠাও</h2><div class="card"><textarea id="mt" rows="3" maxlength="1000" '+F+' placeholder="যেমন: তোমার রসায়নের অধ্যায় ৩ আবার দেখা উচিত"></textarea><button id="ms" class="btn">পাঠাও</button></div>'
  +'<h2>⚙️ ব্যবস্থা</h2><div class="card"><textarea id="bn" rows="2" maxlength="200" '+F+' placeholder="ব্লকের কারণ (ঐচ্ছিক, শিক্ষার্থী দেখবে না)">'+esc(x.blockNote||"")+'</textarea><button id="bk" class="btn">'+(x.blocked?"✅ আনব্লক করো":"🚫 ব্লক করো")+'</button></div>'
  +(ens.length?'<p><small>কোর্স থেকে সরালে প্রগ্রেস ও ফলাফল মুছবে না; শুধু কোর্সের তালিকা থেকে বাদ পড়বে।</small></p>'+ens.map(function(e){return'<button data-rm="'+esc(e.courseId||e.id)+'" style="margin:0 0 8px;width:100%">🗑️ '+esc(e.title||e.id)+" থেকে সরাও</button>";}).join(""):"");
 box.querySelector("#ms").onclick=function(){var b=this,t=box.querySelector("#mt").value.trim();if(!t)return;b.disabled=true;
  f.setDoc(f.doc(db,"users",uid,"inbox","m"+Date.now()),{text:t.slice(0,1000),from:"admin",at:Date.now(),read:false}).then(function(){box.querySelector("#mt").value="";b.disabled=false;sheet({icon:"✅",title:"বার্তা পাঠানো হয়েছে",one:1});}).catch(function(e){b.disabled=false;fail(e);});};
 box.querySelector("#es").onclick=function(){var b=this,lv=box.querySelector("#e_l").value,gr=box.querySelector("#e_g").value;b.disabled=true;
  f.updateDoc(ur,{name:box.querySelector("#e_n").value.trim().slice(0,60),phone:box.querySelector("#e_p").value.trim().slice(0,15),level:lv,group:GROUPED[lv]?gr:"",school:box.querySelector("#e_s").value.trim().slice(0,80),target:box.querySelector("#e_t").value.trim().slice(0,60),goalMin:Number(box.querySelector("#e_m").value)}).then(function(){sheet({icon:"✅",title:"প্রোফাইল সেভ হয়েছে",one:1}).then(function(){location.reload();});}).catch(function(e){b.disabled=false;fail(e);});};
 box.querySelector("#bk").onclick=function(){var nb=!x.blocked;sheet({icon:nb?"🚫":"✅",title:nb?"শিক্ষার্থীকে ব্লক করবেন?":"আনব্লক করবেন?",ok:nb?"ব্লক করো":"আনব্লক করো"}).then(function(y){if(!y)return;
   return f.updateDoc(ur,{blocked:nb,blockedAt:Date.now(),blockNote:box.querySelector("#bn").value.trim().slice(0,200)}).then(function(){location.reload();});}).catch(fail);};
 box.querySelectorAll("[data-rm]").forEach(function(b){b.onclick=function(){sheet({icon:"🗑️",title:"কোর্স থেকে সরাবেন?",ok:"সরাও"}).then(function(y){if(y)return f.deleteDoc(f.doc(db,"users",uid,"enrollments",b.dataset.rm)).then(function(){location.reload();});}).catch(fail);};});
}
async function inbox(app,h){
 if(app.querySelector("#sjib"))return;
 app.innerHTML='<section id="sjib" style="max-width:640px;margin:0 auto"><p>⏳ লোড হচ্ছে…</p></section>';var box=app.querySelector("#sjib");
 try{var L=await load(),f=L.f,db=L.db,u=L.user;
  if(!u||!u.emailVerified){box.innerHTML='<p>আগে <a href="#/profile">লগইন</a> করো।</p>';return;}
  var ms=(await f.getDocs(f.collection(db,"users",u.uid,"inbox"))).docs.map(function(d){return Object.assign({id:d.id},d.data());}).sort(function(a,b){return(b.at||0)-(a.at||0);});
  box.innerHTML='<p><a href="#/">← হোম</a></p><h1>📨 বার্তা</h1>'+(ms.length?ms.map(function(m){return'<div class="card"><small>'+new Date(m.at||0).toLocaleString("bn-BD")+'</small>'+(m.read?"":' <b style="color:#c00">নতুন</b>')+'<p style="white-space:pre-wrap">'+esc(m.text)+"</p></div>";}).join(""):"<p>📭 কোনো বার্তা নেই।</p>");
  await guardReqs(box,f,db,u);
  ms.filter(function(m){return!m.read;}).forEach(function(m){f.updateDoc(f.doc(db,"users",u.uid,"inbox",m.id),{read:true}).catch(function(){});});
 }catch(e){box.innerHTML='<p>লোড হয়নি ('+esc(e.code||e.message)+')</p>';}}
var blkP=null;
function checkUser(){if(blkP)return blkP;return blkP=load().then(async function(L){var u=L.user;if(!u||!u.emailVerified)return;
 var s=await L.f.getDoc(L.f.doc(L.db,"users",u.uid));if(s.exists()&&s.data().blocked&&!document.getElementById("sjblk"))
  document.body.insertAdjacentHTML("beforeend",'<div id="sjblk" style="position:fixed;inset:0;z-index:99999;background:#fff;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center"><div><div style="font-size:3rem">🚫</div><h2>তোমার অ্যাকাউন্ট সাময়িকভাবে বন্ধ আছে</h2><p>বিস্তারিত জানতে অ্যাডমিনের সঙ্গে যোগাযোগ করো।</p><p><a href="#/out">লগ আউট</a></p></div></div>');});}
function inboxLink(app){if(!app.querySelector("#sjhm .foot")||app.querySelector("#sjinb"))return;
 load().then(function(L){var u=L.user;if(!u||!u.emailVerified)return;
  return L.f.getDocs(L.f.query(L.f.collection(L.db,"users",u.uid,"inbox"),L.f.where("read","==",false))).then(function(sn){var h2=app.querySelector("#sjhm .foot");if(!h2||app.querySelector("#sjinb"))return;
   h2.insertAdjacentHTML("beforebegin",'<p id="sjinb" style="text-align:center"><a href="#/inbox">📨 বার্তা'+(sn.size?" ("+sn.size+" নতুন)":"")+' →</a></p>');});}).catch(function(){});}
/* ---- সাপোর্ট চ্যাট (#/chat): শিক্ষার্থী ↔ অ্যাডমিন, chats/support_{uid} ---- */
var chatPoll=null;
async function chat(app,h){
 if(chatPoll){clearInterval(chatPoll);chatPoll=null;}
 if(app.querySelector("#sjch"))return;
 app.innerHTML='<section id="sjch" style="max-width:640px;margin:0 auto"><p>⏳ লোড হচ্ছে…</p></section>';var box=app.querySelector("#sjch");
 var q=Object.fromEntries(new URLSearchParams(h.split("?")[1]||""));
 try{var L=await load(),f=L.f,db=L.db,u=L.user;
  if(!u||!u.emailVerified){box.innerHTML='<p>আগে <a href="#/profile">লগইন</a> করো।</p>';return;}
  var me=await f.getDoc(f.doc(db,"users",u.uid)),p=me.exists()?me.data():{},adm=p.role==="admin";
  var ft=await f.getDoc(f.doc(db,"settings","features")),on=ft.exists()&&ft.data().chat===true;
  if(!on&&!adm){box.innerHTML='<p>💬 সাপোর্ট চ্যাট এখন বন্ধ আছে।</p><p><a href="#/">← হোম</a></p>';return;}
  if(adm&&!q.u){
   var cs=(await f.getDocs(f.query(f.collection(db,"chats"),f.where("kind","==","support")))).docs.map(function(d){return Object.assign({id:d.id},d.data());}).sort(function(a,b){return(b.lastAt||0)-(a.lastAt||0);});
   box.innerHTML='<p><a href="#/admin">← অ্যাডমিন</a></p><h1>💬 সাপোর্ট চ্যাট</h1>'+(cs.length?cs.map(function(c){var uid=(c.members||[])[0]||"";return'<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/chat?u='+encodeURIComponent(uid)+'"><b>'+esc((c.names&&c.names[uid])||"শিক্ষার্থী")+"</b><p>"+esc(String(c.last||"").slice(0,60))+"</p></a>";}).join(""):"<p>📭 এখনো কোনো চ্যাট নেই।</p>");
   return;}
  var stu=adm?q.u:u.uid,cid="support_"+stu,cref=f.doc(db,"chats",cid);
  var cs0=await f.getDoc(cref).catch(function(){return{exists:function(){return false;}};});
  var sd=adm?await f.getDoc(f.doc(db,"users",stu)).catch(function(){return null;}):null;
  var sname=adm?((sd&&sd.exists()&&sd.data().name)||"শিক্ষার্থী"):(p.name||u.displayName||"শিক্ষার্থী");
  var M=function(){return f.collection(db,"chats",cid,"msgs");};
  var draw=async function(){var ms=await f.getDocs(f.query(M(),f.orderBy("at"))).then(function(sn){return sn.docs.map(function(d){return d.data();});}).catch(function(){return[];});
   var body=box.querySelector("#cbody");if(!body)return;
   body.innerHTML=ms.map(function(m){var mine=m.uid===u.uid;return'<div style="display:flex;justify-content:'+(mine?"flex-end":"flex-start")+';margin:6px 0"><div style="max-width:78%;padding:10px 14px;border-radius:18px;background:'+(mine?"#F4B400":"var(--card)")+';color:'+(mine?"#17215E":"inherit")+';border:1px solid var(--line);white-space:pre-wrap">'+esc(m.text)+"</div></div>";}).join("")||"<p>📭 এখনো কোনো বার্তা নেই।</p>";
   body.scrollTop=body.scrollHeight;};
  box.innerHTML='<p><a href="'+(adm?"#/chat":"#/")+'">← পেছনে</a></p><h1>💬 '+esc(sname)+'</h1><div id="cbody" style="height:55vh;overflow:auto;padding:8px;border-radius:16px;border:1px solid var(--line)"></div><div style="display:flex;gap:8px;margin-top:10px"><textarea id="ci" rows="2" maxlength="1000" style="flex:1;padding:10px;font-size:1rem"></textarea><button id="cs" style="margin:0;padding:0 18px">পাঠাও</button></div>';
  await draw();
  chatPoll=setInterval(function(){if(!box.isConnected){clearInterval(chatPoll);chatPoll=null;return;}draw();},8000);
  box.querySelector("#cs").onclick=async function(){var t=box.querySelector("#ci").value.trim();if(!t)return;var b=this;b.disabled=true;
   try{if(!cs0.exists())await f.setDoc(cref,{kind:"support",members:[stu],names:{[stu]:sname},last:"",lastAt:0});
    var now=Date.now();await f.setDoc(f.doc(M()),{uid:u.uid,text:t.slice(0,1000),at:now});
    await f.updateDoc(cref,{last:t.slice(0,80),lastAt:now});
    box.querySelector("#ci").value="";await draw();
   }catch(e){fail(e);}finally{b.disabled=false;}};
 }catch(e){if(box.isConnected)box.innerHTML='<p>চ্যাট লোড হয়নি ('+esc(e.code||e.message)+')</p>';}}
/* ---- কন্ট্রোল হাব (#/control): অ্যাডমিনের সব জায়গা এক পাতায় ---- */
function control(app){
 if(app.querySelector("#sjcp"))return;
 app.innerHTML='<section id="sjcp" style="max-width:720px;margin:0 auto"><p>⏳ লোড হচ্ছে…</p></section>';var box=app.querySelector("#sjcp");
 load().then(async function(L){var u=L.user,me=u&&await L.f.getDoc(L.f.doc(L.db,"users",u.uid));
  if(!me||!me.exists()||me.data().role!=="admin"){box.innerHTML='<p>🔒 শুধু অ্যাডমিন।</p>';return;}
  var S=[["👥 শিক্ষার্থী",[["#/students","🔍 খোঁজো, ব্লক, এডিট"],["#/inbox","📨 আমার বার্তা"]]],
   ["💬 যোগাযোগ",[["#/chat","💬 সাপোর্ট চ্যাট"],["#/feed","💬 ফিড চালু/বন্ধ"]]],
   ["📚 কনটেন্ট",[["#/admin","⚙️ প্রশ্ন ও পরীক্ষা"],["#/learn","🖼️ কোর্স ও থাম্বনেইল"],["#/blog?edit=new","📰 নতুন ব্লগ"],["#/admin?design=1","🎨 ডিজাইন ও থিম"]]],
   ["🧩 সেবা ও সেটিংস",[["#/features","🧩 ফিচার চালু/বন্ধ"],["#/admin","🔔 স্প্ল্যাশ ও অন্যান্য"]]]];
  box.innerHTML='<p><a href="#/">← হোম</a></p><h1>🛠️ অ্যাডমিন কন্ট্রোল</h1>'+S.map(function(g){return"<h2>"+g[0]+'</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">'+g[1].map(function(x){return'<a class="card" href="'+x[0]+'" style="margin:0;text-decoration:none;color:inherit;padding:16px;font-weight:700">'+x[1]+"</a>";}).join("")+"</div>";}).join("")
   +'<h2>👁️ স্টুডেন্ট মোড</h2><button id="sjsv" class="btn" style="width:100%">স্টুডেন্ট মোডে দেখো</button><p><small>শুধু অ্যাডমিন মেনু লুকায়। আসল শিক্ষার্থীর ডেটা দেখতে তার নিজের অ্যাকাউন্টে লগইন করতে হবে।</small></p>';
  box.querySelector("#sjsv").onclick=function(){ls("sjStu","1");location.hash="#/";location.reload();};
 }).catch(function(){box.innerHTML='<p>লোড হয়নি</p>';});}
/* ---- অভিভাবক ড্যাশবোর্ড (#/parent): শিক্ষার্থী অনুমোদন দিলে তবেই ---- */
function docsOf(sn){return sn.docs.map(function(d){return Object.assign({id:d.id},d.data());});}
function sidS(n){return n?"SJ-"+String(n).padStart(6,"0"):"";}
async function parent(app){
 if(app.querySelector("#sjpa"))return;
 app.innerHTML='<section id="sjpa" style="max-width:700px;margin:0 auto"><p>⏳ লোড হচ্ছে…</p></section>';var box=app.querySelector("#sjpa");
 try{var L=await load(),f=L.f,db=L.db,u=L.user;
  if(!u||!u.emailVerified){box.innerHTML='<p>আগে <a href="#/profile">লগইন</a> করো।</p>';return;}
  var mine=await f.getDoc(f.doc(db,"users",u.uid)),pn=(mine.exists()&&mine.data().name)||u.displayName||"অভিভাবক";
  var links=docsOf(await f.getDocs(f.query(f.collection(db,"guardian_requests"),f.where("parentUid","==",u.uid))));
  var body="";
  for(var i=0;i<links.length;i++){var x=links[i];
   if(x.status!=="approved"){body+='<div class="card"><b>'+esc(sidS(x.sjNo))+"</b> · "+(x.status==="pending"?"⏳ শিক্ষার্থীর অনুমোদনের অপেক্ষায়":"❌ শিক্ষার্থী অনুমোদন দেয়নি")+' <button data-del="'+esc(x.id)+'" style="margin:0;padding:6px 10px">মুছো</button></div>';continue;}
   var sd=await f.getDoc(f.doc(db,"users",x.studentUid)).catch(function(){return null;});
   if(!sd||!sd.exists()){body+='<div class="card">তথ্য পাওয়া যায়নি</div>';continue;}
   var st=sd.data(),done=st.doneLessons||[];
   var en=await f.getDocs(f.collection(db,"users",x.studentUid,"enrollments")).then(docsOf).catch(function(){return[];});
   var rs=await f.getDocs(f.collection(db,"users",x.studentUid,"results")).then(docsOf).catch(function(){return[];});
   var cl="";
   for(var j=0;j<en.length;j++){var cid=en[j].courseId||en[j].id;var ls2=await f.getDocs(f.collection(db,"courses",cid,"lessons")).then(docsOf).catch(function(){return[];});
    var dn=ls2.filter(function(l){return done.indexOf(cid+"/"+l.id)>-1;}).length;
    cl+="<p>📘 "+esc(en[j].title||cid)+": "+dn+" / "+ls2.length+" লেসন</p>";}
   body+='<div class="card"><h2 style="margin:0 0 6px">'+esc(st.name||"শিক্ষার্থী")+'</h2><p>🪪 '+esc(sidS(st.sjNo))+" · "+esc((LV[st.level]||[0,""])[1])+"</p>"+(cl||"<p>কোনো কোর্সে ভর্তি নেই।</p>")
    +"<h3>📝 পরীক্ষার ফল</h3>"+(rs.length?rs.slice(0,10).map(function(r){return"<p>"+esc(r.title||"পরীক্ষা")+": "+esc(r.score)+" / "+esc(r.total)+"</p>";}).join(""):"<p>এখনো কোনো পরীক্ষা দেয়নি।</p>")
    +'<button data-del="'+esc(x.id)+'" style="margin:8px 0 0;padding:6px 10px">সংযোগ ছিন্ন করো</button></div>';}
  var F='style="width:100%;box-sizing:border-box;margin:0 0 8px;padding:12px;font-size:1rem"';
  box.innerHTML='<p><a href="#/">← হোম</a></p><h1>👪 অভিভাবক ড্যাশবোর্ড</h1><p>শিক্ষার্থী নিজে অনুমোদন দিলেই তার তথ্য দেখতে পারবেন। ব্যক্তিগত মেসেজ ও ফিড দেখা যাবে না।</p>'
   +(body||"<p>📭 এখনো কোনো শিক্ষার্থী যুক্ত হয়নি।</p>")
   +'<h2>➕ শিক্ষার্থী যুক্ত করো</h2><div class="card"><input id="pid" maxlength="10" '+F+' placeholder="শিক্ষার্থীর আইডি, যেমন SJ-000007"><button id="pa" class="btn">অনুরোধ পাঠাও</button></div>';
  box.querySelectorAll("[data-del]").forEach(function(b){b.onclick=function(){sheet({icon:"🗑️",title:"সংযোগ ছিন্ন করবেন?",ok:"ছিন্ন করো"}).then(function(y){if(y)return f.deleteDoc(f.doc(db,"guardian_requests",b.dataset.del)).then(function(){location.reload();});}).catch(fail);};});
  box.querySelector("#pa").onclick=async function(){var id=box.querySelector("#pid").value.trim().toUpperCase();
   if(!/^SJ-\d{6}$/.test(id))return sheet({icon:"⚠️",title:"আইডি ঠিক নেই (যেমন SJ-000007)",one:1});
   try{var ix=await f.getDoc(f.doc(db,"sjIndex",id));if(!ix.exists())return sheet({icon:"🔍",title:"এই আইডি পাওয়া যায়নি",one:1});
    var sid2=ix.data().uid;if(sid2===u.uid)return sheet({icon:"⚠️",title:"এটা তোমার নিজের আইডি",one:1});
    await f.setDoc(f.doc(db,"guardian_requests",sid2+"_"+u.uid),{studentUid:sid2,parentUid:u.uid,parentName:pn,sjNo:Number(id.slice(3)),status:"pending",at:Date.now()});
    sheet({icon:"✅",title:"অনুরোধ পাঠানো হয়েছে। শিক্ষার্থী অনুমোদন দিলে দেখতে পাবে।",one:1}).then(function(){location.reload();});
   }catch(e){fail(e);}};
 }catch(e){if(box.isConnected)box.innerHTML='<p>লোড হয়নি ('+esc(e.code||e.message)+')</p>';}}
async function guardReqs(box,f,db,u){
 var rs=(await f.getDocs(f.query(f.collection(db,"guardian_requests"),f.where("studentUid","==",u.uid),f.where("status","==","pending")))).docs;
 if(!rs.length)return;
 box.insertAdjacentHTML("afterbegin",'<h2>👪 অভিভাবকের অনুরোধ</h2>'+rs.map(function(d){var x=d.data();return'<div class="card"><b>'+esc(x.parentName||"অভিভাবক")+"</b><p>তোমার লেসন ও পরীক্ষার ফল দেখতে চায়। ব্যক্তিগত মেসেজ দেখবে না।</p><button data-ok=\"'+esc(d.id)+'\">✅ অনুমোদন দাও</button> <button data-no=\"'+esc(d.id)+'\">✖ না</button></div>";}).join(""));
 box.querySelectorAll("[data-ok],[data-no]").forEach(function(b){b.onclick=function(){var yes=!!b.dataset.ok,id=b.dataset.ok||b.dataset.no;
  f.updateDoc(f.doc(db,"guardian_requests",id),{status:yes?"approved":"rejected"}).then(function(){location.reload();}).catch(fail);};});}
/* ---- ফিচার কন্ট্রোল (#/features): অ্যাডমিন ---- */
async function features(app){
 if(app.querySelector("#sjfe"))return;
 app.innerHTML='<section id="sjfe" style="max-width:700px;margin:0 auto"><p>⏳ লোড হচ্ছে…</p></section>';var box=app.querySelector("#sjfe");
 try{var L=await load(),f=L.f,db=L.db,u=L.user,me=u&&await f.getDoc(f.doc(db,"users",u.uid));
  if(!me||!me.exists()||me.data().role!=="admin"){box.innerHTML='<p>🔒 শুধু অ্যাডমিন।</p>';return;}
  var ft=(await f.getDoc(f.doc(db,"settings","features"))).data()||{},fd=(await f.getDoc(f.doc(db,"settings","feed"))).data()||{};
  var ST={built:"✅ তৈরি আছে",next:"🛠️ পরের ধাপে",later:"⏳ পরে বানানো হবে"};
  var RQ={phone:"SMS প্রদানকারী ও Firebase Blaze প্ল্যান লাগবে",payment:"পেমেন্ট গেটওয়ে অ্যাকাউন্ট ও Blaze প্ল্যান লাগবে",ai:"AI API কী ও মাসিক বাজেট লাগবে",live:"লাইভ ক্লাস প্রদানকারীর খরচ লাগবে",serverGrade:"Firebase Blaze (Cloud Functions) লাগবে",facebook:"Meta ডেভেলপার অ্যাপ সেটআপ লাগবে, তারপর Rules বদলাতে হবে"};
  var FEAT=[["chat","💬 সাপোর্ট চ্যাট (শিক্ষার্থী ↔ অ্যাডমিন)","free","built"],["feed","💬 শিক্ষার্থী ফিড","free","built"],["teacher","👩‍🏫 শিক্ষক ড্যাশবোর্ড","free","built"],["attendance","🗓️ উপস্থিতি","free","built"],["cert","🎓 কোর্স সার্টিফিকেট","free","built"],["review","⭐ কোর্স রিভিউ","free","built"],["portfolio","🧑‍🎓 পোর্টফোলিও","free","built"],["blog","📰 ব্লগ","free","built"],["parent","👪 অভিভাবক ড্যাশবোর্ড","free","built"],["facebook","📘 Facebook লগইন","free","later"],["phone","📱 ফোন OTP লগইন","paid","later"],["payment","💳 পেমেন্ট গেটওয়ে","paid","later"],["ai","🤖 AI টিউটর","paid","later"],["live","🎥 লাইভ ক্লাস","paid","later"],["serverGrade","🧮 সার্ভার-সাইড পরীক্ষা যাচাই","paid","later"]];
  var on={chat:ft.chat===true,feed:fd.on===true};
  box.innerHTML='<p><a href="#/admin">← অ্যাডমিন</a></p><h1>🧩 ফিচার কন্ট্রোল</h1><p>পেড ফিচার বন্ধ থাকবে, যতক্ষণ না খরচের ব্যবস্থা হয়। কোনো API কী এই সাইটের কোডে রাখা হবে না।</p>'
   +FEAT.map(function(x){var k=x[0],tog=k==="chat"||k==="feed";
    return'<div class="card" style="display:flex;justify-content:space-between;gap:10px;align-items:center"><div><b>'+x[1]+"</b> "+(x[2]==="paid"?'<span style="color:#c00">💰 পেড</span>':"")+"<p>"+ST[x[3]]+(RQ[k]?" · "+RQ[k]:"")+"</p></div>"+(tog?'<label><input type="checkbox" data-t="'+k+'"'+(on[k]?" checked":"")+"> চালু</label>":"")+"</div>";}).join("");
  box.querySelectorAll("[data-t]").forEach(function(c){c.onchange=function(){var k=c.dataset.t,v=c.checked;
   var pr=k==="feed"?f.setDoc(f.doc(db,"settings","feed"),{on:v},{merge:true}):f.setDoc(f.doc(db,"settings","features"),{chat:v},{merge:true});
   pr.catch(function(e){c.checked=!v;fail(e);});};});
 }catch(e){box.innerHTML='<p>লোড হয়নি ('+esc(e.code||e.message)+')</p>';}}
/* ---- শিক্ষার্থী ফিড (#/feed): অ্যাডমিন চালু করলে, পোস্ট অনুমোদনের পর দেখা যায় ---- */
async function feed(app){
 if(app.querySelector("#sjfd"))return;
 app.innerHTML='<section id="sjfd" style="max-width:640px;margin:0 auto"><p>⏳ লোড হচ্ছে…</p></section>';var box=app.querySelector("#sjfd");
 var docs=function(s){return s.docs.map(function(d){return Object.assign({id:d.id},d.data());});};
 try{var L=await load(),f=L.f,db=L.db,u=L.user;
  if(!u||!u.emailVerified){box.innerHTML='<p>আগে <a href="#/profile">লগইন</a> করো।</p>';return;}
  var me=await f.getDoc(f.doc(db,"users",u.uid)),p=me.exists()?me.data():{},admin=p.role==="admin";
  var cfg=await f.getDoc(f.doc(db,"settings","feed")),on=cfg.exists()&&cfg.data().on===true;
  if(!on&&!admin){box.innerHTML='<p>📭 ফিড এখন বন্ধ আছে।</p><p><a href="#/">← হোম</a></p>';return;}
  var col=f.collection(db,"posts"),posts=[],reports={};
  if(admin){posts=docs(await f.getDocs(col));docs(await f.getDocs(f.collection(db,"postReports"))).forEach(function(r){reports[r.postId]=(reports[r.postId]||0)+1;});}
  else{var a=docs(await f.getDocs(f.query(col,f.where("status","==","ok")))),m=docs(await f.getDocs(f.query(col,f.where("uid","==",u.uid))));posts=a.concat(m.filter(function(x){return x.status!=="ok";}));}
  posts.sort(function(x,y){return(x.status==="ok")-(y.status==="ok")&&admin?(x.status==="ok"?1:-1):(y.at||0)-(x.at||0);});
  var nm=String(p.name||u.displayName||"শিক্ষার্থী").trim().split(/\s+/)[0].slice(0,40);
  var again=function(){box.remove();feed(app);};
  var F='style="width:100%;box-sizing:border-box;margin:0 0 8px;padding:12px;font-size:1rem"';
  box.innerHTML='<p><a href="#/">← হোম</a></p><h1>💬 শিক্ষার্থী ফিড</h1>'+(admin?'<p><label><input type="checkbox" id="fon"'+(on?" checked":"")+'> সবার জন্য ফিড চালু</label></p>':"")
   +'<div class="card"><textarea id="ft" rows="3" maxlength="1000" '+F+' placeholder="পড়া নিয়ে প্রশ্ন বা আপডেট লেখো। ফোন নম্বর বা ঠিকানা দিও না।"></textarea><button id="fp" class="btn">পোস্ট করো</button></div>'
   +(posts.length?posts.slice(0,50).map(function(x){var liked=(x.likes||[]).indexOf(u.uid)>-1;
     return'<div class="card" data-id="'+esc(x.id)+'"><b>'+esc(x.name)+"</b>"+(x.status!=="ok"?" · ⏳ অনুমোদনের অপেক্ষায়":"")+(reports[x.id]?" · ⚑ "+reports[x.id]+"টি রিপোর্ট":"")+'<p style="white-space:pre-wrap">'+esc(x.text)+"</p>"
     +(x.status==="ok"?'<button data-a="like">'+(liked?"❤️":"🤍")+" "+(x.likes||[]).length+'</button> <button data-a="com">💬 মন্তব্য</button> <button data-a="rep">⚑ রিপোর্ট</button>':admin?'<button data-a="ok">✅ অনুমোদন</button>':"")
     +(admin||x.uid===u.uid?' <button data-a="del">🗑️</button>':"")+"<div></div></div>";}).join(""):"<p>📭 এখনো কোনো পোস্ট নেই।</p>");
  var sw=box.querySelector("#fon");if(sw)sw.onchange=function(){f.setDoc(f.doc(db,"settings","feed"),{on:sw.checked},{merge:true}).catch(function(e){sw.checked=!sw.checked;fail(e);});};
  box.querySelector("#fp").onclick=function(){var b=this,t=box.querySelector("#ft").value.trim();if(!t)return;b.disabled=true;
   f.setDoc(f.doc(col),{uid:u.uid,name:nm,text:t.slice(0,1000),status:admin?"ok":"pending",at:Date.now(),likes:[]}).then(function(){return admin?0:sheet({icon:"✅",title:"পোস্ট জমা হয়েছে। অনুমোদনের পর সবাই দেখবে।",one:1});}).then(again).catch(function(e){b.disabled=false;fail(e);});};
  var comments=async function(id,out){
   var cc=f.collection(db,"posts",id,"comments"),list=docs(await f.getDocs(cc)).sort(function(a,b){return(a.at||0)-(b.at||0);});
   out.innerHTML=list.map(function(c){return'<p><b>'+esc(c.name)+":</b> "+esc(c.text)+(admin||c.uid===u.uid?' <button data-c="'+esc(c.id)+'">✖</button>':"")+"</p>";}).join("")+'<input maxlength="300" '+F+' placeholder="মন্তব্য লেখো"><button>পাঠাও</button>';
   out.querySelectorAll("[data-c]").forEach(function(b){b.onclick=function(){f.deleteDoc(f.doc(db,"posts",id,"comments",b.dataset.c)).then(function(){return comments(id,out);}).catch(fail);};});
   out.lastElementChild.onclick=function(){var b=this,t=out.querySelector("input").value.trim();if(!t)return;b.disabled=true;
    f.setDoc(f.doc(cc),{uid:u.uid,name:nm,text:t.slice(0,300),at:Date.now()}).then(function(){return comments(id,out);}).catch(function(e){b.disabled=false;fail(e);});};};
  box.querySelectorAll("[data-a]").forEach(function(b){b.onclick=function(){var card=b.parentNode,id=card.dataset.id,a=b.dataset.a,x=posts.find(function(z){return z.id===id;}),ref=f.doc(db,"posts",id);
   if(a==="like"){var has=(x.likes||[]).indexOf(u.uid)>-1;b.disabled=true;f.updateDoc(ref,{likes:has?f.arrayRemove(u.uid):f.arrayUnion(u.uid)}).then(function(){x.likes=has?x.likes.filter(function(i){return i!==u.uid;}):(x.likes||[]).concat(u.uid);b.textContent=(has?"🤍 ":"❤️ ")+x.likes.length;b.disabled=false;}).catch(function(e){b.disabled=false;fail(e);});}
   if(a==="com")comments(id,card.lastElementChild).catch(fail);
   if(a==="ok")f.updateDoc(ref,{status:"ok"}).then(again).catch(fail);
   if(a==="rep")f.setDoc(f.doc(db,"postReports",id+"_"+u.uid),{postId:id,uid:u.uid,at:Date.now()}).then(function(){sheet({icon:"✅",title:"রিপোর্ট পাঠানো হয়েছে",one:1});}).catch(fail);
   if(a==="del")sheet({icon:"🗑️",title:"পোস্টটি মুছবে?",ok:"মুছে ফেলো"}).then(function(y){if(y)f.deleteDoc(ref).then(again).catch(fail);});};});
 }catch(e){box.innerHTML='<p>ফিড লোড হয়নি ('+esc(e.code||e.message)+')</p><p><a href="#/">হোম</a></p>';}}
function studentBar(){var on=ls("sjStu")==="1";document.body.classList.toggle("sjstu",on);var b=document.getElementById("sjsb");
 if(on&&!b){document.body.insertAdjacentHTML("afterbegin",'<div id="sjsb" style="position:fixed;top:0;left:0;right:0;z-index:99998;background:#F4B400;color:#17215E;text-align:center;padding:8px;font-weight:700;cursor:pointer">👁️ স্টুডেন্ট মোড চালু — অ্যাডমিন ফিরতে এখানে চাপুন</div>');
  document.getElementById("sjsb").onclick=function(){ls("sjStu","0");location.hash="#/";location.reload();};}
 if(!on&&b)b.remove();}
function adminHub(app){if(ls("sjStu")==="1"||app.querySelector("#sjhub")||!(location.hash===""||/^#\/?$/.test(location.hash)))return;
 load().then(function(L){var u=L.user;if(!u||!u.emailVerified)return;return L.f.getDoc(L.f.doc(L.db,"users",u.uid)).then(function(s){
  if(!s.exists()||s.data().role!=="admin"||app.querySelector("#sjhub"))return;
  app.insertAdjacentHTML("afterbegin",'<div id="sjhub" class="card" style="margin-bottom:16px"><h2 style="margin:0 0 10px">🛠️ অ্যাডমিন কন্ট্রোল</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">'
  +[["#/control","🛠️ অ্যাডমিন কন্ট্রোল খুলো"]].map(function(x){return'<a href="'+x[0]+'" class="card" style="margin:0;text-decoration:none;color:inherit;padding:10px;font-size:.95rem">'+x[1]+"</a>";}).join("")
  +'</div><button id="sjsv" class="btn" style="width:100%;margin:12px 0 0">👁️ স্টুডেন্ট মোডে দেখো</button><p><small>স্টুডেন্ট মোডে শুধু অ্যাডমিন মেনু লুকায়। আসল শিক্ষার্থীর ডেটা দেখতে তার নিজের অ্যাকাউন্টে লগইন করতে হবে।</small></p></div>');
  app.querySelector("#sjsv").onclick=function(){ls("sjStu","1");location.reload();};});}).catch(function(){});}
var sst=document.createElement("style");sst.textContent="body.sjstu{padding-top:40px}body.sjstu a[href^='#/admin'],body.sjstu a[href^='#/students'],body.sjstu a[href^='#/teacher'],body.sjstu #sjhub{display:none!important}";document.head.appendChild(sst);
function sheet(o){return new Promise(function(done){
 var d=document.createElement("div");d.id="sjmd";d.style.cssText="position:fixed;inset:0;z-index:9999;background:#0009;display:flex;align-items:flex-end;justify-content:center";
 var b="flex:1;margin:0;padding:14px;border-radius:16px;font-size:1rem;font-weight:700;border:0;";
 d.innerHTML='<div role="dialog" aria-modal="true" style="background:var(--card,#fff);color:inherit;width:100%;max-width:480px;box-sizing:border-box;border-radius:28px 28px 0 0;padding:22px 18px calc(22px + env(safe-area-inset-bottom));text-align:center">'
  +'<div style="font-size:2.6rem">'+o.icon+'</div><h2 style="margin:6px 0 14px">'+esc(o.title)+"</h2>"
  +(o.input?'<input maxlength="80" placeholder="'+esc(o.input)+'" style="width:100%;box-sizing:border-box;padding:14px;border-radius:14px;border:2px solid var(--line,#ccc);margin:0 0 14px;font-size:1rem">':"")
  +'<div style="display:flex;gap:10px">'+(o.one?"":'<button data-n style="'+b+'background:var(--line,#ddd);color:inherit">বাতিল</button>')+'<button data-y style="'+b+'background:#F4B400;color:#17215E">'+esc(o.ok||"ঠিক আছে")+"</button></div></div>";
 document.body.appendChild(d);var inp=d.querySelector("input");if(inp)inp.focus();
 var close=function(v){d.remove();done(v);};
 d.onclick=function(e){if(e.target===d||e.target.hasAttribute("data-n"))close(null);else if(e.target.hasAttribute("data-y"))close(inp?inp.value:true);};});}
var fail=function(e){sheet({icon:"⚠️",title:"সেভ হয়নি: "+(e&&(e.code||e.message)||"ছবি পড়া যায়নি"),one:1});};
function edit(k,a){
 if(a==="del")return sheet({icon:"🗑️",title:"ছবি ও লেখা মুছবে?",ok:"মুছে ফেলো"}).then(function(y){if(y)return save(k,{img:"",cap:""}).catch(fail);});
 if(a==="cap")return sheet({icon:"✏️",title:"কার্ডের নিচের লেখা",input:"যেমন: শিক্ষকের নাম",ok:"সেভ করো"}).then(function(t){if(t!==null)return save(k,{cap:t.trim().slice(0,80)}).catch(fail);});
 var i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=function(){if(i.files[0])shrink(i.files[0]).then(function(d){return save(k,{img:d});}).catch(fail);};i.click();}
/* ---- র‍্যাঙ্ক ব্যাজ, স্প্ল্যাশ চালু/বন্ধ, CQ একসঙ্গে যোগ ---- */
var st=document.createElement("style");
st.textContent=".lr .rk{display:inline-flex;align-items:center;justify-content:center;min-width:36px;height:36px;border-radius:50%;background:linear-gradient(145deg,#FFE9A8,#F4B400);color:#17215E;font-weight:800;font-size:1.1rem;box-shadow:0 3px 0 #0003}.lr .tier{font-size:1.2rem;margin-left:6px}";
document.head.appendChild(st);
var off=document.createElement("style");off.textContent=".sjsp{display:none!important}";
var ls=function(k,v){try{return v===undefined?localStorage[k]:(localStorage[k]=v);}catch(e){}};
if(ls("sjNoSplash")==="1")document.head.appendChild(off);
var sp=memo.bind(null,"ui",function(){return load().then(function(L){return L.f.getDoc(L.f.doc(L.db,"settings","ui"));}).then(function(d){var x=d.exists()&&d.data()||{};ls("sjNoSplash",x.splash===false?"1":"0");return x;});});
sp().catch(function(){});
function parseCQ(text){return String(text).normalize("NFC").split(/^\s*-{3,}\s*$/m).map(function(bl){
 var stem=[],parts=[],cur=null,ans=false;
 bl.split("\n").forEach(function(l){l=l.trim();if(!l)return;var m=l.match(/^\(?([কখগঘ])\s*[).।:]\s*(.*)$/),a=l.match(/^উত্তর\s*[:ঃ]\s*(.*)$/);
  if(m){cur={q:m[2],m:"কখগঘ".indexOf(m[1])+1,a:""};parts.push(cur);ans=false;}
  else if(a&&cur){cur.a=a[1];ans=true;}
  else if(cur){var k=ans?"a":"q";cur[k]=(cur[k]+"\n"+l).trim();}
  else stem.push(l.replace(/^উদ্দীপক\s*[:ঃ]\s*/,""));});
 return{stem:stem.join("\n").trim(),parts:parts};}).filter(function(x){return x.stem||x.parts.length;});}
window.sjParseCQ=parseCQ;
var busy="";
async function addCQ(id,app){
 var L=await load(),f=L.f,db=L.db,e=await f.getDoc(f.doc(db,"exams",id));
 if(!e.exists()||e.data().kind!=="cq"||app.querySelector("#sjcq")||location.hash.indexOf("qs="+id)<0)return;
 app.insertAdjacentHTML("beforeend",'<div class="card" id="sjcq"><h2>📋 একসঙ্গে CQ যোগ</h2><p>প্রথমে উদ্দীপক, তারপর ক. খ. গ. ঘ. আলাদা লাইনে। চাইলে প্রশ্নের নিচে "উত্তর:" দাও। দুটি সৃজনশীলের মাঝে --- লেখো।</p><textarea rows="10" style="width:100%;box-sizing:border-box"></textarea><button>যোগ করো</button></div>');
 var box=app.querySelector("#sjcq"),btn=box.querySelector("button");
 btn.onclick=async function(){var list=parseCQ(box.querySelector("textarea").value);
  if(!list.length||list.some(function(x){return!x.stem||!x.parts.length||x.parts.some(function(p){return!p.q;});}))return sheet({icon:"⚠️",title:"ফরম্যাট মেলেনি। উদ্দীপক ও ক. খ. অংশ দেখে নাও।",one:1});
  btn.disabled=true;var n=0;
  try{var col=f.collection(db,"exams",id,"qs"),have=(await f.getDocs(col)).size;
   for(;n<list.length;n++)await f.setDoc(f.doc(col),{no:have+n+1,stem:list[n].stem,simg:"",parts:list[n].parts});
   await f.updateDoc(f.doc(db,"exams",id),{count:have+n});
   await sheet({icon:"✅",title:n+"টি সৃজনশীল যোগ হয়েছে",one:1});location.reload();
  }catch(err){btn.disabled=false;sheet({icon:"⚠️",title:n+"টি যোগ হয়েছে, বাকিটা হয়নি ("+(err.code||err.message)+")",one:1});}};}
function extras(app){
 app.querySelectorAll(".lr b").forEach(function(b){if(b.dataset.t)return;b.dataset.t=1;var n=parseFloat(b.textContent);b.insertAdjacentHTML("afterend",'<span class="tier">'+(n>=90?"👑":n>=75?"💎":n>=50?"⭐":"🌱")+"</span>");});
 var h=location.hash,q=h.match(/^#\/admin\?qs=([^&]+)/);
 if(q&&app.firstElementChild&&busy!==h){busy=h;addCQ(q[1],app).catch(function(){}).then(function(){busy="";});}
 if(h==="#/admin"&&app.querySelector("#sjgo")&&!app.querySelector("#sjsw")){
  app.querySelector("#sjgo").insertAdjacentHTML("afterend",'<p><label id="sjsw"><input type="checkbox"> অ্যাপ খোলার অ্যানিমেশন (স্প্ল্যাশ) চালু</label></p>');
  var c=app.querySelector("#sjsw input");c.checked=ls("sjNoSplash")!=="1";
  c.onchange=function(){load().then(function(L){return L.f.setDoc(L.f.doc(L.db,"settings","ui"),{splash:c.checked},{merge:true});}).then(function(){ls("sjNoSplash",c.checked?"0":"1");if(c.checked)off.remove();else document.head.appendChild(off);delete cache.ui;}).catch(function(e){c.checked=!c.checked;fail(e);});};}}
var root=document.getElementById("app")||document.body;
new MutationObserver(render).observe(root,{childList:true,subtree:true});
window.addEventListener("hashchange",function(){setTimeout(render,60);});render();
})();
/* ---- অ্যাপ-স্টাইল খোলস: নিচের বার, থাম্বনেইল হোম, জায়গাতেই এডিট, লাইভ ক্লাস ---- */
(function(){"use strict";
var FB="https://www.gstatic.com/firebasejs/10.12.2/",me=null,edit=false,busy="",data={};
function load(){return window.sjhLoad?window.sjhLoad():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-firestore.js")]).then(function(r){var au=r[1].getAuth(r[0].getApp());return au.authStateReady().then(function(){return{db:r[2].getFirestore(r[0].getApp()),user:au.currentUser,f:r[2]};});});}
function who(){return me||(me=load().then(async function(L){var u=L.user;if(!u||!u.emailVerified){me=null;return null;}
 var s=await L.f.getDoc(L.f.doc(L.db,"users",u.uid)),p=s.exists()?s.data():{},ad=p.role==="admin";
 if(ad&&!p.onboarded)L.f.updateDoc(L.f.doc(L.db,"users",u.uid),{onboarded:true}).catch(function(){});
 return{L:L,u:u,p:p,admin:ad};}).catch(function(){me=null;return null;}));}
try{sessionStorage.sjoSkip="1";}catch(e){}
var CL=[["class5","ক্লাস ৫"],["class6","ক্লাস ৬"],["class7","ক্লাস ৭"],["class8","ক্লাস ৮"],["class9_10","ক্লাস ৯–১০ / SSC"],["hsc","HSC"],["admission","অ্যাডমিশন"],["ielts","IELTS"],["skill","স্কিল"]];
var ASK={class9_10:["group","তোমার বিভাগ কোনটি?",[["sci","বিজ্ঞান"],["com","ব্যবসায় শিক্ষা"],["art","মানবিক"]]],admission:["target","কোন ভর্তি পরীক্ষা?",[["বিশ্ববিদ্যালয়","বিশ্ববিদ্যালয়"],["মেডিকেল","মেডিকেল"],["ইঞ্জিনিয়ারিং","ইঞ্জিনিয়ারিং"]]],ielts:["target","লক্ষ্য ব্যান্ড স্কোর?",[["৬.০","৬.০"],["৬.৫","৬.৫"],["৭.০+","৭.০+"]]],skill:["target","কী শিখতে চাও?",[["ফ্রিল্যান্সিং","ফ্রিল্যান্সিং"],["প্রোগ্রামিং","প্রোগ্রামিং"],["গ্রাফিক ডিজাইন","গ্রাফিক ডিজাইন"]]]};ASK.hsc=ASK.class9_10;
var clName=function(k){var c=CL.find(function(a){return a[0]===k;});return c?c[1]:"";};
var I=function(d){return'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';};
var IC={bank:"M4 4h16v5H4zM4 11h16v5H4zM4 18h10v2H4z",live:"M12 3a4 4 0 014 4v4a4 4 0 01-8 0V7a4 4 0 014-4zM5 11a7 7 0 0014 0M12 18v3",home:"M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10",book:"M4 5a3 3 0 013-2h13v16H7a3 3 0 00-3 2zM4 5v16",test:"M9 3h6v4H9zM15 5h4v16H5V5h4M9 14l2 2 4-5",chat:"M4 5h16v11H9l-5 4z",me:"M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6"};
function setup(w,box){var W={level:w.p.level||""},step=0;
 var draw=function(){var a=ASK[W.level],q=step?a:["level","তুমি কোন ক্লাসে পড়ো?",CL];
  box.innerHTML='<div class="su">'+(step?'<button class="sb">← পেছনে</button>':"")+"<h1>"+q[1]+'</h1><div class="xt">'+q[2].map(function(o){return'<button data-v="'+esc(o[0])+'">'+esc(o[1])+"</button>";}).join("")+"</div></div>";
  var bk=box.querySelector(".sb");if(bk)bk.onclick=function(){step=0;draw();};
  box.querySelectorAll("[data-v]").forEach(function(b){b.onclick=function(){W[q[0]]=b.dataset.v;if(!step&&ASK[W.level]){step=1;return draw();}save();};});};
 var save=function(){var L=w.L,f=L.f,n={level:W.level,group:W.group||"",target:W.target||"",onboarded:true};box.innerHTML='<div class="su"><h1>⏳ সাজানো হচ্ছে…</h1></div>';
  f.updateDoc(f.doc(L.db,"users",w.u.uid),n).then(function(){Object.assign(w.p,n);off();if(location.hash==="#/")route();else location.hash="#/";}).catch(function(e){alert("সেভ হয়নি: "+(e.code||e.message));draw();});};
 draw();}
function authLook(h){var on=/^#\/(login|reg)/.test(h),a=document.getElementById("app");document.body.classList.toggle("sjauth",on);if(!on||!a)return;
 if(a.querySelector("#go")&&!a.querySelector(".sjah"))a.insertAdjacentHTML("afterbegin",'<div class="sjah"><img src="sj-icon.png" alt="" width="84" height="84"><h1>'+(/reg/.test(h)?"অ্যাকাউন্ট খোলো":"লগ ইন করো")+"</h1><p>তোমার শেখার যাত্রা শুরু হোক</p></div>");}
var esc=function(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return"&#"+c.charCodeAt(0)+";";});};
var img=function(x){return /^(https:\/\/[^\s"')]+|data:image\/jpeg;base64,[A-Za-z0-9+\/=]+)$/.test(x||"")?x:"";};
var COL=["#1F6F8B","#7A3E9D","#9A3B3B","#17665A","#8A5A00","#3B4CA0"];
var DEF=[["পড়াশোনা","ক্লাস, বিষয়, অধ্যায়","#/learn"],["পরীক্ষা","MCQ ও মডেল টেস্ট","#/exams"],["লাইভ ক্লাস","সময় ও যোগ দেওয়ার বোতাম","#/live"],["আমার ফলাফল","স্কোর ও বিশ্লেষণ","#/results"],["ব্লগ","পড়ার পরামর্শ","#/blog"],["শিক্ষার্থী ফিড","প্রশ্ন ও আলোচনা","#/feed"]].map(function(a){return{t:a[0],s:a[1],l:a[2]};});
var DEST=[["#/learn","পড়াশোনা"],["#/exams","পরীক্ষা"],["#/live","লাইভ ক্লাস"],["#/results","ফলাফল"],["#/blog","ব্লগ"],["#/feed","ফিড"],["#/chat","চ্যাট"],["#/notices","নোটিশ"]];
var st=document.createElement("style");st.textContent="body.sjx{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px))}body.sjx #nav,body.sjx footer{display:none!important}body.sjx #app,#sjx{max-width:560px;margin-left:auto;margin-right:auto}body.sjxo #app{display:none!important}#sjx{padding:12px 16px;box-sizing:border-box}"
+"#sjbar{position:fixed;left:0;right:0;bottom:0;z-index:900;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(74px,1fr);overflow-x:auto;scrollbar-width:none;background:var(--card,#fff);border-top:1px solid var(--line,#ddd);padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px))}#sjbar a{text-align:center;text-decoration:none;color:inherit;font-size:.8rem;font-weight:700;padding:6px 0;border-radius:16px}#sjbar a span{display:block;font-size:1.5rem}#sjbar a.on{background:#F4B400;color:#17215E}"
+".xc{position:relative;background:var(--card,#fff);border:1px solid var(--line,#ddd);border-radius:20px;overflow:hidden;margin:0 0 18px}.xg{display:block;width:100%;aspect-ratio:16/9;margin:0;padding:0;border:0;border-radius:0;color:#fff;font-size:1.7rem;font-weight:800;cursor:pointer;background-size:cover;background-position:center}.xi{padding:12px 16px}.xi small{display:block;opacity:.75}"
+"#sjx .xb{display:block;width:100%;min-height:52px;margin:0 0 14px;border-radius:16px;border:2px solid #F4B400;background:#F4B400;color:#17215E;font-weight:800;font-size:1rem}#sjx .xo{background:transparent;color:inherit;border-style:dashed}.xe{position:absolute;top:10px;right:10px;min-height:44px;margin:0;padding:0 16px;border-radius:22px;border:0;background:#fff;color:#17215E;font-weight:800;box-shadow:0 2px 10px #0005}"
+".xt{display:grid;grid-template-columns:1fr 1fr;gap:14px}.xt a{display:block;text-align:center;text-decoration:none;color:inherit;padding:20px 8px;border-radius:20px;background:var(--card,#fff);border:1px solid var(--line,#ddd);font-weight:700}.xt span{display:block;font-size:2rem}"
+"#sjpn{position:fixed;inset:0;z-index:1000;background:#0008;display:flex;align-items:flex-end}#sjpn>div{width:100%;max-width:560px;margin:0 auto;max-height:88vh;overflow:auto;background:var(--card,#fff);border-radius:24px 24px 0 0;padding:20px;box-sizing:border-box}#sjpn input,#sjpn select{display:block;width:100%;box-sizing:border-box;padding:14px;margin:4px 0 14px;font-size:1rem;border-radius:12px;border:1px solid #bbb}#sjpn button{min-height:48px;margin:4px;padding:0 18px;border-radius:14px;border:1px solid #bbb;font-weight:700}"
+"body.sjx #app section>p>a,body.sjx #app>p>a{display:inline-block;padding:12px 18px;margin:4px 0;border-radius:24px;background:var(--card,#fff);border:1px solid var(--line,#ddd);text-decoration:none;font-weight:700}body.sjx #app button{min-height:44px}";
st.textContent+="body.sjauth #nav,body.sjauth footer,body.sjauth .sjh{display:none!important}body.sjauth #app{max-width:420px;margin:0 auto;display:flex;flex-direction:column;gap:14px;padding:12px 18px}body.sjauth .sjah{order:-1;text-align:center}body.sjauth .sjah h1{margin:10px 0 2px}body.sjauth #sjgc{order:2}body.sjauth #app .card{border-radius:24px;margin:0;width:100%;box-sizing:border-box}body.sjauth #app input:not([type=checkbox]){width:100%;box-sizing:border-box;min-height:54px;border-radius:16px;padding:0 16px;font-size:1rem}body.sjauth #go{display:block;width:100%;min-height:54px;margin:14px 0 0;border-radius:16px;font-size:1.1rem;font-weight:800;background:#17215E;color:#fff;border:0}"
+".su h1{text-align:center;margin:24px 0}.su .xt button,.su .sb{min-height:76px;border-radius:20px;border:2px solid var(--line,#ddd);background:var(--card,#fff);color:inherit;font-size:1.05rem;font-weight:800;margin:0}.su .sb{min-height:44px;padding:0 18px}#sjbar svg{display:block;margin:0 auto 2px}.chip{display:inline-block;min-height:44px;margin:0 0 14px;padding:0 18px;border-radius:22px;border:1px solid var(--line,#ddd);background:var(--card,#fff);color:inherit;font-weight:700}";
document.head.appendChild(st);
try{localStorage.removeItem("sjStu");}catch(e){}
function panel(html){var p=document.createElement("div");p.id="sjpn";p.innerHTML="<div>"+html+'<button data-x>✖ বন্ধ করো</button></div>';document.body.appendChild(p);p.querySelector("[data-x]").onclick=function(){p.remove();};return p;}
function shrink(file){return new Promise(function(ok,no){var i=new Image(),u=URL.createObjectURL(file);i.onload=function(){var c=document.createElement("canvas");c.width=640;c.height=360;var k=Math.max(640/i.width,360/i.height);c.getContext("2d").drawImage(i,(640-i.width*k)/2,(360-i.height*k)/2,i.width*k,i.height*k);URL.revokeObjectURL(u);var q=.8,d=c.toDataURL("image/jpeg",q);while(d.length>70000&&q>.3){q-=.1;d=c.toDataURL("image/jpeg",q);}ok(d);};i.onerror=no;i.src=u;});}
/* একটাই এডিটর: হোম কার্ড ও লাইভ ক্লাস দুটোতেই */
function editor(w,kind,i,done){var live=kind==="live",list=data[kind].slice(),o=Object.assign({},i<0?{}:list[i]),pic=o.img||"";
 var custom=!live&&o.l&&!DEST.some(function(d){return d[0]===o.l;});
 var p=panel("<h2>"+(i<0?"➕ নতুন "+(live?"লাইভ ক্লাস":"কার্ড"):"✎ বদলাও")+'</h2><label>🖼️ থাম্বনেইল ছবি (চওড়া ছবি ভালো)<input type="file" accept="image/*" id="xf"></label><label>নাম<input id="xt" maxlength="60" value="'+esc(o.t)+'"></label><label>ছোট বিবরণ'+(live?" / শিক্ষক":"")+'<input id="xs" maxlength="90" value="'+esc(o.s)+'"></label>'
  +(live?'<label>কবে, কয়টায়<input id="xw" maxlength="60" placeholder="রবিবার রাত ৮টা" value="'+esc(o.w)+'"></label><label>Zoom / Google Meet / YouTube লিংক<input id="xu" placeholder="https://" value="'+esc(o.l)+'"></label>'
   :'<label>চাপলে কোথায় যাবে<select id="xl">'+DEST.concat([["url","নিজের দেওয়া লিংক"]]).map(function(d){return'<option value="'+d[0]+'"'+((custom?"url":o.l)===d[0]?" selected":"")+">"+d[1]+"</option>";}).join("")+'</select></label><label>নিজের লিংক (দরকার হলে)<input id="xu" placeholder="https://" value="'+esc(custom?o.l:"")+'"></label>')
  +'<label>কোন ক্লাস দেখবে<select id="xv">'+[["","সবার জন্য"]].concat(CL).map(function(a){return'<option value="'+a[0]+'"'+((o.v||"")===a[0]?" selected":"")+">"+a[1]+"</option>";}).join("")+'</select></label><button class="xs" style="background:#F4B400;color:#17215E">💾 সেভ করো</button>'+(i<0?"":'<button data-a="up">⬆️ উপরে</button><button data-a="dn">⬇️ নিচে</button><button data-a="hide">'+(o.h?"👁️ দেখাও":"🙈 লুকাও")+'</button><button data-a="del">🗑️ মুছো</button>'));
 var $=function(q){return p.querySelector(q);},sure=false;
 var save=function(){var L=w.L,f=L.f;return f.setDoc(f.doc(L.db,live?"live":"settings",live?"main":"apphome"),{cards:list}).then(function(){data[kind]=list;p.remove();done();}).catch(function(e){alert("সেভ হয়নি: "+(e.code||e.message));});};
 $("#xf").onchange=function(){var fl=this.files[0];if(fl)shrink(fl).then(function(d){pic=d;}).catch(function(){alert("ছবিটি পড়া যায়নি");});};
 $(".xs").onclick=function(){var t=$("#xt").value.trim(),u=$("#xu").value.trim(),l=live?u:($("#xl").value==="url"?u:$("#xl").value);
  if(!t)return alert("নাম লেখো");if((live||$("#xl").value==="url")&&!/^https:\/\//.test(u))return alert("https:// দিয়ে পুরো লিংক দাও");
  var n={t:t,s:$("#xs").value.trim(),l:l,img:pic,h:!!o.h,v:$("#xv").value};if(live)n.w=$("#xw").value.trim();if(i<0)list.push(n);else list[i]=n;save();};
 p.querySelectorAll("[data-a]").forEach(function(b){b.onclick=function(){var a=b.dataset.a;
  if(a==="del"){if(!sure){sure=true;b.textContent="🗑️ সত্যিই মুছবে? আবার চাপো";return;}list.splice(i,1);}
  else if(a==="hide")list[i]=Object.assign(o,{h:!o.h});
  else{var j=i+(a==="up"?-1:1);if(j<0||j>=list.length)return;var x=list[i];list[i]=list[j];list[j]=x;}
  save();};});}
function cards(w,kind){var live=kind==="live";return data[kind].map(function(c,i){if((c.h&&!(w.admin&&edit))||(!w.admin&&c.v&&c.v!==w.p.level))return"";var pic=img(c.img);
 return'<div class="xc"'+(c.h?' style="opacity:.45"':"")+'><button class="xg" data-go="'+i+'" style="background-color:'+COL[i%6]+(pic?";background-image:url('"+pic+"')":"")+'">'+(pic?"":esc(c.t))+'</button><div class="xi"><b>'+esc(c.t)+"</b><small>"+esc(c.s)+(live&&c.w?" · 🕒 "+esc(c.w):"")+(w.admin&&c.v?" · শুধু "+esc(clName(c.v)):"")+"</small>"+(live?'<button class="xb" data-go="'+i+'" style="margin:10px 0 0">▶️ ক্লাসে যোগ দাও</button>':"")+"</div>"+(w.admin&&edit?'<button class="xe" data-ed="'+i+'">✎ বদলাও</button>':"")+"</div>";}).join("");}
function page(w,box,kind){var live=kind==="live";
 box.innerHTML='<h1 style="margin:4px 0 14px">'+(live?"🎥 লাইভ ক্লাস":"👋 "+esc(w.p.name||w.u.displayName||""))+"</h1>"+(!w.admin&&w.p.level?'<button class="chip" data-su>'+esc(clName(w.p.level))+" · বদলাও</button>":"")+(w.admin?'<button class="xb" data-m>'+(edit?"✅ এডিট শেষ":"✎ এই পাতা এডিট করো")+"</button>":"")
  +(cards(w,kind)||"<p>📭 এখনো কিছু যোগ করা হয়নি।</p>")+(w.admin?'<button class="xb xo" data-add>➕ '+(live?"নতুন লাইভ ক্লাস যোগ করো":"হোমে নতুন কার্ড যোগ করো")+'</button><button class="xb xo" data-help>❓ কোনটা কীভাবে যোগ করবো</button>':"");
 if(kind==="home")homeExtra(w,box);var again=function(){page(w,box,kind);};
 box.querySelectorAll("button").forEach(function(b){b.onclick=function(){var d=b.dataset;
  if("su" in d)location.hash="#/setup";else if("m" in d){edit=!edit;again();}else if("add" in d)editor(w,kind,-1,again);else if("help" in d)help();else if(d.ed!==undefined)editor(w,kind,+d.ed,again);
  else if(d.go!==undefined){var c=data[kind][+d.go];if(edit)return editor(w,kind,+d.go,again);if(/^#\//.test(c.l))location.hash=c.l==="#/learn"&&!w.admin&&w.p.level?"#/learn?l="+w.p.level:c.l;else if(/^https:\/\//.test(c.l))window.open(c.l,"_blank","noopener");}};});}
function help(){panel("<h2>❓ কীভাবে যোগ করবো</h2>"+[["🖼️ হোমের কার্ড বা ব্যানার","হোম → ➕ হোমে নতুন কার্ড যোগ করো"],["🎥 লাইভ ক্লাস","হোম → লাইভ ক্লাস → ➕ নতুন লাইভ ক্লাস। আগে Zoom বা Meet-এ মিটিং বানিয়ে লিংক কপি করো"],["📚 কোর্স ও লেসন, ❓ প্রশ্ন, 📝 পরীক্ষা, 🔔 নোটিশ","আমি → প্রশ্ন, কোর্স ও পরীক্ষা"],["🖼️ ক্লাস ও বিষয়ের থাম্বনেইল","নিচের ‘শেখা’ → কার্ডের 🖼️ বা ✏️"],["📰 ব্লগ","হোম → ব্লগ → নতুন লেখা"],["👥 শিক্ষার্থী ব্লক বা এডিট","আমি → শিক্ষার্থী"],["💬 ফিড ও চ্যাট চালু","আমি → ফিচার চালু/বন্ধ"]].map(function(x){return"<p><b>"+x[0]+"</b><br>"+x[1]+"</p>";}).join(""));}
function mine(w,box){var T=w.admin?[["#/profile","👤","প্রোফাইল"],["#/students","👥","শিক্ষার্থী"],["#/admin","➕","প্রশ্ন, কোর্স ও পরীক্ষা"],["#/features","🧩","ফিচার চালু/বন্ধ"],["#/admin?design=1","🎨","রং ও ডিজাইন"],["#/notices","🔔","নোটিশ"]]
  :[["#/profile","👤","প্রোফাইল"],["#/setup","✎","পড়ার তথ্য"],["#/results","📊","ফলাফল"],["#/portfolio","🏅","পোর্টফোলিও"],["#/inbox","📨","অ্যাডমিনের বার্তা"],["#/notices","🔔","নোটিশ"],["#/parent","👪","অভিভাবক"],["#/my","📘","আমার কোর্স"]];
 box.innerHTML='<h1 style="margin:4px 0 14px">'+(w.admin?"🛠️ অ্যাডমিন":"🙂 আমি")+'</h1><div class="xt">'+T.concat(extra(w)).concat([["#/out","🚪","লগ আউট"]]).map(function(t){return'<a href="'+t[0]+'"><span>'+t[1]+"</span>"+t[2]+"</a>";}).join("")+"</div>";}
/* ---- হেডার: 🔔 নোটিশ (উপরে) + গোল প্রোফাইল ছবি/অক্ষর (কোনায়) ---- */
function hideOldProfile(){
  document.body.classList.toggle("sjprof", /^#\/profile/.test(location.hash));
}
function head(w){
  hideOldProfile();
  var hd=document.querySelector("header");if(!hd)return;
  var home=(location.hash===""||location.hash==="#"||location.hash==="#/");
  var row=document.getElementById("sjtop");
  if(!home){ if(row)row.remove(); return; }
  if(!document.getElementById("sjtcss")){
    var st=document.createElement("style");st.id="sjtcss";
    st.textContent="#sjtop{flex-basis:100%;display:flex;justify-content:space-between;align-items:center;order:99;margin:6px 12px 12px;padding:10px 14px;box-sizing:border-box;border-radius:26px;background:linear-gradient(135deg,#17215E 0%,#0F766E 100%);box-shadow:0 10px 24px rgba(23,33,94,.22)}"+"#sjtop .bl{width:52px;height:52px;border-radius:18px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center;font-size:22px;text-decoration:none;color:#fff}"+"#sjtop .pv{position:relative;width:80px;height:80px;border-radius:50%;padding:3px;margin-top:-4px;background:linear-gradient(135deg,#F4B400,#FFE58A,#C98A00);box-shadow:0 12px 26px rgba(244,180,0,.5);text-decoration:none;display:block;box-sizing:border-box}"+"#sjtop .pv .in{width:100%;height:100%;border-radius:50%;background:#17215E;color:#fff;font-weight:800;font-size:30px;overflow:hidden;display:flex;align-items:center;justify-content:center}"+"#sjtop .pv img{width:100%;height:100%;object-fit:cover;border-radius:50%}"+"#sjtop .pv .st{position:absolute;right:-2px;bottom:-2px;width:26px;height:26px;border-radius:50%;background:#F4B400;border:2px solid #fff;font-size:14px;display:flex;align-items:center;justify-content:center}";
    document.head.appendChild(st);
  }
  if(!row){ row=document.createElement("div"); row.id="sjtop"; hd.appendChild(row); }
  var ph=img(w.p&&w.p.photo);
  var nm=String((w.p&&w.p.name)||(w.u&&w.u.displayName)||"?").trim()||"?";
  var cov=String((w.p&&w.p.cover)||"");
  row.style.backgroundImage=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(cov)?"linear-gradient(rgba(23,33,94,.55),rgba(15,118,110,.55)),url("+cov+")":"";
  row.style.backgroundSize="cover";row.style.backgroundPosition="center";
  row.innerHTML='<a class="bl" href="#/notices" aria-label="নোটিশ">🔔</a>'
    +'<a class="pv" href="#/profile" aria-label="প্রোফাইল"><span class="in">'+(ph?'<img alt="" src="'+esc(ph)+'">':esc(nm.charAt(0).toUpperCase()))+'</span><span class="st">⭐</span></a>';
}
function extra(w){
  var r=[];
  if(w.admin)r.push(["#/access","🔑","অ্যাক্সেস ম্যানেজার"]);
  if(w.p&&(w.p.role==="teacher"||w.p.role==="admin"))r.push(["#/teacher","👩‍🏫","শিক্ষক ড্যাশবোর্ড"],["#/teachers","🎓","শিক্ষক প্যানেল"]);
  r.push(["#/mysub","📚","আমার বিষয়"],["#/classes","🎓","ক্লাস ও কোর্স বদলাও"],["#/premium","⭐","প্রিমিয়াম প্ল্যান"]);
  return r;
}
/* ---- প্রিমিয়াম প্ল্যান (#/premium): পেমেন্ট গেটওয়ে যুক্ত না হলে কেনার বোতাম বন্ধ ---- */
async function premium(app){
  if(app.dataset.k==="premium")return;
  off();
  var w=await Promise.race([who().catch(function(){return null;}),new Promise(function(r){setTimeout(function(){r("timeout");},8000);})]);
  if(w==="timeout"){app.innerHTML='<h1 style="margin:4px 0 10px">⭐ প্রিমিয়াম প্ল্যান</h1><p>সংযোগ ধীর হচ্ছে। একটু পরে আবার চেষ্টা করো।</p><p><a href="#/premium" onclick="location.reload()">🔄 আবার চেষ্টা করো</a> · <a href="#/">← হোম</a></p>';app.dataset.k="";return;}
  if(!w){app.innerHTML='<h1 style="margin:4px 0 10px">⭐ প্রিমিয়াম প্ল্যান</h1><p>প্রিমিয়াম দেখতে আগে লগইন ও ইমেইল ভেরিফাই করো।</p><p><a href="#/profile">লগইন</a> · <a href="#/">← হোম</a></p>';return;}
  var on=false;
  try{var L=w.L,f=L.f,s=await f.getDoc(f.doc(L.db,"settings","features"));on=s.exists()&&s.data().premium===true;}catch(e){}
  var P=[
    ["ফ্রি","প্রশ্ন ব্যাংক, মৌলিক পরীক্ষা ও ফলাফল"],
    ["প্রিমিয়াম (মাসিক)","সব কোর্স, সীমাহীন পরীক্ষা, বিশ্লেষণ ও লিডারবোর্ড"],
    ["প্রিমিয়াম (বার্ষিক)","মাসিকের সব সুবিধা, বার্ষিক সাশ্রয়"]
  ];
  app.dataset.k="premium";
  app.innerHTML='<h1 style="margin:4px 0 10px">⭐ প্রিমিয়াম প্ল্যান</h1>'
    +'<p>'+(on?"✅ প্রিমিয়াম চালু আছে।":"🔒 পেমেন্ট সিস্টেম এখনো চালু হয়নি। পেমেন্ট গেটওয়ে যুক্ত ও অনুমোদিত হলে এখানে কেনার বোতাম চালু হবে।")+'</p>'
    +P.map(function(p,i){return'<div class="card" style="margin:0 0 14px;padding:16px;border-radius:20px"><h2 style="margin:0 0 6px;font-size:1.1rem">'+esc(p[0])+'</h2><p style="margin:0 0 12px">'+esc(p[1])+'</p>'
      +(i===0?'<button disabled style="min-height:46px;border-radius:14px;width:100%">বর্তমান প্ল্যান</button>':'<button disabled style="min-height:46px;border-radius:14px;width:100%;opacity:.6">শীঘ্রই আসছে</button>')+'</div>';}).join("")
    +(w.admin?'<p><a href="#/control">⚙️ অ্যাডমিন: পেমেন্ট ও প্রিমিয়াম সেটিং (ডিফল্ট বন্ধ)</a></p>':'');
}
/* ---- হোম: উপরে রঙিন বড় বাটন + 🔔 নতুন আপডেট বোর্ড ---- */
function homeExtra(w,box){
  if(!document.getElementById("sjqcss")){
    var st=document.createElement("style");st.id="sjqcss";
    st.textContent=".sjqt{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 18px}.sjqt a{display:flex;flex-direction:column;justify-content:space-between;min-height:104px;border-radius:24px;padding:16px;color:#fff;text-decoration:none;box-shadow:0 10px 22px rgba(0,0,0,.14);box-sizing:border-box}.sjqt a span{font-size:30px;line-height:1}.sjqt a b{font-size:1.02rem;margin-top:10px}.sjqt a:active{transform:scale(.98)}.sjuc{background:var(--card,#fff);border:1px solid var(--line,#ddd);border-radius:22px;padding:16px;margin:0 0 18px}.sjuc h2{margin:0 0 10px;font-size:1.1rem}.sju{border-top:1px solid var(--line,#eee);padding:10px 0}.sju small{display:block;color:#888}.sju p{margin:4px 0}.sjuc .sjbt{min-height:44px;border-radius:14px;border:0;background:#17215E;color:#fff;font-weight:700;padding:0 14px;margin:0 0 8px}.sjuc .sjdl{background:none;border:0;color:#B00;font-size:13px;padding:4px 0;min-height:auto}@media(min-width:900px){.sjqt{grid-template-columns:repeat(4,1fr)}}";
    document.head.appendChild(st);
  }
  var tl=[["#/bank","📋","প্রশ্ন ব্যাংক","#2F80ED"],["#/exams","📝","পরীক্ষা","#EB5757"],["#/learn","📚","শেখা","#27AE60"],["#/live","🎥","লাইভ ক্লাস","#9B51E0"],["#/results","📊","ফলাফল","#F2994A"],["#/premium","⭐","প্রিমিয়াম","#B7791F"],["#/teachers","👩‍🏫","আমাদের শিক্ষক","#00857A"],["#/mysub","📚","আমার বিষয়","#0E7C6B"]];
  if(w.p&&(w.p.role==="teacher"||w.admin))tl.push(["#/teacher","🧑‍🏫","শিক্ষক ড্যাশবোর্ড","#17215E"]);
  box.insertAdjacentHTML("afterbegin",'<div class="sjsec"><b>🚀 শুরু করো</b></div><div class="sjqt">'+tl.map(function(t){return'<a href="'+t[0]+'" style="background:'+t[3]+'"><span>'+t[1]+'</span><b>'+esc(t[2])+'</b></a>';}).join("")+'</div><div id="sjupd"></div>');
  loadUpdates(w);
}
function ms(x){var t=x.at||x.createdAt||0;return t&&t.toMillis?t.toMillis():Number(t)||0;}
async function loadUpdates(w){
  var el=document.getElementById("sjupd");if(!el)return;
  var L=w.L,f=L.f,items=[];
  try{var sn=await f.getDocs(f.collection(L.db,"notices"));items=sn.docs.map(function(d){return Object.assign({id:d.id},d.data());});}
  catch(e){el.innerHTML='<div class="sjuc"><p>আপডেট লোড হয়নি ('+esc(e.code||e.message)+')। নোটিশ রুলস দেখো।</p></div>';return;}
  items.sort(function(a,b){return ms(b)-ms(a);});
  items=items.slice(0,6);
  el.innerHTML='<div class="sjuc"><h2>🔔 নতুন আপডেট</h2>'+(w.admin?'<button class="sjbt" id="sjupadd">➕ নতুন আপডেট লিখো</button>':'')
    +(items.length?items.map(function(i){return'<div class="sju"><b>'+esc(i.title||i.t||"")+'</b>'+(ms(i)?'<small>'+esc(new Date(ms(i)).toLocaleDateString("bn-BD"))+'</small>':'')+'<p>'+esc(i.body||i.text||i.msg||"")+'</p>'+noticeExtras(i)+(w.admin?'<br><button class="sjbt sjdl" data-del="'+esc(i.id)+'">🗑️ মুছো</button>':'')+'</div>';}).join(""):'<p>এখনো কোনো আপডেট নেই।</p>')+'</div>';
  var add=document.getElementById("sjupadd");if(add)add.onclick=function(){postUpdate(w);};
  el.querySelectorAll("[data-del]").forEach(function(b){b.onclick=function(){if(!confirm("এই আপডেটটি মুছবে?"))return;f.deleteDoc(f.doc(L.db,"notices",b.dataset.del)).then(function(){loadUpdates(w);}).catch(function(e){alert("মুছা যায়নি: "+(e.code||e.message));});};});
}
function ytId(u){var m=String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/);return m?m[1]:null;}
function noticeExtras(i){
  var h="",frame='width:100%;aspect-ratio:16/9;border:0;border-radius:14px;margin:8px 0';
  if(i.image&&/^https:\/\//.test(i.image))h+='<img src="'+esc(i.image)+'" alt="" loading="lazy" style="max-width:100%;border-radius:14px;margin:8px 0">';
  if(i.video&&/^https:\/\//.test(i.video)){
    var y=ytId(i.video);
    if(y)h+='<iframe src="https://www.youtube-nocookie.com/embed/'+esc(y)+'" style="'+frame+'" allowfullscreen></iframe>';
    else if(/drive\.google\.com/.test(i.video))h+='<iframe src="'+esc(i.video.replace(/\/view.*$/,"/preview"))+'" style="'+frame+'" allow="autoplay"></iframe>';
    else h+='<a href="'+esc(i.video)+'">ভিডিও দেখো →</a>';
  }
  var ls=[].concat(i.link||[],i.links||[]).filter(function(u){return typeof u==="string"&&/^https:\/\//.test(u);});
  ls.forEach(function(u,k){h+='<a href="'+esc(u)+'" style="display:block;margin-top:6px">লিংক '+(k+1)+' →</a>';});
  return h;
}
function postUpdate(w){
  var p=panel('<h2>🔔 নতুন আপডেট</h2><label>শিরোনাম<input id="uT" maxlength="120"></label><label>বিস্তারিত<textarea id="uB" rows="4"></textarea></label><label>লিংক (ঐচ্ছিক, https:// দিয়ে)<input id="uL" placeholder="https://"></label><label>ছবির লিংক (ঐচ্ছিক, https:// দিয়ে)<input id="uI" placeholder="https://"></label><label>ভিডিও লিংক (ঐচ্ছিক: YouTube বা Google Drive)<input id="uV" placeholder="https://"></label><label>আরও লিংক (ঐচ্ছিক, কমা দিয়ে আলাদা করো)<input id="uM" placeholder="https://..., https://..."></label><button class="xb" id="uS">প্রকাশ করো</button>');
  p.querySelector("#uS").onclick=function(){
    var t=p.querySelector("#uT").value.trim(),b=p.querySelector("#uB").value.trim(),l=p.querySelector("#uL").value.trim();
    var im=p.querySelector("#uI").value.trim(),vd=p.querySelector("#uV").value.trim();
    var more=p.querySelector("#uM").value.split(",").map(function(x){return x.trim();}).filter(Boolean);
    if(!t)return alert("শিরোনাম লেখো");
    var bad=[l,im,vd].concat(more).filter(function(u){return u&&!/^https:\/\//.test(u);});
    if(bad.length)return alert("সব লিংক https:// দিয়ে শুরু হতে হবে");
    var L=w.L,f=L.f;
    f.addDoc(f.collection(L.db,"notices"),{title:t,body:b,link:l,image:im,video:vd,links:more,at:Date.now(),by:w.u.uid}).then(function(){p.remove();loadUpdates(w);}).catch(function(e){alert("সেভ হয়নি: "+(e.code||e.message));});
  };
}
function ensureVis(){
  if(document.getElementById("sjvcss"))return;
  var st=document.createElement("style");st.id="sjvcss";
  st.textContent="#sjbar{background:#fff!important;border-top:0!important;border-radius:26px 26px 0 0;box-shadow:0 -10px 28px rgba(23,33,94,.14);padding:8px 8px calc(8px + env(safe-area-inset-bottom,0px))!important}"
   +"#sjbar a{display:flex!important;flex-direction:column;align-items:center;gap:3px;border-radius:20px;padding:8px 4px!important;color:#6B7280!important;font-weight:700;font-size:12px;text-decoration:none;min-height:56px;box-sizing:border-box}"
   +"#sjbar a.on{color:#17215E!important;background:linear-gradient(135deg,#EEF1FB,#FFF6DB)!important}"
   +"#sjbar a svg{width:24px;height:24px}#sjbar{overflow:hidden!important;grid-auto-columns:1fr!important}#sjbar a{min-width:0;font-size:11px!important}#sjbar a.on{background:linear-gradient(135deg,#17215E,#0F766E)!important;color:#fff!important;border-radius:18px}#sjbar a.on svg{stroke:#fff}body.sjprof #app,body.sjprof main,body.sjprof #root,body.sjprof .page{display:none!important}"
   +".sjqt a{transition:transform .15s ease;border-radius:28px!important;position:relative;overflow:hidden}"
   +".sjqt a::after{content:'';position:absolute;right:-18px;bottom:-18px;width:76px;height:76px;border-radius:50%;background:rgba(255,255,255,.16)}"
   +".sjqt a span{position:relative;z-index:1;width:52px;height:52px;border-radius:18px;background:rgba(255,255,255,.22);display:flex;align-items:center;justify-content:center;font-size:26px}"
   +".sjqt a b{position:relative;z-index:1;font-size:1.05rem}"
   +".sjuc{border-radius:26px!important;box-shadow:0 10px 26px rgba(23,33,94,.08)}"
   +".sjsec b{display:block;font-size:1.1rem;color:#17215E;margin:4px 0 10px}"
   +".sjqt{display:flex!important;overflow-x:auto;gap:12px;scroll-snap-type:x mandatory;scrollbar-width:none;padding:4px 16px 12px;margin:0 -16px 18px}.sjqt::-webkit-scrollbar{display:none}"
   +".sjqt a{flex:0 0 150px;min-height:150px;scroll-snap-align:start}"
   +"@media(min-width:900px){.sjqt a{flex-basis:180px}}";
  document.head.appendChild(st);
}
/* ---- আমার বিষয় (#/mysub): শিক্ষার্থী নিজে বিষয় টিক দেবে, ভুল হলে বাদ দেবে ---- */
async function mysub(app){
  if(app.dataset.k==="mysub")return;
  off();var w=await who();if(!w)return;
  app.dataset.k="mysub";
  var L=w.L,f=L.f,uid=w.u.uid;
  var sel=Array.isArray(w.p.subjects)?w.p.subjects.slice():[];
  var sn=await f.getDocs(f.collection(L.db,"subjects"));
  var SCm=window.SJCore;
  var keysAllowed=(SCm&&SCm.classById(w.p.classId))?SCm.legacyKeysFor({classId:w.p.classId,courses:w.p.courses||[]}):null;
  var levelOK=function(x){ if(!x.level) return true; if(keysAllowed) return keysAllowed.indexOf(x.level)>=0; return x.level===w.p.level; };
  var all=sn.docs.map(function(d){return Object.assign({id:d.id},d.data());}).filter(function(x){return !x.archived;});
  var allVisible=all.filter(levelOK);
  var chosenList=sel.map(function(id){return all.find(function(x){return x.id===id;})||{id:id,title:"(মুছে যাওয়া বিষয়)"};});
  var nameOf=function(x){return x.title||x.name||x.id;};
  function save(list,msg){
    return f.updateDoc(f.doc(L.db,"users",uid),{subjects:list}).then(function(){sel=list;w.p.subjects=list;draw();if(msg)toast(msg);})
      .catch(function(e){alert("সেভ হয়নি: "+(e.code||e.message));});
  }
  function toast(t){var d=document.createElement("div");d.className="msg";d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove();},1800);}
  function draw(){
    var chosen=chosenList;
    app.innerHTML='<div class="sjsec"><b>📚 আমার বিষয়</b></div>'
      +'<p style="margin:0 0 12px;color:#555">যে বিষয়গুলো পড়তে চাও সেগুলোতে টিক দাও। ভুল হলে ✖ চেপে বাদ দিতে পারবে। আগের পড়াশোনা মুছবে না।</p>'
      +'<h2 style="font-size:1rem;margin:10px 0">✅ নির্বাচিত ('+chosen.length+')</h2>'
      +(chosen.length?chosen.map(function(x){return'<div class="card" style="display:flex;align-items:center;gap:10px;margin:0 0 10px;padding:12px 14px;border-radius:20px"><b style="flex:1">'+esc(nameOf(x))+'</b><button data-rm="'+esc(x.id)+'" style="min-height:40px;border-radius:14px;border:0;background:#FDECEC;color:#B00;font-weight:800;padding:0 12px">✖ বাদ দাও</button></div>';}).join(""):'<p>এখনো কোনো বিষয় বাছাই করা হয়নি।</p>')
      +'<h2 style="font-size:1rem;margin:18px 0 10px">সব বিষয়</h2>'
      +(allVisible.length?allVisible.map(function(x){var on=sel.indexOf(x.id)>=0;return'<button data-tg="'+esc(x.id)+'" style="display:flex;align-items:center;gap:12px;width:100%;margin:0 0 10px;padding:14px;border-radius:20px;border:2px solid '+(on?"#0E7C6B":"var(--line,#ddd)")+';background:'+(on?"#E7F6F1":"var(--card,#fff)")+';color:inherit;font-weight:700;text-align:left;min-height:56px"><span style="width:26px;height:26px;border-radius:8px;border:2px solid '+(on?"#0E7C6B":"#aaa")+';background:'+(on?"#0E7C6B":"#fff")+';color:#fff;display:flex;align-items:center;justify-content:center">'+(on?"✓":"")+'</span>'+esc(nameOf(x))+'</button>';}).join(""):'<p>তোমার ক্লাস/কোর্সের জন্য এখনো কোনো বিষয় যোগ হয়নি। অ্যাডমিন যোগ করলে এখানে আসবে।</p>');
    app.querySelectorAll("[data-tg]").forEach(function(b){b.onclick=function(){
      var id=b.dataset.tg;
      if(sel.indexOf(id)>=0){ if(!confirm("এই বিষয়টি বাদ দিতে চাও? আগের পড়াশোনা মুছবে না।"))return; save(sel.filter(function(x){return x!==id;}),"বিষয় বাদ দেওয়া হয়েছে"); }
      else save(sel.concat([id]),"বিষয় যোগ হয়েছে");
    };});
    app.querySelectorAll("[data-rm]").forEach(function(b){b.onclick=function(){
      var id=b.dataset.rm,x=all.find(function(y){return y.id===id;});
      if(!confirm("\""+(x?nameOf(x):"এই বিষয়")+"\" বাদ দিতে চাও? আগের পড়াশোনা মুছবে না।"))return;
      save(sel.filter(function(z){return z!==id;}),"বাদ দেওয়া হয়েছে");
    };});
  }
  draw();
}
function upsertUser(f,ref,data){
  return f.getDoc(ref).then(function(snap){
    if(!snap.exists()) data.role="student";
    return f.setDoc(ref,data,{merge:true});
  });
}
function bar(w){ensureVis();var b=document.getElementById("sjbar");if(!b){b=document.createElement("nav");b.id="sjbar";document.body.appendChild(b);}
 var h=location.hash.split("?")[0]||"#/",html=[["#/",I(IC.home),"হোম"],["#/learn",I(IC.book),"শেখা"],["#/bank",I(IC.bank),"প্রশ্ন ব্যাংক"],["#/exams",I(IC.test),"পরীক্ষা"],["#/live",I(IC.live),"লাইভ"],["#/me",I(IC.me),"আমি"]].map(function(t){return'<a href="'+t[0]+'"'+(h===t[0]?' class="on"':"")+"><span>"+t[1]+"</span>"+t[2]+"</a>";}).join("");
 if(b.dataset.k!==h+w.admin){b.dataset.k=h+w.admin;b.innerHTML=html;}}
function off(){var x=document.getElementById("sjx");if(x)x.remove();document.body.classList.remove("sjxo");}
async function route(){var h=location.hash.split("?")[0]||"#/",key=location.hash||"#/";
 authLook(h);if(h==="#/out"){me=null;off();["sjav","sjbell"].forEach(function(i){var e=document.getElementById(i);if(e)e.remove();});var b=document.getElementById("sjbar");if(b)b.remove();document.body.classList.remove("sjx");return;}
 var w=await who(),app=document.getElementById("app");if(!w||!app||(location.hash||"#/")!==key)return;
 var ROLE=w.admin?"admin":(w.p&&w.p.role==="teacher"?"teacher":"student");
 var ADMIN_PAGES=["#/admin","#/students","#/control","#/features","#/sjhub","#/access"];
 if(ROLE!=="admin"&&ADMIN_PAGES.indexOf(h)>=0){location.hash=ROLE==="teacher"?"#/teacher":"#/";return;}
 if(ROLE==="student"&&h==="#/teacher"){location.hash="#/";return;}
 if(ROLE==="teacher"&&h==="#/"){location.hash="#/teacher";return;}
 if(!w.admin&&(!w.p.level||h==="#/setup")){var g=document.getElementById("sjx");if(g&&g.dataset.k==="setup")return;off();g=document.createElement("div");g.id="sjx";g.dataset.k="setup";app.after(g);document.body.classList.add("sjx","sjxo");var br=document.getElementById("sjbar");if(br)br.remove();setup(w,g);return;}
 document.body.classList.add("sjx");bar(w);head(w);
 var kind={"#/":"home","#":"home","#/live":"live","#/me":"me"}[h];if(!kind){off();return;}
 var box=document.getElementById("sjx");if((box&&box.dataset.k===key)||busy===key)return;busy=key;
 try{var L=w.L,f=L.f;
  if(kind!=="me"){var d=await f.getDoc(f.doc(L.db,kind==="live"?"live":"settings",kind==="live"?"main":"apphome"));data[kind]=(d.exists()&&d.data().cards)||(kind==="home"?DEF:[]);}
  if((location.hash||"#/")!==key)return;off();box=document.createElement("div");box.id="sjx";box.dataset.k=key;app.after(box);document.body.classList.add("sjxo");
  if(kind==="me")mine(w,box);else page(w,box,kind);
 }catch(e){off();box=document.createElement("div");box.id="sjx";app.after(box);box.innerHTML="<p>লোড হয়নি ("+esc(e.code||e.message)+"). Rules Publish হয়েছে কি না দেখো।</p>";}finally{busy="";}}
addEventListener("hashchange",function(){var p=document.getElementById("sjpn");if(p)p.remove();setTimeout(route,30);});
var ap=document.getElementById("app");if(ap)new MutationObserver(function(){authLook(location.hash.split("?")[0]);if(!document.getElementById("sjbar")||!document.getElementById("sjx"))route();}).observe(ap,{childList:true});
route();
})();
