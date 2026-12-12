import {cfg} from "./firebase-config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendEmailVerification,sendPasswordResetEmail,updateProfile} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,addDoc,updateDoc,deleteDoc,collection,getDocs,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $=s=>document.querySelector(s), app=$("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LV={class5:["ক্লাস ৫","Class 5"],class6:["ক্লাস ৬","Class 6"],class7:["ক্লাস ৭","Class 7"],class8:["ক্লাস ৮","Class 8"],class9_10:["ক্লাস ৯–১০","Class 9–10"],hsc:["HSC","HSC"],admission:["অ্যাডমিশন","Admission"],ielts:["IELTS","IELTS"],skill:["স্কিল ডেভেলপমেন্ট","Skill Development"]};
const GR={all:["সবার জন্য","All groups"],sci:["বিজ্ঞান","Science"],com:["ব্যবসায় শিক্ষা","Business Studies"],art:["মানবিক","Humanities"]};
// status: live = তৈরি ও চালু করা যায়; soon = পরের ধাপে তৈরি হবে; paid = টাকা/API লাগবে (আপাতত পেন্ডিং)
const FEATURES=[["courses","কোর্স ও লেসন","Courses & Lessons","live"],["exams","MCQ/CQ পরীক্ষা","MCQ/CQ Exams","soon"],["assignments","অ্যাসাইনমেন্ট","Assignments","soon"],["feed","নিউজ ফিড","News Feed","soon"],["blog","ব্লগ","Blog","soon"],["certificates","সার্টিফিকেট","Certificates","soon"],["parent","অভিভাবক ড্যাশবোর্ড","Parent Dashboard","soon"],["ai","AI টিউটর","AI Tutor","paid"],["ai_voice","AI ভয়েস","AI Voice","paid"],["live_class","লাইভ ক্লাস","Live Class","paid"],["payment","পেমেন্ট ও সাবস্ক্রিপশন","Payment & Subscription","paid"],["sms","SMS OTP","SMS OTP","paid"],["ads","বিজ্ঞাপন","Advertising","paid"]];
const T={bn:{home:"হোম",courses:"কোর্স",admin:"অ্যাডমিন",login:"লগইন",reg:"রেজিস্ট্রেশন",out:"লগআউট",tag:"শিখুন • অনুশীলন করুন • এগিয়ে যান • সফল হোন",intro:"ক্লাস ৫ থেকে HSC, অ্যাডমিশন, IELTS ও স্কিল ডেভেলপমেন্ট — এক জায়গায়।",name:"নাম",email:"ইমেইল",pass:"পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)",forgot:"পাসওয়ার্ড ভুলে গেছেন?",verify:"আপনার ইমেইল এখনো ভেরিফাই হয়নি। ইনবক্সের লিংকে চাপ দিয়ে ভেরিফাই করে আবার লগইন করুন।",sent:"ইমেইল পাঠানো হয়েছে। ইনবক্স ও স্প্যাম ফোল্ডার দেখুন।",none:"এখনো কোনো কোর্স যোগ হয়নি।",off:"এই সেকশন আপাতত বন্ধ আছে।",setup:"সাইট সেটআপ বাকি আছে। SETUP-bn.md ফাইল অনুসরণ করে firebase-config.js পূরণ করুন।",need:"কোর্স দেখতে লগইন করে ইমেইল ভেরিফাই করুন।",noadm:"এই পেজ শুধু অ্যাডমিনের জন্য।",addc:"নতুন কোর্স যোগ",title:"কোর্সের নাম",level:"ধাপ",desc:"বর্ণনা",yt:"YouTube লিংক (ঐচ্ছিক)",pdf:"PDF লিংক https:// (ঐচ্ছিক)",save:"কোর্স সংরক্ষণ",saved:"সংরক্ষিত হয়েছে।",arch:"আর্কাইভ",rest:"ফিরিয়ে আনুন",feat:"ফিচার নিয়ন্ত্রণ",live:"চালু করা যায়",soon:"শীঘ্রই আসছে",paid:"পেইড — পেন্ডিং",paidnote:"টাকা ও API যুক্ত হলে এই সুইচ চালু হবে। এখন বন্ধ।",hi:"স্বাগতম",ok:"ইমেইল আগেই ভেরিফাই হয়েছে। এখন লগইন করুন।",resend:"ভেরিফিকেশন ইমেইল আবার পাঠান",phone:"মোবাইল নাম্বার (ঐচ্ছিক)",badph:"মোবাইল নাম্বার সঠিক নয় (যেমন 01712345678)।",smslogin:"মোবাইল নাম্বার + SMS OTP দিয়ে লগইন",smsnote:"SMS সার্ভিস পেইড। টাকা ও কনফিগ যুক্ত হলে অ্যাডমিন থেকে চালু হবে। এখন বন্ধ।",del:"স্থায়ীভাবে মুছুন",delq:"এই কোর্স স্থায়ীভাবে মুছে যাবে, আর ফেরানো যাবে না। মুছবেন?",delhint:"আগে আর্কাইভ করুন, তারপর মোছা যাবে।",group:"বিভাগ (বিজ্ঞান/ব্যবসায়/মানবিক)",all:"সব"},
en:{home:"Home",courses:"Courses",admin:"Admin",login:"Log in",reg:"Register",out:"Log out",tag:"Learn • Practice • Improve • Succeed",intro:"Class 5 to HSC, admission, IELTS and skills — all in one place.",name:"Name",email:"Email",pass:"Password (min 6 characters)",forgot:"Forgot password?",verify:"Your email is not verified yet. Open the link in your inbox, then log in again.",sent:"Email sent. Check inbox and spam.",none:"No courses added yet.",off:"This section is currently off.",setup:"Site setup pending. Follow SETUP-bn.md and fill firebase-config.js.",need:"Log in and verify your email to view courses.",noadm:"Admins only.",addc:"Add new course",title:"Course title",level:"Level",desc:"Description",yt:"YouTube link (optional)",pdf:"PDF link https:// (optional)",save:"Save course",saved:"Saved.",arch:"Archive",rest:"Restore",feat:"Feature control",live:"Can be enabled",soon:"Coming soon",paid:"Paid — pending",paidnote:"This switch unlocks once money and an API are connected. Off for now.",hi:"Welcome",ok:"Email already verified. Please log in.",resend:"Resend verification email",phone:"Mobile number (optional)",badph:"Invalid mobile number (e.g. 01712345678).",smslogin:"Log in with mobile number + SMS OTP",smsnote:"SMS service is paid. It will be enabled from Admin once money and config are added. Off for now.",del:"Delete permanently",delq:"This course will be deleted permanently and cannot be restored. Delete?",delhint:"Archive first, then it can be deleted.",group:"Group (Science/Business/Humanities)",all:"All"}};
const S={user:null,role:"student",lang:localStorage.sjLang||"bn",flags:{}};
const t=k=>T[S.lang][k]||k, L=o=>o[S.lang==="bn"?0:1];
document.documentElement.dataset.theme=localStorage.sjTheme||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light");
const configured=!String(cfg.apiKey).startsWith("PASTE");
let auth,db;
if(configured){const a=initializeApp(cfg);auth=getAuth(a);db=getFirestore(a);}

