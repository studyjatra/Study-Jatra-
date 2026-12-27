/* Study Jatra — শিক্ষক প্যানেল: #/teachers (তালিকা) ও #/teachers?id=ID (প্রোফাইল). Admin: যোগ/এডিট/আড়াল. */
(function(){"use strict";
var FB="https://www.gstatic.com/firebasejs/10.12.2/";
var SUBJ=["বাংলা","ইংরেজি","গণিত","বিজ্ঞান","ICT","পদার্থবিজ্ঞান","রসায়ন","জীববিজ্ঞান","ইসলাম শিক্ষা","সামাজিক বিজ্ঞান","IELTS","অন্যান্য"];
var CSS="#sjt{max-width:1000px;margin:0 auto;padding:8px}#sjt h2{margin:6px 0 12px}"
+"#sjt .g{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(min-width:720px){#sjt .g{grid-template-columns:repeat(3,1fr)}}"
+"#sjt .tc{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:16px 12px;border:2px solid var(--line);border-radius:24px;background:var(--card);box-shadow:0 5px 0 var(--line);text-decoration:none;color:inherit;cursor:pointer}"
+"#sjt .tc:active{transform:scale(.97)}#sjt .av{width:96px;height:96px;border-radius:50%;object-fit:cover;background:linear-gradient(135deg,#17215E,#D4A22A);color:#fff;display:flex;align-items:center;justify-content:center;font-size:2rem;font-weight:700;overflow:hidden}"
+"#sjt .nm{font-weight:700;font-size:1.05rem}#sjt .sb{color:var(--mut);font-size:.9rem}"
+"#sjt .chip{display:inline-block;padding:4px 10px;margin:3px;border-radius:999px;background:var(--line);font-size:.85rem}"
+"#sjt .hero{display:flex;gap:18px;align-items:center;flex-wrap:wrap;margin-bottom:12px}#sjt .hero .av{width:150px;height:150px;font-size:3rem}"
+"#sjt .box{border:2px solid var(--line);border-radius:20px;background:var(--card);padding:16px;margin:12px 0}"
+"#sjt .bt{display:inline-block;padding:10px 16px;margin:4px 4px 4px 0;border:0;border-radius:14px;background:#17215E;color:#fff;font-weight:700;cursor:pointer;box-shadow:0 4px 0 #0c1440}"
+"#sjt .bt.g2{background:#D4A22A;box-shadow:0 4px 0 #94701a}#sjt .bt.lt{background:var(--line);color:var(--fg,#111);box-shadow:0 4px 0 #bbb}"
+"#sjt label{display:block;margin:8px 0 3px;font-weight:600}#sjt input,#sjt textarea,#sjt select{width:100%;box-sizing:border-box;padding:10px;border:2px solid var(--line);border-radius:12px;font:inherit;background:var(--card);color:inherit}"
+"#sjt .ph{width:100%;aspect-ratio:16/9;border:0;border-radius:16px}#sjt .hid{opacity:.55}";
var esc=function(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
var ini=function(n){return esc(String(n||"?").trim().charAt(0));};
var cache=null;
function load(){return window.sjhLoad?window.sjhLoad():Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-firestore.js")]).then(function(r){var a=r[0].getApp(),au=r[1].getAuth(a);return au.authStateReady().then(function(){return{db:r[2].getFirestore(a),user:au.currentUser,f:r[2]};});});}
function isAdmin(L){if(!L.user)return Promise.resolve(false);return L.f.getDoc(L.f.doc(L.db,"users",L.user.uid)).then(function(s){return !!(s.exists()&&s.data().role==="admin");}).catch(function(){return false;});}
function ytEmbed(u){var m=String(u||"").match(/(?:youtu\.be\/|v=|embed\/)([\w-]{6,})/);return m?"https://www.youtube.com/embed/"+m[1]:"";}
function toList(v){return String(v||"").split(/\s*[,|]\s*/).filter(Boolean);}
// ছবি ছোট করে (≤120KB) JPEG data URL বানায় — ফাইল Firestore-এ সংরক্ষণ হয়
function shrink(file){return new Promise(function(res,rej){var fr=new FileReader();fr.onerror=rej;fr.onload=function(){var im=new Image();im.onload=function(){var s=400/Math.max(im.width,im.height),w=Math.min(1,s)*im.width,h=Math.min(1,s)*im.height,c=document.createElement("canvas");c.width=w;c.height=h;c.getContext("2d").drawImage(im,0,0,w,h);var q=.85,url=c.toDataURL("image/jpeg",q);while(url.length>160000&&q>.4){q-=.1;url=c.toDataURL("image/jpeg",q);}res(url);};im.onerror=rej;im.src=fr.result;};fr.readAsDataURL(file);});}
function avatar(t,cls){return t.photo?'<img class="av '+(cls||"")+'" src="'+esc(t.photo)+'" alt="">':'<div class="av '+(cls||"")+'">'+ini(t.name)+'</div>';}

function render(){
  var app=document.getElementById("app");if(!app)return;
  var h=location.hash.split("?")[0];if(h!=="#/teachers")return;
  var id=(new URLSearchParams(location.hash.split("?")[1]||"")).get("id");
  if(!document.getElementById("sjt-css")){var st=document.createElement("style");st.id="sjt-css";st.textContent=CSS;document.head.appendChild(st);}
  if(!document.getElementById("sjt-vis2")){var s2=document.createElement("style");s2.id="sjt-vis2";s2.textContent="#sjt .hero{background:linear-gradient(135deg,#17215E,#1F6F8B);color:#fff;border-radius:26px;padding:22px 18px;margin:12px 0 16px;box-shadow:0 10px 26px rgba(23,33,94,.2);align-items:center}#sjt .hero .av{border:4px solid #fff;box-shadow:0 6px 18px rgba(0,0,0,.25)}#sjt .hero h2{color:#fff}#sjt .hero .sb{color:#FFE58A;opacity:1}#sjt .hero .chip{background:rgba(255,255,255,.18);color:#fff;border-radius:999px;padding:3px 10px;margin:3px 4px 0 0;display:inline-block;font-size:13px}#sjt .g{display:flex!important;overflow-x:auto;gap:14px;scroll-snap-type:x mandatory;scrollbar-width:none;padding:4px 2px 12px}#sjt .g::-webkit-scrollbar{display:none}#sjt .tc{flex:0 0 150px;scroll-snap-align:start}#sjt .box{border-radius:22px;box-shadow:0 8px 20px rgba(23,33,94,.08);border:0}#sjt .lt{border-radius:16px}";document.head.appendChild(s2);}
  if(!document.getElementById("sjt-vis")){var sv=document.createElement("style");sv.id="sjt-vis";sv.textContent="#sjt .tb{background:linear-gradient(135deg,#17215E,#1F6F8B);color:#fff;border-radius:26px;padding:20px 18px;margin:0 0 16px;box-shadow:0 10px 26px rgba(23,33,94,.2)}#sjt .tb h2{margin:0 0 4px;color:#fff;font-size:1.25rem}#sjt .tb p{margin:0;opacity:.9;font-size:14px}#sjt .tc{border-radius:26px!important;overflow:hidden;padding:0 0 14px!important;text-align:center;background:var(--card,#fff);box-shadow:0 10px 24px rgba(23,33,94,.1);border:0!important}#sjt .tc .av{margin:0 auto;width:96px;height:96px;border-radius:50%;border:4px solid #fff;margin-top:-10px;box-shadow:0 6px 16px rgba(0,0,0,.18)}#sjt .tc .nm{font-weight:800;margin-top:10px}#sjt .tc .sb{font-size:13px;padding:0 10px}#sjt .g{display:grid;grid-template-columns:1fr 1fr;gap:14px}@media(min-width:800px){#sjt .g{grid-template-columns:repeat(4,1fr)}}#sjt #tAdd{min-height:48px;border-radius:16px;width:100%;margin:0 0 16px;background:#F4B400;color:#17215E;font-weight:800;border:0}";document.head.appendChild(sv);}
  app.innerHTML='<div id="sjt"><p style="text-align:center;padding:40px">⏳ লোড হচ্ছে…</p></div>';
  var box=document.getElementById("sjt");
  load().then(function(L){return isAdmin(L).then(function(adm){return{L:L,adm:adm};});}).then(function(x){
    if(id)return profile(box,x.L,x.adm,id);
    return list(box,x.L,x.adm);
  }).catch(function(e){box.innerHTML='<p style="color:#b00;padding:12px">ত্রুটি: '+esc(e.message||e)+'</p>';});
}

function list(box,L,adm){
  return L.f.getDocs(L.f.collection(L.db,"teachers")).then(function(snap){
    var arr=[];snap.forEach(function(d){var t=d.data();t.id=d.id;arr.push(t);});
    arr=arr.filter(function(t){return adm||t.active!==false;}).sort(function(a,b){return (a.order||0)-(b.order||0);});
    var html='<div class="tb"><h2>👩‍🏫 আমাদের শিক্ষকগণ</h2><p>আমাদের অভিজ্ঞ শিক্ষকদের সাথে পরিচিত হও</p></div>';
    if(adm)html+='<button class="bt g2" id="tAdd">➕ নতুন শিক্ষক যোগ</button>';
    if(!arr.length)html+='<p class="sb">এখনো কোনো শিক্ষকের তথ্য যোগ করা হয়নি।</p>';
    html+='<div class="g">'+arr.map(function(t){return '<a class="tc '+(t.active===false?"hid":"")+'" href="#/teachers?id='+esc(t.id)+'">'+avatar(t)+'<div class="nm">'+esc(t.name)+'</div><div class="sb">'+esc(toList(t.subjects).join(" · ")||t.title||"")+'</div>'+(t.active===false?'<span class="sb">(আড়াল করা)</span>':'')+'</a>';}).join("")+'</div>';
    box.innerHTML=html;
    var b=document.getElementById("tAdd");if(b)b.onclick=function(){form(box,L,null);};
  });
}

function profile(box,L,adm,id){
  return L.f.getDoc(L.f.doc(L.db,"teachers",id)).then(function(s){
    if(!s.exists()||(!adm&&s.data().active===false)){box.innerHTML='<p style="padding:20px">শিক্ষকের তথ্য পাওয়া যায়নি।</p><a href="#/teachers">← শিক্ষক তালিকা</a>';return;}
    var t=s.data();t.id=s.id;
    var v=ytEmbed(t.video);
    var html='<a href="#/teachers">← শিক্ষক তালিকা</a>'
    +'<div class="box hero">'+avatar(t)+'<div><h2 style="margin:0">'+esc(t.name)+'</h2><div class="sb">'+esc(t.title||"")+'</div><div>'+toList(t.subjects).map(function(x){return '<span class="chip">'+esc(x)+'</span>';}).join("")+'</div></div></div>';
    if(v)html+='<iframe class="ph" src="'+esc(v)+'" allowfullscreen title="পরিচিতি ভিডিও"></iframe>';
    else if(t.video)html+='<a class="bt lt" href="'+esc(t.video)+'" target="_blank" rel="noopener">▶ পরিচিতি ভিডিও</a>';
    if(t.bio)html+='<div class="box"><b>পরিচিতি</b><p>'+esc(t.bio).replace(/\n/g,"<br>")+'</p></div>';
    if(t.education)html+='<div class="box"><b>শিক্ষাগত যোগ্যতা</b><p>'+esc(t.education).replace(/\n/g,"<br>")+'</p></div>';
    if(t.experience)html+='<div class="box"><b>অভিজ্ঞতা</b><p>'+esc(t.experience).replace(/\n/g,"<br>")+'</p></div>';
    if(t.achievements)html+='<div class="box"><b>অর্জন</b><ul>'+String(t.achievements).split(/\n+/).filter(Boolean).map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul></div>';
    if(t.classes)html+='<div class="box"><b>যে ক্লাসে পড়ান</b><p>'+esc(t.classes)+'</p></div>';
    var lk=[];if(/^https:\/\//.test(t.facebook||""))lk.push('<a class="bt lt" href="'+esc(t.facebook)+'" target="_blank" rel="noopener">Facebook</a>');if(/^https:\/\//.test(t.youtube||""))lk.push('<a class="bt lt" href="'+esc(t.youtube)+'" target="_blank" rel="noopener">YouTube</a>');if(lk.length)html+='<div>'+lk.join("")+'</div>';
    if(adm)html+='<div><button class="bt" id="tEd">✏️ এডিট</button><button class="bt lt" id="tHd">'+(t.active===false?"👁 দৃশ্যমান করুন":"🙈 আড়াল করুন")+'</button></div>';
    box.innerHTML=html;
    if(adm){
      document.getElementById("tEd").onclick=function(){form(box,L,t);};
      // তথ্য মোছা হবে না — শুধু আড়াল/দৃশ্যমান হবে
      document.getElementById("tHd").onclick=function(){L.f.updateDoc(L.f.doc(L.db,"teachers",id),{active:t.active===false,updatedAt:Date.now()}).then(function(){profile(box,L,adm,id);});};
    }
  });
}

function form(box,L,t){
  t=t||{};var photo=t.photo||"";
  var opts=SUBJ.map(function(x){return '<option>'+esc(x)+'</option>';}).join("");
  box.innerHTML='<h2>'+(t.id?"শিক্ষকের তথ্য এডিট":"নতুন শিক্ষক যোগ")+'</h2><div class="box">'
  +'<label>নাম *</label><input id="fN" value="'+esc(t.name)+'">'
  +'<label>পদবি (যেমন: সিনিয়র শিক্ষক)</label><input id="fT" value="'+esc(t.title)+'">'
  +'<label>বিষয় (কমা দিয়ে আলাদা করুন, যেমন: ইংরেজি, IELTS)</label><input id="fS" value="'+esc(toList(t.subjects).join(", "))+'" list="sjtSl"><datalist id="sjtSl">'+opts+'</datalist>'
  +'<label>ছবি</label><input id="fP" type="file" accept="image/*"><div id="fPv" style="margin-top:8px">'+(photo?'<img class="av" style="width:96px;height:96px" src="'+esc(photo)+'">':'')+'</div>'
  +'<label>পরিচিতি</label><textarea id="fB" rows="4">'+esc(t.bio)+'</textarea>'
  +'<label>শিক্ষাগত যোগ্যতা</label><textarea id="fE" rows="2">'+esc(t.education)+'</textarea>'
  +'<label>অভিজ্ঞতা</label><textarea id="fX" rows="2">'+esc(t.experience)+'</textarea>'
  +'<label>অর্জন / সাফল্য (প্রতি লাইনে একটি)</label><textarea id="fA" rows="3">'+esc(t.achievements)+'</textarea>'
  +'<label>কোন ক্লাসে পড়ান (যেমন: ক্লাস ৯-১০, HSC)</label><input id="fC" value="'+esc(t.classes)+'">'
  +'<label>ফেসবুক প্রোফাইল লিংক (https://, ঐচ্ছিক)</label><input id="fF" value="'+esc(t.facebook)+'">'
  +'<label>ইউটিউব চ্যানেল লিংক (https://, ঐচ্ছিক)</label><input id="fYT" value="'+esc(t.youtube)+'">'
  +'<label>পরিচিতি ভিডিও লিংক (YouTube, ঐচ্ছিক)</label><input id="fV" value="'+esc(t.video)+'">'
  +'<label>ক্রম (ছোট সংখ্যা আগে দেখাবে)</label><input id="fO" type="number" value="'+esc(t.order||0)+'">'
  +'<div style="margin-top:14px"><button class="bt g2" id="fSave">💾 সংরক্ষণ</button><button class="bt lt" id="fCancel">বাতিল</button></div><p id="fMsg" class="sb"></p></div>';
  document.getElementById("fP").onchange=function(e){var f=e.target.files[0];if(!f)return;shrink(f).then(function(u){photo=u;document.getElementById("fPv").innerHTML='<img class="av" style="width:96px;height:96px" src="'+u+'">';});};
  document.getElementById("fCancel").onclick=function(){t.id?location.hash="#/teachers?id="+t.id:render();};
  document.getElementById("fSave").onclick=function(){
    var name=document.getElementById("fN").value.trim();var msg=document.getElementById("fMsg");
    if(!name){msg.textContent="নাম লিখুন।";return;}
    var id=t.id||("t_"+Date.now().toString(36));
    var data={name:name,title:document.getElementById("fT").value.trim(),subjects:toList(document.getElementById("fS").value),photo:photo,bio:document.getElementById("fB").value.trim(),education:document.getElementById("fE").value.trim(),experience:document.getElementById("fX").value.trim(),achievements:document.getElementById("fA").value.trim(),classes:document.getElementById("fC").value.trim(),facebook:document.getElementById("fF").value.trim(),youtube:document.getElementById("fYT").value.trim(),video:document.getElementById("fV").value.trim(),order:Number(document.getElementById("fO").value)||0,updatedAt:Date.now()};
    if(!t.id){data.active=true;data.createdAt=Date.now();}
    msg.textContent="সংরক্ষণ হচ্ছে…";
    L.f.setDoc(L.f.doc(L.db,"teachers",id),data,{merge:true}).then(function(){location.hash="#/teachers?id="+id;}).catch(function(e){msg.textContent="ব্যর্থ: "+(e.message||e);});
  };
}

addEventListener("hashchange",function(){setTimeout(render,80);});
if(document.readyState==="loading")addEventListener("DOMContentLoaded",function(){setTimeout(render,200);});else setTimeout(render,200);
})();