function nav(){$("#lang").textContent=S.lang==="bn"?"EN":"বাং";
 $("#nav").innerHTML=`<a href="#/">${t("home")}</a><a href="#/courses">${t("courses")}</a>`+(S.role==="admin"?`<a href="#/admin">${t("admin")}</a>`:"")+(S.user?`<a href="#/out">${t("out")}</a>`:`<a href="#/login">${t("login")}</a><a href="#/reg">${t("reg")}</a>`);}
const msg=(m,e)=>`<div class="msg ${e?"err":""}">${esc(m)}</div>`;
const yid=u=>(String(u||"").match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)||[])[1];

async function route(){nav();const r=(location.hash||"#/").slice(2).split("?")[0];
 if(!configured){app.innerHTML=msg(t("setup"),1);return;}
 if(r==="out"){await signOut(auth);location.hash="#/";return;}
 ({"":home,login:()=>form(0),reg:()=>form(1),courses,admin}[r]||home)();}

function home(){app.innerHTML=`<section class="hero"><h1>Study Jatra · স্টাডি যাত্রা</h1><p>${t("intro")}</p><p><b>${t("tag")}</b></p>
 <a class="btn" href="#/courses">${t("courses")}</a>${S.user?"":`<a class="btn" href="#/reg">${t("reg")}</a>`}</section>
 <div class="grid">${Object.entries(LV).map(([k,v])=>`<a class="card" style="text-decoration:none;color:inherit" href="#/courses?level=${k}"><b>${esc(L(v))}</b></a>`).join("")}</div>`;}

function form(isReg){app.innerHTML=`<div class="card"><h1>${t(isReg?"reg":"login")}</h1><div id="m"></div>
 ${isReg?`<label>${t("name")}</label><input id="n" autocomplete="name">`:""}
 <label>${t("email")}</label><input id="e" type="email" autocomplete="email">
 ${isReg?`<label>${t("phone")}</label><input id="ph" type="tel" inputmode="tel" autocomplete="tel">`:""}
 <label>${t("pass")}</label><input id="p" type="password" autocomplete="${isReg?"new":"current"}-password">
 <p><button id="go">${t(isReg?"reg":"login")}</button> ${isReg?"":`<button class="alt" id="fg">${t("forgot")}</button> <button class="alt" id="rs">${t("resend")}</button>`}</p></div>
 ${isReg?"":`<div class="card"><b>${t("smslogin")}</b> <span class="badge paid">${t("paid")}</span><p class="mut">${t("smsnote")}</p><input disabled placeholder="01XXXXXXXXX"><p><button disabled>OTP</button></p></div>`}`;
 const m=x=>$("#m").innerHTML=x, v=i=>$(i).value.trim();
 $("#go").onclick=async()=>{try{
  if(isReg){const ph=v("#ph").replace(/[\s-]/g,"");if(ph&&!/^(\+?88)?01[3-9]\d{8}$/.test(ph)){m(msg(t("badph"),1));return;}
   const c=await createUserWithEmailAndPassword(auth,v("#e"),$("#p").value);
   await updateProfile(c.user,{displayName:v("#n")});
   await setDoc(doc(db,"users",c.user.uid),{name:v("#n"),email:v("#e"),phone:ph,role:"student",createdAt:serverTimestamp()});
   await sendEmailVerification(c.user);await signOut(auth);m(msg(t("sent")));}
  else{const c=await signInWithEmailAndPassword(auth,v("#e"),$("#p").value);
   if(!c.user.emailVerified){await signOut(auth);m(msg(t("verify"),1));}else location.hash="#/courses";}
 }catch(x){m(msg(x.code||x.message,1));}};
 if(!isReg)$("#rs").onclick=async()=>{try{const c=await signInWithEmailAndPassword(auth,v("#e"),$("#p").value);const vv=c.user.emailVerified;if(!vv)await sendEmailVerification(c.user);await signOut(auth);$("#m").innerHTML=msg(vv?t("ok"):t("sent"));}catch(x){$("#m").innerHTML=msg(x.code,1);}};
 if(!isReg)$("#fg").onclick=async()=>{try{await sendPasswordResetEmail(auth,v("#e"));$("#m").innerHTML=msg(t("sent"));}catch(x){$("#m").innerHTML=msg(x.code,1);}};}

async function courses(){if(S.flags.courses===false){app.innerHTML=msg(t("off"));return;}
 if(!S.user||!S.user.emailVerified){app.innerHTML=msg(t("need"));return;}
 const q=new URLSearchParams(location.hash.split("?")[1]||"");let lv=q.get("level")||"",gr=q.get("group")||"";if(!LV[lv])lv="";if(!GR[gr])gr="";
 const s=await getDocs(collection(db,"courses"));const list=s.docs.map(d=>d.data()).filter(c=>!c.archived&&(!lv||c.level===lv)&&(!gr||!c.group||c.group==="all"||c.group===gr)).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
 app.innerHTML=`<h1>${t("courses")}</h1><div class="card"><label>${t("level")}</label><select id="fl"><option value="">${t("all")}</option>${Object.entries(LV).map(([k,v])=>`<option value="${k}" ${k===lv?"selected":""}>${esc(L(v))}</option>`).join("")}</select><label>${t("group")}</label><select id="fg2"><option value="">${t("all")}</option>${Object.entries(GR).filter(([k])=>k!=="all").map(([k,v])=>`<option value="${k}" ${k===gr?"selected":""}>${esc(L(v))}</option>`).join("")}</select></div>`+(list.length?list.map(c=>{const y=yid(c.youtube);return `<div class="card"><span class="badge">${esc(L(LV[c.level]||["",""]))}</span>${c.group&&c.group!=="all"?` <span class="badge">${esc(L(GR[c.group]||GR.all))}</span>`:""}<h2>${esc(c.title)}</h2><p>${esc(c.desc)}</p>
 ${y?`<iframe src="https://www.youtube-nocookie.com/embed/${y}" allowfullscreen loading="lazy" title="${esc(c.title)}"></iframe>`:""}
 ${/^https:\/\//.test(c.pdf||"")?`<p><a class="btn" href="${esc(c.pdf)}" target="_blank" rel="noopener noreferrer">PDF</a></p>`:""}</div>`}).join(""):msg(t("none")));
 const go=()=>{location.hash="#/courses?level="+$("#fl").value+"&group="+$("#fg2").value};$("#fl").onchange=go;$("#fg2").onchange=go;}

async function admin(){if(S.role!=="admin"){app.innerHTML=msg(t("noadm"),1);return;}
 const s=await getDocs(collection(db,"courses"));
 app.innerHTML=`<h1>${t("admin")}</h1><div class="card"><h2>${t("addc")}</h2><div id="m"></div>
 <label>${t("title")}</label><input id="ct"><label>${t("level")}</label><select id="cl">${Object.entries(LV).map(([k,v])=>`<option value="${k}">${esc(L(v))}</option>`).join("")}</select>
 <label>${t("group")}</label><select id="cg">${Object.entries(GR).map(([k,v])=>`<option value="${k}">${esc(L(v))}</option>`).join("")}</select>
 <label>${t("desc")}</label><textarea id="cd" rows="3"></textarea><label>${t("yt")}</label><input id="cy"><label>${t("pdf")}</label><input id="cp">
 <p><button id="sv">${t("save")}</button></p></div>
 <div class="card"><h2>${t("courses")}</h2><p class="mut">${t("delhint")}</p>${s.docs.map(d=>{const c=d.data();return `<div class="row"><span>${esc(c.title)} <span class="badge">${esc(L(LV[c.level]||["",""]))}</span></span><button class="alt" data-id="${d.id}" data-a="${c.archived?0:1}">${t(c.archived?"rest":"arch")}</button>${c.archived?` <button class="alt" data-del="${d.id}">${t("del")}</button>`:""}</div>`}).join("")||msg(t("none"))}</div>
 <div class="card"><h2>${t("feat")}</h2>${FEATURES.map(([k,bn,en,st])=>`<div class="row"><span>${esc(S.lang==="bn"?bn:en)} <span class="badge ${st==="paid"?"paid":""}">${t(st)}</span>${st==="paid"?`<br><small class="mut">${t("paidnote")}</small>`:""}</span>
 <input type="checkbox" style="width:auto" data-f="${k}" ${st==="live"?"":"disabled"} ${S.flags[k]!==false&&st==="live"?"checked":""}></div>`).join("")}</div>`;
 $("#sv").onclick=async()=>{const ti=$("#ct").value.trim();if(!ti)return;const pf=$("#cp").value.trim();
  await addDoc(collection(db,"courses"),{title:ti,level:$("#cl").value,group:$("#cg").value,desc:$("#cd").value.trim(),youtube:$("#cy").value.trim(),pdf:/^https:\/\//.test(pf)?pf:"",archived:false,createdAt:serverTimestamp()});
  $("#m").innerHTML=msg(t("saved"));admin();};
 app.querySelectorAll("[data-id]").forEach(b=>b.onclick=async()=>{await updateDoc(doc(db,"courses",b.dataset.id),{archived:b.dataset.a==="1"});admin();});
 app.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{if(!confirm(t("delq")))return;await deleteDoc(doc(db,"courses",b.dataset.del));admin();});
 app.querySelectorAll("[data-f]").forEach(c=>c.onchange=async()=>{S.flags[c.dataset.f]=c.checked;await setDoc(doc(db,"settings","features"),{[c.dataset.f]:c.checked},{merge:true});});}

$("#lang").onclick=()=>{S.lang=S.lang==="bn"?"en":"bn";localStorage.sjLang=S.lang;route();};
$("#theme").onclick=()=>{const d=document.documentElement;d.dataset.theme=d.dataset.theme==="dark"?"light":"dark";localStorage.sjTheme=d.dataset.theme;};
addEventListener("hashchange",route);
if(configured){try{const f=await getDoc(doc(db,"settings","features"));S.flags=f.exists()?f.data():{};}catch{}
 onAuthStateChanged(auth,async u=>{S.user=u;S.role="student";if(u){try{const d=await getDoc(doc(db,"users",u.uid));if(d.exists())S.role=d.data().role;}catch{}}route();});}
else route();
