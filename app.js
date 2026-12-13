import {cfg} from "./firebase-config.js";
import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendEmailVerification,sendPasswordResetEmail,updateProfile} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFirestore,doc,getDoc,setDoc,addDoc,updateDoc,deleteDoc,query,where,collection,getDocs,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $=s=>document.querySelector(s), app=$("#app");
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LV={class5:["🎒 ক্লাস ৫","🎒 Class 5"],class6:["📒 ক্লাস ৬","📒 Class 6"],class7:["📐 ক্লাস ৭","📐 Class 7"],class8:["🔭 ক্লাস ৮","🔭 Class 8"],class9_10:["📖 ক্লাস ৯–১০","📖 Class 9–10"],hsc:["🎓 HSC","🎓 HSC"],admission:["🏛️ অ্যাডমিশন","🏛️ Admission"],ielts:["🌍 IELTS","🌍 IELTS"],skill:["💻 স্কিল ডেভেলপমেন্ট","💻 Skill Development"]};
const GR={all:["🌈 সবার জন্য","🌈 All groups"],sci:["🔬 বিজ্ঞান","🔬 Science"],com:["💼 ব্যবসায় শিক্ষা","💼 Business Studies"],art:["🎨 মানবিক","🎨 Humanities"]};
const MID=["বাংলা","English","গণিত","বিজ্ঞান","বাংলাদেশ ও বিশ্বপরিচয়","ICT","ধর্ম ও নৈতিক শিক্ষা","কর্ম ও জীবনমুখী শিক্ষা"];
const SC=["পদার্থবিজ্ঞান","রসায়ন","জীববিজ্ঞান","উচ্চতর গণিত"],CM=["হিসাববিজ্ঞান","ব্যবসায় সংগঠন ও ব্যবস্থাপনা","ফিন্যান্স ও ব্যাংকিং","ব্যবসায় উদ্যোগ"];
const SUB={class5:{all:["বাংলা","English","গণিত","প্রাথমিক বিজ্ঞান","বাংলাদেশ ও বিশ্বপরিচয়","ধর্ম ও নৈতিক শিক্ষা"]},class6:{all:MID},class7:{all:MID},class8:{all:MID},
class9_10:{all:["বাংলা","English","গণিত","ICT","ধর্ম ও নৈতিক শিক্ষা"],sci:SC,com:CM,art:["বাংলাদেশ ও বিশ্বপরিচয়","ভূগোল ও পরিবেশ","পৌরনীতি ও নাগরিকতা","অর্থনীতি","ইতিহাস"]},
hsc:{all:["বাংলা","English","ICT"],sci:SC,com:[...CM,"উৎপাদন ব্যবস্থাপনা ও বিপণন"],art:["ইতিহাস","পৌরনীতি ও সুশাসন","অর্থনীতি","সমাজবিজ্ঞান","যুক্তিবিদ্যা","ভূগোল","ইসলামের ইতিহাস ও সংস্কৃতি"]},
admission:{all:["বাংলা","English","গণিত","সাধারণ জ্ঞান (GK)"],sci:SC,com:CM,art:["ইতিহাস","অর্থনীতি","সমাজবিজ্ঞান","রাষ্ট্রবিজ্ঞান"]},
ielts:{all:["Listening","Reading","Writing","Speaking","Vocabulary","Grammar"]},skill:{all:["Programming","Graphic Design","Freelancing","Spoken English","Microsoft Office","Digital Marketing"]}};
const HASG=["class9_10","hsc","admission"];
const subs=(l,g)=>{if(S.subs&&S.subs.length)return S.subs.filter(x=>!x.archived&&x.level===l&&(x.group==="all"||(g&&g!=="all"&&x.group===g))).sort((a,b)=>(a.order||0)-(b.order||0)).map(x=>x.name);const o=SUB[l]||{};return[...(o.all||[]),...(g&&g!=="all"?o[g]||[]:[])]};
// status: live = তৈরি ও চালু করা যায়; soon = পরের ধাপে তৈরি হবে; paid = টাকা/API লাগবে (আপাতত পেন্ডিং)
const FEATURES=[["courses","কোর্স ও লেসন","Courses & Lessons","live"],["exams","MCQ পরীক্ষা (CQ পরে)","MCQ Exams (CQ later)","live"],["assignments","অ্যাসাইনমেন্ট ও CQ","Assignments & CQ","live"],["feed","নিউজ ফিড","News Feed","soon"],["blog","ব্লগ","Blog","soon"],["certificates","সার্টিফিকেট","Certificates","soon"],["parent","অভিভাবক ড্যাশবোর্ড","Parent Dashboard","soon"],["ai","AI টিউটর","AI Tutor","paid"],["ai_voice","AI ভয়েস","AI Voice","paid"],["live_class","লাইভ ক্লাস","Live Class","paid"],["payment","পেমেন্ট ও সাবস্ক্রিপশন","Payment & Subscription","paid"],["sms","SMS OTP","SMS OTP","paid"],["ads","বিজ্ঞাপন","Advertising","paid"]];
const T={bn:{home:"🏠 হোম",courses:"📚 কোর্স",admin:"🛠️ অ্যাডমিন",login:"🔑 লগইন",reg:"📝 রেজিস্ট্রেশন",out:"🚪 লগআউট",tag:"শিখুন • অনুশীলন করুন • এগিয়ে যান • সফল হোন",intro:"ক্লাস ৫ থেকে HSC, অ্যাডমিশন, IELTS ও স্কিল ডেভেলপমেন্ট — এক জায়গায়।",name:"নাম",email:"ইমেইল",pass:"পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)",forgot:"পাসওয়ার্ড ভুলে গেছেন?",verify:"আপনার ইমেইল এখনো ভেরিফাই হয়নি। ইনবক্সের লিংকে চাপ দিয়ে ভেরিফাই করে আবার লগইন করুন।",sent:"ইমেইল পাঠানো হয়েছে। ইনবক্স ও স্প্যাম ফোল্ডার দেখুন।",none:"এখনো কোনো কোর্স যোগ হয়নি।",off:"এই সেকশন আপাতত বন্ধ আছে।",setup:"সাইট সেটআপ বাকি আছে। SETUP-bn.md ফাইল অনুসরণ করে firebase-config.js পূরণ করুন।",need:"কোর্স দেখতে লগইন করে ইমেইল ভেরিফাই করুন।",noadm:"এই পেজ শুধু অ্যাডমিনের জন্য।",addc:"নতুন কোর্স যোগ",title:"কোর্সের নাম",level:"ধাপ",desc:"বর্ণনা",yt:"YouTube লিংক (ঐচ্ছিক)",pdf:"PDF লিংক https:// (ঐচ্ছিক)",save:"কোর্স সংরক্ষণ",saved:"সংরক্ষিত হয়েছে।",arch:"আর্কাইভ",rest:"ফিরিয়ে আনুন",feat:"ফিচার নিয়ন্ত্রণ",live:"চালু করা যায়",soon:"শীঘ্রই আসছে",paid:"পেইড — পেন্ডিং",paidnote:"টাকা ও API যুক্ত হলে এই সুইচ চালু হবে। এখন বন্ধ।",hi:"স্বাগতম",ok:"ইমেইল আগেই ভেরিফাই হয়েছে। এখন লগইন করুন।",resend:"ভেরিফিকেশন ইমেইল আবার পাঠান",phone:"মোবাইল নাম্বার (ঐচ্ছিক)",badph:"মোবাইল নাম্বার সঠিক নয় (যেমন 01712345678)।",smslogin:"মোবাইল নাম্বার + SMS OTP দিয়ে লগইন",smsnote:"SMS সার্ভিস পেইড। টাকা ও কনফিগ যুক্ত হলে অ্যাডমিন থেকে চালু হবে। এখন বন্ধ।",del:"স্থায়ীভাবে মুছুন",delq:"এই কোর্স স্থায়ীভাবে মুছে যাবে, আর ফেরানো যাবে না। মুছবেন?",delhint:"আগে আর্কাইভ করুন, তারপর মোছা যাবে।",group:"বিভাগ (বিজ্ঞান/ব্যবসায়/মানবিক)",all:"সব",edit:"এডিট",upd:"আপডেট করুন",cancel:"বাতিল",year:"বছর",lessons:"ক্লাসগুলো",addl:"নতুন ক্লাস যোগ",no:"ক্লাস নম্বর",topic:"টপিক",note:"নোট (ঐচ্ছিক)",cls:"ক্লাস",nol:"এই কোর্সে এখনো ক্লাস যোগ হয়নি।",open:"ক্লাসগুলো দেখুন",delq2:"এটি স্থায়ীভাবে মুছে যাবে, ফেরানো যাবে না। মুছবেন?",teacher:"শিক্ষকের নাম",my:"আমার কোর্স",enroll:"ইনরোল করুন",enrolled:"ইনরোল করা আছে ✓",noen:"এখনো কোনো কোর্সে ইনরোল করা হয়নি।",subject:"বিষয়",thumbl:"থাম্বনেইল ছবির লিংক https:// (ঐচ্ছিক; না দিলে ইউটিউব ভিডিও থেকে নেবে)",yes:"হ্যাঁ, মুছুন",chapter:"অধ্যায়/টপিক গ্রুপ (যেমন Noun)",pkg:"পূর্ণ প্যাকেজ",single:"একক বিষয়",othersub:"অন্য বিষয় (কমা দিয়ে লিখুন)",subjmgmt:"বিষয় ব্যবস্থাপনা",seed:"ডিফল্ট বিষয়তালিকা যোগ করুন",sname:"বিষয়ের নাম",addS:"নতুন বিষয় যোগ",seedhint:"প্রচলিত বিষয়তালিকা (শুরুর জন্য)। যোগ করার পর সব এডিট, আর্কাইভ বা মোছা যাবে। আগে থেকে থাকা বিষয় আবার যোগ হবে না।",exams:"📝 পরীক্ষা",examadd:"নতুন পরীক্ষা যোগ",exmgmt:"পরীক্ষা ব্যবস্থাপনা",dur:"সময় (মিনিট)",qs:"প্রশ্নগুলো (নিচের ফরম্যাটে)",qfmt:"ফরম্যাট (প্রতিটি প্রশ্নের মাঝে ফাঁকা লাইন):\nপ্রশ্ন?\nক) প্রথম অপশন\nখ) দ্বিতীয় অপশন\nগ) তৃতীয় অপশন\nঘ) চতুর্থ অপশন\nউত্তর: খ\nব্যাখ্যা: (ঐচ্ছিক)",badq:"এই নম্বরের প্রশ্নে সমস্যা আছে (প্রশ্ন, কমপক্ষে ২টি অপশন ও সঠিক উত্তর লাগবে):",qmax:"প্রশ্ন সর্বোচ্চ ১৫০টি দেওয়া যাবে।",noexam:"এখনো কোনো পরীক্ষা যোগ হয়নি।",min:"মিনিট",start:"শুরু করুন",submit:"জমা দিন",left:"সময় বাকি",results:"📊 আমার ফলাফল",nores:"এখনো কোনো পরীক্ষা দেননি।",examrule:"সময় শেষ হলে নিজে থেকে জমা হবে। ফল আপনার ফলাফলে জমা থাকবে।",notsaved:"ফল সংরক্ষণ করা যায়নি। অ্যাডমিনকে জানান।",study:"⏱️ স্টাডি টাইমার",studyhelp:"পড়া শুরুর আগে 'শুরু করো' চাপো, পড়া শেষ হলে 'থামাও' চাপো। প্রতিদিনের পড়ার সময় এখানে জমা হবে।",startb:"শুরু করো",stopb:"থামাও ও জমা দাও",today:"🎯 আজকের পড়া",goal:"দৈনিক লক্ষ্য (মিনিট)",streak:"🔥 টানা পড়ার দিন",days:"দিন",week:"📅 গত ৭ দিন (মিনিট)",tooshort:"কমপক্ষে ১ মিনিট পড়লে জমা হয়।",whatdo:"🎯 তুমি কী করতে চাও?",whichlvl:"🎓 তুমি কোন ধাপে পড়ো?",imgs:"ছবি ব্যবস্থাপনা",banner:"হোম ব্যানার ছবির লিংক (https://)",lvimg:"🎓 ধাপের ছবি",grimg:"🧭 বিভাগের ছবি",img:"ছবির লিংক (https://, ঐচ্ছিক)",imghelp:"ছবি GitHub-এ আপলোড করে লিংক বসান, যেমন: https://studyjatra.github.io/Study-Jatra-/banner.jpg (ছবির নাম ইংরেজি অক্ষর ও ড্যাশে লিখুন, ফাঁকা নয়)।",f1:"ক্লাস দেখে ধাপে ধাপে শেখো",f2:"প্রশ্নের উত্তর দিয়ে নিজেকে যাচাই করো",f3:"মন দিয়ে পড়ো, সময় গুনে রাখো",f4:"তোমার ইনরোল করা কোর্স",f5:"আগের পরীক্ষার নম্বর দেখো",profile:"👤 আমার প্রোফাইল",school:"স্কুল/কলেজ (ঐচ্ছিক)",forme:"⭐ আমার জন্য",hello:"হ্যালো",dlmy:"💾 আমার তথ্য ডাউনলোড করো",delreq:"🗑️ অ্যাকাউন্ট মোছার অনুরোধ",delreqq:"অ্যাকাউন্ট মোছার অনুরোধ পাঠাবেন? অনুরোধ জমা থাকবে, অ্যাডমিন যাচাই করে সাধারণত ৩০ দিনের মধ্যে ব্যবস্থা নেবে।",delsent:"অনুরোধ পাঠানো হয়েছে",backup:"💾 ব্যাকআপ",backuph:"সব কোর্স, ক্লাস, বিষয়, পরীক্ষা, ছবির সেটিং ও ছাত্রের তালিকা একটা ফাইলে নামবে। ফাইলে ছাত্রদের ইমেইল ও ফোন থাকে, তাই নিরাপদ জায়গায় রাখুন, কাউকে দেবেন না।",backupb:"ব্যাকআপ ডাউনলোড করুন",students:"👥 ছাত্র তালিকা",badphone:"মোবাইল নাম্বার সঠিক নয় (যেমন 01712345678)।",bell:"🔔 নোটিশ",nb:"📢 নোটিশ বোর্ড",nadd:"নতুন নোটিশ",nbody:"নোটিশের লেখা",nmgmt:"নোটিশ ব্যবস্থাপনা",nonotice:"এখনো কোনো নোটিশ নেই।",asg:"📝 অ্যাসাইনমেন্ট",asgadd:"নতুন অ্যাসাইনমেন্ট / CQ",asgmgmt:"অ্যাসাইনমেন্ট ও CQ ব্যবস্থাপনা",kind:"ধরন",cq:"✍️ CQ (লিখিত)",hw:"📘 হোমওয়ার্ক",question:"প্রশ্ন / নির্দেশনা",marks:"পূর্ণমান",deadline:"শেষ তারিখ (YYYY-MM-DD, ঐচ্ছিক)",yourans:"তোমার উত্তর (লেখো)",photos:"খাতার ছবি (সর্বোচ্চ ৩টি)",submitb:"📤 জমা দাও",submitted:"✅ জমা হয়েছে। নম্বর দেওয়ার আগে চাইলে আবার জমা দিতে পারো।",graded:"🏆 তোমার নম্বর",feedback:"শিক্ষকের মন্তব্য",late:"শেষ তারিখ পার হয়ে গেছে।",toobig:"ছবিগুলো খুব বড়। কম বা ছোট ছবি দাও।",noasg:"এখনো কোনো অ্যাসাইনমেন্ট নেই।",subs:"📥 জমা",nosubs:"এখনো কেউ জমা দেয়নি।",gradeb:"নম্বর দিন",restore:"♻️ ব্যাকআপ ফেরত আনা",restoreh:"আগে নামানো ব্যাকআপ ফাইল বেছে নিন। বিদ্যমান ডেটা মুছবে না, ফাইলের তথ্য যোগ হবে বা একই আইডির তথ্য ফাইলের তথ্য দিয়ে বদলাবে। ছাত্রের অ্যাকাউন্ট এবং ব্যক্তিগত ফল, টাইমার ও জমা দেওয়া উত্তর এতে ফেরত আসবে না।",pickfile:"ব্যাকআপ ফাইল",badfile:"এটা সঠিক Study Jatra ব্যাকআপ ফাইল নয়।",restoreb:"ফেরত আনুন",restoreq:"ফাইলের ডেটা সাইটে ফেরত আনবেন? একই আইডির তথ্য ফাইলের তথ্য দিয়ে বদলে যাবে।",restoreyes:"হ্যাঁ, ফেরত আনুন",pickph:"ছবি বেছে নিন (ফোন থেকে)",rmph:"ছবি সরান",rightans:"সঠিক উত্তর",yours:"আপনার উত্তর",skip:"দেননি",again:"আবার দিন"},
en:{home:"🏠 Home",courses:"📚 Courses",admin:"🛠️ Admin",login:"🔑 Log in",reg:"📝 Register",out:"🚪 Log out",tag:"Learn • Practice • Improve • Succeed",intro:"Class 5 to HSC, admission, IELTS and skills — all in one place.",name:"Name",email:"Email",pass:"Password (min 6 characters)",forgot:"Forgot password?",verify:"Your email is not verified yet. Open the link in your inbox, then log in again.",sent:"Email sent. Check inbox and spam.",none:"No courses added yet.",off:"This section is currently off.",setup:"Site setup pending. Follow SETUP-bn.md and fill firebase-config.js.",need:"Log in and verify your email to view courses.",noadm:"Admins only.",addc:"Add new course",title:"Course title",level:"Level",desc:"Description",yt:"YouTube link (optional)",pdf:"PDF link https:// (optional)",save:"Save course",saved:"Saved.",arch:"Archive",rest:"Restore",feat:"Feature control",live:"Can be enabled",soon:"Coming soon",paid:"Paid — pending",paidnote:"This switch unlocks once money and an API are connected. Off for now.",hi:"Welcome",ok:"Email already verified. Please log in.",resend:"Resend verification email",phone:"Mobile number (optional)",badph:"Invalid mobile number (e.g. 01712345678).",smslogin:"Log in with mobile number + SMS OTP",smsnote:"SMS service is paid. It will be enabled from Admin once money and config are added. Off for now.",del:"Delete permanently",delq:"This course will be deleted permanently and cannot be restored. Delete?",delhint:"Archive first, then it can be deleted.",group:"Group (Science/Business/Humanities)",all:"All",edit:"Edit",upd:"Update",cancel:"Cancel",year:"Year",lessons:"Classes",addl:"Add new class",no:"Class number",topic:"Topic",note:"Note (optional)",cls:"Class",nol:"No classes added to this course yet.",open:"View classes",delq2:"This will be deleted permanently and cannot be restored. Delete?",teacher:"Teacher name",my:"My courses",enroll:"Enroll",enrolled:"Enrolled ✓",noen:"You have not enrolled in any course yet.",subject:"Subject",thumbl:"Thumbnail image link https:// (optional; uses the YouTube video thumbnail if empty)",yes:"Yes, delete",chapter:"Chapter/topic group (e.g. Noun)",pkg:"Full package",single:"Single subject",othersub:"Other subjects (comma separated)",subjmgmt:"Manage subjects",seed:"Add default subject list",sname:"Subject name",addS:"Add new subject",seedhint:"A common subject list to start with. After adding, everything can be edited, archived or deleted. Existing subjects are not added again.",exams:"📝 Exams",examadd:"Add new exam",exmgmt:"Manage exams",dur:"Time (minutes)",qs:"Questions (in the format below)",qfmt:"Format (blank line between questions):\nQuestion?\nA) First option\nB) Second option\nC) Third option\nD) Fourth option\nAns: B\nExplanation: (optional)",badq:"Problem in question number(s) (needs a question, at least 2 options and a correct answer):",qmax:"Maximum 150 questions.",noexam:"No exams added yet.",min:"min",start:"Start",submit:"Submit",left:"Time left",results:"📊 My results",nores:"You have not taken any exam yet.",examrule:"It submits automatically when time ends. Your result is saved.",notsaved:"Result could not be saved. Tell the admin.",study:"⏱️ Study Timer",studyhelp:"Press Start before you study and Stop when you finish. Your daily study time is saved here.",startb:"Start",stopb:"Stop & save",today:"🎯 Today",goal:"Daily goal (minutes)",streak:"🔥 Study streak",days:"days",week:"📅 Last 7 days (minutes)",tooshort:"Study at least 1 minute to save it.",whatdo:"🎯 What do you want to do?",whichlvl:"🎓 Which level are you in?",imgs:"Manage images",banner:"Home banner image link (https://)",lvimg:"🎓 Level images",grimg:"🧭 Group images",img:"Image link (https://, optional)",imghelp:"Upload the image to GitHub and paste its link, e.g. https://studyjatra.github.io/Study-Jatra-/banner.jpg (use English letters and dashes in the file name, no spaces).",f1:"Learn step by step from classes",f2:"Test yourself by answering questions",f3:"Study with focus and track your time",f4:"Courses you have enrolled in",f5:"See your past exam scores",profile:"👤 My profile",school:"School/College (optional)",forme:"⭐ For me",hello:"Hello",dlmy:"💾 Download my data",delreq:"🗑️ Request account deletion",delreqq:"Send an account deletion request? It stays on file and the admin will review it, usually within 30 days.",delsent:"Request sent",backup:"💾 Backup",backuph:"All courses, classes, subjects, exams, image settings and the student list download in one file. It contains students' emails and phone numbers, so keep it safe and do not share it.",backupb:"Download backup",students:"👥 Students",badphone:"Invalid mobile number (e.g. 01712345678).",bell:"🔔 Notices",nb:"📢 Notice board",nadd:"New notice",nbody:"Notice text",nmgmt:"Manage notices",nonotice:"No notices yet.",asg:"📝 Assignments",asgadd:"New assignment / CQ",asgmgmt:"Manage assignments & CQ",kind:"Type",cq:"✍️ CQ (written)",hw:"📘 Homework",question:"Question / instructions",marks:"Full marks",deadline:"Deadline (YYYY-MM-DD, optional)",yourans:"Your answer (write)",photos:"Photos of your notebook (max 3)",submitb:"📤 Submit",submitted:"✅ Submitted. You can resubmit until it is graded.",graded:"🏆 Your marks",feedback:"Teacher's feedback",late:"The deadline has passed.",toobig:"Images are too large. Use fewer or smaller images.",noasg:"No assignments yet.",subs:"📥 Submissions",nosubs:"Nobody has submitted yet.",gradeb:"Give marks",restore:"♻️ Restore backup",restoreh:"Choose a backup file you downloaded earlier. Existing data is not deleted; the file's data is added, or replaces data with the same ID. Student accounts and private results, timer data and submitted answers are not restored.",pickfile:"Backup file",badfile:"This is not a valid Study Jatra backup file.",restoreb:"Restore",restoreq:"Restore the file's data into the site? Data with the same ID will be replaced by the file's data.",restoreyes:"Yes, restore",pickph:"Choose a photo (from your phone)",rmph:"Remove photo",rightans:"Correct answer",yours:"Your answer",skip:"Skipped",again:"Try again"}};
const S={user:null,role:"student",lang:localStorage.sjLang||"bn",flags:{},site:{}};
const t=k=>T[S.lang][k]||k, L=o=>o[S.lang==="bn"?0:1];
document.documentElement.dataset.theme=localStorage.sjTheme||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light");
const configured=!String(cfg.apiKey).startsWith("PASTE");
let auth,db;
if(configured){const a=initializeApp(cfg);auth=getAuth(a);db=getFirestore(a);}

function nav(){$("#lang").textContent=S.lang==="bn"?"EN":"বাং";
 $("#nav").innerHTML=`<a href="#/">${t("home")}</a><a href="#/courses">${t("courses")}</a>`+(S.user?`<a href="#/exams">${t("exams")}</a><a href="#/study">${t("study")}</a><a href="#/assign">${t("asg")}</a><a href="#/notices">${t("bell")}${S.unread?` <span class="badge paid">${S.unread}</span>`:""}</a><a href="#/profile">${t("profile")}</a>`:"")+(S.user?`<a href="#/my">${t("my")}</a>`:"")+(S.role==="admin"?`<a href="#/admin">${t("admin")}</a>`:"")+(S.user?`<a href="#/out">${t("out")}</a>`:`<a href="#/login">${t("login")}</a><a href="#/reg">${t("reg")}</a>`)+(S.user&&S.prof&&okP(S.prof.photo)?`<a href="#/profile"><img src="${esc(S.prof.photo)}" alt="" style="width:30px;height:30px;border-radius:50%;object-fit:cover;display:block"></a>`:"");}
const msg=(m,e)=>`<div class="msg ${e?"err":""}">${esc(m)}</div>`;
const yid=u=>(String(u||"").match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/)||[])[1];

async function route(){nav();const r=(location.hash||"#/").slice(2).split("?")[0];
 if(!configured){app.innerHTML=msg(t("setup"),1);return;}
 if(r==="out"){await signOut(auth);location.hash="#/";return;}
 ({"":home,login:()=>form(0),reg:()=>form(1),courses,course,my,exams,exam,results,study,profile,notices,assign:assigns,assignment,admin}[r]||home)();}

function home(){const si=S.site||{},ft=[["courses","#/courses","f1"],["exams","#/exams","f2"],["study","#/study","f3"],["my","#/my","f4"],["results","#/results","f5"]];
 app.innerHTML=(okH(si.banner)?`<div class="card" style="padding:0;overflow:hidden">${img(si.banner,190)}</div>`:"")+`<section class="hero"><h1>🚀 Study Jatra · স্টাডি যাত্রা</h1><p>${t("intro")}</p><p><b>${t("tag")}</b></p><a class="btn" href="#/courses">${t("courses")}</a>${S.user?"":`<a class="btn" href="#/reg">${t("reg")}</a>`}</section>
 ${S.user&&S.prof&&S.prof.name?`<h2>👋 ${t("hello")}, ${esc(S.prof.name)}</h2>`:""}${S.prof&&LV[S.prof.level]?`<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/courses?level=${S.prof.level}&group=${S.prof.group&&S.prof.group!=="all"?S.prof.group:""}"><b>${t("forme")}</b><p class="mut" style="margin:.3em 0 0">${esc(L(LV[S.prof.level]))}${S.prof.group&&GR[S.prof.group]&&S.prof.group!=="all"?" · "+esc(L(GR[S.prof.group])):""}</p></a>`:""}${(S.notices||[]).filter(mineN).slice(0,2).map(n=>`<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/notices"><b>📢 ${esc(n.title)}</b></a>`).join("")}<h2>${t("whatdo")}</h2><div class="grid">${ft.map(([k,h,f])=>`<a class="card" style="text-decoration:none;color:inherit;margin:0" href="${h}"><b>${t(k)}</b><p class="mut" style="margin:.3em 0 0">${t(f)}</p></a>`).join("")}</div>
 <h2>${t("whichlvl")}</h2><div class="grid">${Object.entries(LV).map(([k,v])=>`<a class="card" style="text-decoration:none;color:inherit;margin:0" href="#/courses?level=${k}">${img(si["lv_"+k],100)}<b>${esc(L(v))}</b><p class="mut" style="margin:.3em 0 0">${esc(L(LVH[k]))}</p></a>`).join("")}</div>`;}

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
 const q=hq();let lv=q.get("level")||"",gr=q.get("group")||"",sb=q.get("sub")||"";if(!LV[lv])lv="";if(!GR[gr]||gr==="all")gr="";
 await loadSubs();const lk=(l,g,x)=>`#/courses?level=${l||""}&group=${g||""}&sub=${encodeURIComponent(x||"")}`;
 const tile=(h,x,im)=>`<a class="card" style="text-decoration:none;color:inherit;margin:0" href="${h}">${img(im,90)}<b>${esc(x)}</b></a>`;
 const list=(await getDocs(collection(db,"courses"))).docs.map(d=>({...d.data(),id:d.id})).filter(c=>!c.archived&&(!lv||c.level===lv)&&(!gr||!c.group||c.group==="all"||c.group===gr)&&(!sb||sbj(c).includes(sb))).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
 let nav="",chips="";
 if(!lv)nav=`<div class="grid">${Object.entries(LV).map(([k,v])=>tile(lk(k),L(v),S.site["lv_"+k])).join("")}</div>`;
 else{nav=`<p><a href="#/courses">${t("courses")}</a> › <b>${esc(L(LV[lv]))}</b>${gr?` › <b>${esc(L(GR[gr]))}</b>`:""}${sb?` › <b>${esc(sb)}</b>`:""}</p>`;
  if(HASG.includes(lv)&&!gr)nav+=`<h2>${t("group")}</h2><div class="grid">${Object.entries(GR).filter(([k])=>k!=="all").map(([k,v])=>tile(lk(lv,k),L(v),S.site["gr_"+k])).join("")}</div>`;
  const sl=subs(lv,gr);if(sl.length&&(gr||!HASG.includes(lv)))chips=`<h2>🧩 ${t("subject")}</h2><div class="chips"><a class="chip ${sb?"":"on"}" href="${lk(lv,gr,"")}">🌟 ${t("all")}</a>${sl.map(x=>`<a class="chip ${x===sb?"on":""}" href="${lk(lv,gr,x)}">${esc(x)}</a>`).join("")}</div>`;}
 app.innerHTML=`<h1>${t("courses")}</h1>${nav}<h2>${t("courses")} (${list.length})</h2>`+(list.length?`<div class="grid">${list.map(c=>`<a class="card" style="text-decoration:none;color:inherit;margin:0" href="#/course?id=${esc(c.id)}">${thumb(c)}<p>${badges(c)}</p><h2 style="margin:.2em 0">${esc(c.title)}</h2>${c.teacher?`<p class="mut">${t("teacher")}: ${esc(c.teacher)}</p>`:""}</a>`).join("")}</div>`:msg(t("none")))+chips;}

async function my(){if(!S.user||!S.user.emailVerified){app.innerHTML=msg(t("need"));return;}
 const e=(await getDocs(collection(db,"users",S.user.uid,"enrollments"))).docs.map(d=>d.data());
 app.innerHTML=`<h1>${t("my")}</h1>`+(e.length?e.map(x=>`<a class="card" style="display:block;text-decoration:none;color:inherit" href="#/course?id=${esc(x.courseId)}"><b>${esc(x.title)}</b></a>`).join(""):msg(t("noen")));}

const hq=()=>new URLSearchParams(location.hash.split("?")[1]||"");
const opts=(o,sel)=>Object.entries(o).map(([k,v])=>`<option value="${k}" ${k===sel?"selected":""}>${esc(L(v))}</option>`).join("");
const ytE=u=>{const y=yid(u);return y?`<iframe src="https://www.youtube-nocookie.com/embed/${y}?rel=0&modestbranding=1&playsinline=1&iv_load_policy=3" allowfullscreen loading="lazy" title="video"></iframe>`:""};
const pdfB=u=>/^https:\/\//.test(u||"")?`<p><a class="btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">PDF</a></p>`:"";
const ask=(m,yl)=>new Promise(res=>{const o=document.createElement("div");o.style.cssText="position:fixed;inset:0;background:#000a;display:flex;align-items:center;justify-content:center;padding:20px;z-index:99";
 const b=document.createElement("div");b.className="card";b.style.cssText="max-width:380px;width:100%;margin:0";
 const p=document.createElement("p");p.textContent=m;p.style.fontWeight="600";
 const y=document.createElement("button"),n=document.createElement("button");y.textContent=yl||t("yes");y.style.background="#c0392b";n.textContent=t("cancel");n.className="alt";n.style.marginRight="8px";
 const d=v=>{o.remove();res(v)};y.onclick=()=>d(true);n.onclick=()=>d(false);o.onclick=e=>{if(e.target===o)d(false)};
 const r=document.createElement("p");r.append(n,y);b.append(p,r);o.append(b);document.body.append(o);});
const okH=u=>/^https:\/\//.test(u||"")?u:"";
const img=(u,h)=>okH(u)?`<img src="${esc(u)}" alt="" loading="lazy" style="width:100%;height:${h}px;object-fit:cover;border-radius:12px;display:block;margin-bottom:8px">`:"";
const subImg=c=>{const n=String(c.subject||"").split(/\s*[,|]\s*/)[0],x=(S.subs||[]).find(z=>z.name===n&&z.img);return x?x.img:""};
const LVH={class5:["প্রাথমিকের শেষ ধাপের পড়া","Last year of primary"],class6:["মাধ্যমিকের ভিত্তি গড়ো","Build your secondary base"],class7:["মাধ্যমিকের ভিত্তি গড়ো","Build your secondary base"],class8:["মাধ্যমিকের ভিত্তি গড়ো","Build your secondary base"],class9_10:["SSC পরীক্ষার প্রস্তুতি","SSC exam preparation"],hsc:["HSC পরীক্ষার প্রস্তুতি","HSC exam preparation"],admission:["বিশ্ববিদ্যালয়ে ভর্তির প্রস্তুতি","University admission prep"],ielts:["ইংরেজি দক্ষতা ও বিদেশে পড়াশোনা","English skills for studying abroad"],skill:["নতুন দক্ষতা শেখো: কম্পিউটার, ডিজাইন…","Learn new skills: computer, design…"]};
const thumb=c=>{const y=yid(c.youtube),u=/^https:\/\//.test(c.thumb||"")?c.thumb:(y?`https://i.ytimg.com/vi/${y}/hqdefault.jpg`:subImg(c));
 return u?`<img src="${esc(u)}" alt="" loading="lazy" style="width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:12px">`:`<div style="aspect-ratio:16/9;border-radius:12px;background:linear-gradient(135deg,var(--pri),#6d6bd6);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;padding:8px;text-align:center">${esc(c.subject||c.title)}</div>`};
const sbj=c=>String(c.subject||"").split(/\s*[,|]\s*/).filter(Boolean);
const badges0=c=>`<span class="badge">${esc(L(LV[c.level]||["",""]))}</span>${c.group&&c.group!=="all"?` <span class="badge">${esc(L(GR[c.group]||GR.all))}</span>`:""}${c.subject?` <span class="badge">${esc(c.subject)}</span>`:""}`;
const badges=c=>`<span class="badge">${esc(L(LV[c.level]||["",""]))}</span>${c.group&&c.group!=="all"?` <span class="badge">${esc(L(GR[c.group]||GR.all))}</span>`:""}${sbj(c).length>1?` <span class="badge paid">📦 ${t("pkg")}</span>`:sbj(c).length?` <span class="badge">📘 ${t("single")}</span>`:""}${sbj(c).map(x=>` <span class="badge">${esc(x)}</span>`).join("")}`;
const go=()=>app.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>{location.hash=b.dataset.go});

async function course(){const id=hq().get("id")||"x";
 if(!S.user||!S.user.emailVerified){app.innerHTML=msg(t("need"));return;}
 const cs=await getDoc(doc(db,"courses",id));if(!cs.exists()){app.innerHTML=msg(t("none"));return;}
 const c=cs.data(),adm=S.role==="admin",en=await getDoc(doc(db,"users",S.user.uid,"enrollments",id));
 const ls=(await getDocs(collection(db,"courses",id,"lessons"))).docs.map(d=>({id:d.id,...d.data()})).filter(l=>adm||!l.archived).sort((a,b)=>(a.no||0)-(b.no||0));
 const g={};ls.forEach(l=>{const a=g[l.subject||""]=g[l.subject||""]||{};(a[l.chapter||""]=a[l.chapter||""]||[]).push(l)});
 const card=l=>`<div class="card">${img(l.img,160)}<span class="badge">${t("cls")} ${esc(l.no)}</span>${l.archived?` <span class="badge">${t("arch")}</span>`:""}<h2>${esc(l.topic)}</h2>${l.teacher?`<p class="mut">${t("teacher")}: ${esc(l.teacher)}</p>`:""}<p>${esc(l.note)}</p>${ytE(l.youtube)}${pdfB(l.pdf)}${adm?`<p><button class="alt" data-go="#/admin?lessons=${id}&le=${l.id}">${t("edit")}</button> <button class="alt" data-ar="${l.id}" data-a="${l.archived?0:1}">${t(l.archived?"rest":"arch")}</button>${l.archived?` <button class="alt" data-dl="${l.id}">${t("del")}</button>`:""}</p>`:""}</div>`;
 app.innerHTML=`<p><a href="#/courses">← ${t("courses")}</a></p>${thumb(c)}<p>${badges(c)}</p><h1>${esc(c.title)}</h1>${c.teacher?`<p class="mut">${t("teacher")}: ${esc(c.teacher)}</p>`:""}<p>${esc(c.desc)}</p>${ytE(c.youtube)}${pdfB(c.pdf)}<p><button id="en" ${en.exists()?"disabled":""}>${t(en.exists()?"enrolled":"enroll")}</button></p>`
 +(adm?`<p><button class="alt" data-go="#/admin?edit=${id}">${t("edit")}</button> <button class="alt" data-go="#/admin?lessons=${id}">${t("addl")}</button></p>`:"")
 +(ls.length?Object.entries(g).map(([sb,cg])=>(sb?`<h2>📚 ${esc(sb)}</h2>`:"")+Object.entries(cg).map(([ch,arr])=>(ch?`<h3>${esc(ch)}</h3>`:"")+arr.map(card).join("")).join("")).join(""):msg(t("nol")));
 go();
 $("#en").onclick=async()=>{await setDoc(doc(db,"users",S.user.uid,"enrollments",id),{courseId:id,title:c.title,at:serverTimestamp()});course();};
 app.querySelectorAll("[data-ar]").forEach(b=>b.onclick=async()=>{await updateDoc(doc(db,"courses",id,"lessons",b.dataset.ar),{archived:b.dataset.a==="1"});course();});
 app.querySelectorAll("[data-dl]").forEach(b=>b.onclick=async()=>{if(!await ask(t("delq2")))return;await deleteDoc(doc(db,"courses",id,"lessons",b.dataset.dl));course();});}

async function lessonsAdmin(cid,le){
 const cs=await getDoc(doc(db,"courses",cid)),c=cs.exists()?cs.data():{};
 const arr=(await getDocs(collection(db,"courses",cid,"lessons"))).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(a.no||0)-(b.no||0));
 const ed=arr.find(x=>x.id===le)||{},base=collection(db,"courses",cid,"lessons");
 app.innerHTML=`<p><a href="#/admin">← ${t("admin")}</a></p><h1>${esc(c.title)}</h1><div class="card"><h2>${t(le?"edit":"addl")}</h2>
 <label>${t("no")}</label><input id="ln" type="number" value="${esc(ed.no)}"><label>${t("subject")}</label><select id="lsb"><option value="">—</option>${sbj(c).map(x=>`<option ${x===ed.subject?"selected":""}>${esc(x)}</option>`).join("")}</select><label>${t("chapter")}</label><input id="lch" value="${esc(ed.chapter)}"><label>${t("topic")}</label><input id="lt" value="${esc(ed.topic)}"><label>${t("teacher")}</label><input id="lth" value="${esc(ed.teacher)}">
 <label>${t("img")}</label><input id="lim" value="${esc(ed.img)}"><label>${t("yt")}</label><input id="ly" value="${esc(ed.youtube)}"><label>${t("pdf")}</label><input id="lp" value="${esc(ed.pdf)}"><label>${t("note")}</label><textarea id="lo" rows="3">${esc(ed.note)}</textarea>
 <p><button id="ls">${t(le?"upd":"save")}</button> ${le?`<button class="alt" data-go="#/admin?lessons=${cid}">${t("cancel")}</button>`:""}</p></div>
 <div class="card">${arr.map(l=>`<div class="row" style="flex-wrap:wrap"><span>${t("cls")} ${esc(l.no)} — ${esc(l.topic)}${l.archived?` <span class="badge">${t("arch")}</span>`:""}</span><span><button class="alt" data-go="#/admin?lessons=${cid}&le=${l.id}">${t("edit")}</button> <button class="alt" data-ar="${l.id}" data-a="${l.archived?0:1}">${t(l.archived?"rest":"arch")}</button>${l.archived?` <button class="alt" data-dl="${l.id}">${t("del")}</button>`:""}</span></div>`).join("")||msg(t("nol"))}</div>`;
 go();
 $("#ls").onclick=async()=>{const pf=$("#lp").value.trim(),data={no:Number($("#ln").value)||0,subject:$("#lsb").value,chapter:$("#lch").value.trim(),topic:$("#lt").value.trim(),teacher:$("#lth").value.trim(),img:okH($("#lim").value.trim()),youtube:$("#ly").value.trim(),pdf:/^https:\/\//.test(pf)?pf:"",note:$("#lo").value.trim()};if(!data.topic)return;
  if(le){await updateDoc(doc(db,"courses",cid,"lessons",le),data);location.hash="#/admin?lessons="+cid;}else{await addDoc(base,{...data,archived:false,createdAt:serverTimestamp()});lessonsAdmin(cid);}};
 app.querySelectorAll("[data-ar]").forEach(b=>b.onclick=async()=>{await updateDoc(doc(db,"courses",cid,"lessons",b.dataset.ar),{archived:b.dataset.a==="1"});lessonsAdmin(cid,le);});
 app.querySelectorAll("[data-dl]").forEach(b=>b.onclick=async()=>{if(!await ask(t("delq2")))return;await deleteDoc(doc(db,"courses",cid,"lessons",b.dataset.dl));lessonsAdmin(cid,le);});}

async function loadSubs(){try{S.subs=(await getDocs(collection(db,"subjects"))).docs.map(d=>({id:d.id,...d.data()}));}catch{S.subs=[];}}
async function subjectsAdmin(se){await loadSubs();
 const lk=Object.keys(LV),arr=[...S.subs].sort((a,b)=>lk.indexOf(a.level)-lk.indexOf(b.level)||(a.order||0)-(b.order||0)),ed=arr.find(x=>x.id===se)||{};
 app.innerHTML=`<p><a href="#/admin">← ${t("admin")}</a></p><h1>🧩 ${t("subjmgmt")}</h1><div class="card"><h2>${t(se?"edit":"addS")}</h2><label>${t("sname")}</label><input id="sn" value="${esc(ed.name)}"><label>${t("level")}</label><select id="sl">${opts(LV,ed.level)}</select><label>${t("group")}</label><select id="sg">${opts(GR,ed.group)}</select><label>${t("img")}</label><input id="si" value="${esc(ed.img)}">
 <p><button id="ss">${t(se?"upd":"save")}</button> ${se?`<button class="alt" data-go="#/admin?subjects=1">${t("cancel")}</button>`:""}</p></div>
 <div class="card"><p class="mut">${t("seedhint")}</p><button class="alt" id="sd">🌱 ${t("seed")}</button></div>
 <div class="card">${arr.map(x=>`<div class="row" style="flex-wrap:wrap"><span>${esc(x.name)} <span class="badge">${esc(L(LV[x.level]||["",""]))}</span>${x.group&&x.group!=="all"?` <span class="badge">${esc(L(GR[x.group]))}</span>`:""}${x.archived?` <span class="badge">${t("arch")}</span>`:""}</span><span><button class="alt" data-go="#/admin?subjects=1&se=${x.id}">${t("edit")}</button> <button class="alt" data-ar="${x.id}" data-a="${x.archived?0:1}">${t(x.archived?"rest":"arch")}</button>${x.archived?` <button class="alt" data-dl="${x.id}">${t("del")}</button>`:""}</span></div>`).join("")||msg(t("none"))}</div>`;
 go();
 $("#ss").onclick=async()=>{const n=$("#sn").value.replace(/[,|]/g," ").trim();if(!n)return;const data={name:n,level:$("#sl").value,group:$("#sg").value,img:okH($("#si").value.trim())};
  if(se){await updateDoc(doc(db,"subjects",se),data);location.hash="#/admin?subjects=1";}else{await addDoc(collection(db,"subjects"),{...data,order:99,archived:false,createdAt:serverTimestamp()});subjectsAdmin();}};
 $("#sd").onclick=async()=>{const have=new Set(arr.map(x=>x.id)),w=[];for(const l in SUB)for(const g in SUB[l])SUB[l][g].forEach((n,j)=>{const id=`${l}-${g}-${j}`;if(!have.has(id))w.push(setDoc(doc(db,"subjects",id),{name:n.replace(/[,|]/g," "),level:l,group:g,order:j,archived:false,createdAt:serverTimestamp()}));});await Promise.all(w);subjectsAdmin();};
 app.querySelectorAll("[data-ar]").forEach(b=>b.onclick=async()=>{await updateDoc(doc(db,"subjects",b.dataset.ar),{archived:b.dataset.a==="1"});subjectsAdmin(se);});
 app.querySelectorAll("[data-dl]").forEach(b=>b.onclick=async()=>{if(!await ask(t("delq2")))return;await deleteDoc(doc(db,"subjects",b.dataset.dl));subjectsAdmin(se);});}


const LT=()=>S.lang==="bn"?"কখগঘ":"ABCD";
const parseQ=txt=>{const qs=[],bad=[];String(txt||"").split(/\n\s*\n/).map(b=>b.trim()).filter(Boolean).forEach((b,i)=>{let q="",o=[],a=-1,ex="";
 b.split("\n").map(x=>x.trim()).filter(Boolean).forEach(l=>{let m;
  if(m=l.match(/^(?:উত্তর|ans(?:wer)?)\s*[:：]\s*(.+)$/i)){const c=m[1].trim().charAt(0).toUpperCase();a=Math.max("কখগঘ".indexOf(c),"ABCD".indexOf(c),"১২৩৪".indexOf(c),"1234".indexOf(c));}
  else if(m=l.match(/^(?:ব্যাখ্যা|exp(?:lanation)?)\s*[:：]\s*(.+)$/i))ex=m[1];
  else if(m=l.match(/^([কখগঘABCDabcd])\s*[).।]\s*(.+)$/))o.push(m[2]);
  else if(!o.length)q+=(q?" ":"")+l.replace(/^[\d১২৩৪৫৬৭৮৯০]+\s*[.)।]\s*/,"");});
 if(q&&o.length>=2&&o.length<=4&&a>=0&&a<o.length)qs.push({q,o,a,e:ex});else bad.push(i+1);});return{qs,bad};};
const serQ=qs=>qs.map(x=>x.q+"\n"+x.o.map((v,j)=>"কখগঘ"[j]+") "+v).join("\n")+"\nউত্তর: "+"কখগঘ"[x.a]+(x.e?"\nব্যাখ্যা: "+x.e:"")).join("\n\n");

async function exams(){if(S.flags.exams===false){app.innerHTML=msg(t("off"));return;}
 if(!S.user||!S.user.emailVerified){app.innerHTML=msg(t("need"));return;}
 const lv=hq().get("level")||"";
 const list=(await getDocs(collection(db,"exams"))).docs.map(d=>({...d.data(),id:d.id})).filter(e=>!e.archived&&(!lv||e.level===lv)).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
 app.innerHTML=`<h1>${t("exams")}</h1><p><button class="alt" data-go="#/results">${t("results")}</button></p><div class="card"><label>${t("level")}</label><select id="fl"><option value="">${t("all")}</option>${opts(LV,lv)}</select></div>`
 +(list.length?`<div class="grid">${list.map(e=>`<a class="card" style="text-decoration:none;color:inherit;margin:0" href="#/exam?id=${esc(e.id)}">${img(e.thumb,110)}<div>${badges(e)}</div><h2>📝 ${esc(e.title)}</h2><p class="mut">❓ ${esc(e.count)} · ⏱️ ${esc(e.duration)} ${t("min")}</p></a>`).join("")}</div>`:msg(t("noexam")));
 go();$("#fl").onchange=()=>{location.hash="#/exams?level="+$("#fl").value};}

async function exam(){const id=hq().get("id")||"x";
 if(!S.user||!S.user.emailVerified){app.innerHTML=msg(t("need"));return;}
 const d=await getDoc(doc(db,"exams",id));if(!d.exists()){app.innerHTML=msg(t("none"));return;}
 const e=d.data();
 app.innerHTML=`<p><a href="#/exams">← ${t("exams")}</a></p><h1>📝 ${esc(e.title)}</h1><div>${badges(e)}</div><p>❓ ${esc(e.count)} · ⏱️ ${esc(e.duration)} ${t("min")}</p><p class="mut">${t("examrule")}</p><p><button id="st">▶️ ${t("start")}</button></p>`;
 $("#st").onclick=()=>runExam(e,id);}

function runExam(e,id){const end=Date.now()+e.duration*60000,ans=[];let done=false,tm;
 app.innerHTML=`<h1>📝 ${esc(e.title)}</h1><div class="card" style="position:sticky;top:64px;z-index:4"><b id="tm"></b></div>`+e.qs.map((x,i)=>`<div class="card"><b>${i+1}. ${esc(x.q)}</b>${x.o.map((o,j)=>`<label style="font-weight:400;display:flex;gap:8px;align-items:center"><input type="radio" name="q${i}" value="${j}" style="width:auto">${LT()[j]}) ${esc(o)}</label>`).join("")}</div>`).join("")+`<p><button id="sb">✅ ${t("submit")}</button></p>`;
 const fin=async()=>{if(done)return;done=true;clearInterval(tm);
  e.qs.forEach((_,i)=>{const c=app.querySelector(`input[name=q${i}]:checked`);ans[i]=c?+c.value:-1;});
  const sc=e.qs.reduce((n,x,i)=>n+(ans[i]===x.a?1:0),0);let ok=true;
  try{await addDoc(collection(db,"users",S.user.uid,"results"),{examId:id,title:e.title,score:sc,total:e.qs.length,at:serverTimestamp()});}catch{ok=false;}
  showRes(e,ans,sc,ok);};
 const tick=()=>{const el=$("#tm");if(!el){clearInterval(tm);return;}const r=Math.max(0,Math.round((end-Date.now())/1000));el.textContent=`⏱️ ${t("left")}: ${Math.floor(r/60)}:${String(r%60).padStart(2,"0")}`;if(r<=0)fin();};
 tick();tm=setInterval(tick,1000);$("#sb").onclick=fin;}

function showRes(e,ans,sc,ok){const n=e.qs.length,pc=Math.round(sc*100/(n||1));
 app.innerHTML=`<h1>🏆 ${sc}/${n} (${pc}%)</h1><p>${pc>=80?"🌟":pc>=50?"👍":"💪"} ${esc(e.title)}</p>${ok?"":msg(t("notsaved"),1)}<p><button class="alt" data-go="#/exams">${t("exams")}</button> <button class="alt" data-go="#/results">${t("results")}</button></p>`
 +e.qs.map((x,i)=>`<div class="card"><b>${ans[i]===x.a?"✅":"❌"} ${i+1}. ${esc(x.q)}</b><p>${t("yours")}: ${ans[i]<0?t("skip"):esc(LT()[ans[i]]+") "+x.o[ans[i]])}</p><p>${t("rightans")}: <b>${esc(LT()[x.a]+") "+x.o[x.a])}</b></p>${x.e?`<p class="mut">💡 ${esc(x.e)}</p>`:""}</div>`).join("");go();}

async function results(){if(!S.user||!S.user.emailVerified){app.innerHTML=msg(t("need"));return;}
 const rs=(await getDocs(collection(db,"users",S.user.uid,"results"))).docs.map(d=>d.data()).sort((a,b)=>(b.at?.seconds||0)-(a.at?.seconds||0));
 app.innerHTML=`<h1>${t("results")}</h1>`+(rs.length?rs.map(r=>`<div class="card"><b>📝 ${esc(r.title)}</b><p>🏆 ${esc(r.score)}/${esc(r.total)} (${Math.round(r.score*100/(r.total||1))}%) · ${r.at?new Date(r.at.seconds*1000).toLocaleDateString():""}</p><p><a href="#/exam?id=${esc(r.examId)}">🔁 ${t("again")}</a></p></div>`).join(""):msg(t("nores")));}

async function examsAdmin(ee){await loadSubs();
 const arr=(await getDocs(collection(db,"exams"))).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0)),ed=arr.find(x=>x.id===ee)||{};
 app.innerHTML=`<p><a href="#/admin">← ${t("admin")}</a></p><h1>📝 ${t("exmgmt")}</h1><div class="card"><h2>${t(ee?"edit":"examadd")}</h2><div id="m"></div>
 <label>${t("title")}</label><input id="et" value="${esc(ed.title)}"><label>${t("level")}</label><select id="el">${opts(LV,ed.level)}</select><label>${t("group")}</label><select id="eg">${opts(GR,ed.group)}</select>
 <label>${t("subject")}</label><input id="es" list="esl" value="${esc(ed.subject)}"><datalist id="esl">${(S.subs||[]).filter(x=>!x.archived).map(x=>`<option value="${esc(x.name)}">`).join("")}</datalist>
 <label>${t("dur")}</label><input id="ed" type="number" value="${esc(ed.duration||20)}"><label>${t("img")}</label><input id="eim" value="${esc(ed.thumb)}"><label>${t("qs")}</label><textarea id="eq" rows="12">${esc(ed.qs?serQ(ed.qs):"")}</textarea><p class="mut" style="white-space:pre-line">${esc(t("qfmt"))}</p>
 <p><button id="esv">${t(ee?"upd":"save")}</button> ${ee?`<button class="alt" data-go="#/admin?exams=1">${t("cancel")}</button>`:""}</p></div>
 <div class="card">${arr.map(x=>`<div class="row" style="flex-wrap:wrap"><span>📝 ${esc(x.title)} ${badges(x)} <span class="badge">❓ ${esc(x.count)}</span>${x.archived?` <span class="badge">${t("arch")}</span>`:""}</span><span><button class="alt" data-go="#/admin?exams=1&ee=${x.id}">${t("edit")}</button> <button class="alt" data-ar="${x.id}" data-a="${x.archived?0:1}">${t(x.archived?"rest":"arch")}</button>${x.archived?` <button class="alt" data-dl="${x.id}">${t("del")}</button>`:""}</span></div>`).join("")||msg(t("noexam"))}</div>`;
 go();
 $("#esv").onclick=async()=>{const ti=$("#et").value.trim();if(!ti)return;const {qs,bad}=parseQ($("#eq").value);
  if(bad.length||!qs.length){$("#m").innerHTML=msg(bad.length?t("badq")+" "+bad.join(", "):t("badq"),1);return;}
  if(qs.length>150){$("#m").innerHTML=msg(t("qmax"),1);return;}
  const data={title:ti,level:$("#el").value,group:$("#eg").value,subject:$("#es").value.trim(),thumb:okH($("#eim").value.trim()),duration:Math.max(1,Number($("#ed").value)||20),qs,count:qs.length};
  if(ee){await updateDoc(doc(db,"exams",ee),data);location.hash="#/admin?exams=1";}else{await addDoc(collection(db,"exams"),{...data,archived:false,createdAt:serverTimestamp()});examsAdmin();}};
 app.querySelectorAll("[data-ar]").forEach(b=>b.onclick=async()=>{await updateDoc(doc(db,"exams",b.dataset.ar),{archived:b.dataset.a==="1"});examsAdmin(ee);});
 app.querySelectorAll("[data-dl]").forEach(b=>b.onclick=async()=>{if(!await ask(t("delq2")))return;await deleteDoc(doc(db,"exams",b.dataset.dl));examsAdmin(ee);});}

const dk=d=>d.toLocaleDateString("en-CA");
async function imagesAdmin(){const si=S.site||{};
 app.innerHTML=`<p><a href="#/admin">← ${t("admin")}</a></p><h1>🖼️ ${t("imgs")}</h1><div class="card"><div id="m"></div><label>${t("banner")}</label><input id="ib" value="${esc(si.banner)}">
 <h2>${t("lvimg")}</h2>${Object.entries(LV).map(([k,v])=>`<label>${esc(L(v))}</label><input data-k="lv_${k}" value="${esc(si["lv_"+k])}">`).join("")}
 <h2>${t("grimg")}</h2>${Object.entries(GR).filter(([k])=>k!=="all").map(([k,v])=>`<label>${esc(L(v))}</label><input data-k="gr_${k}" value="${esc(si["gr_"+k])}">`).join("")}
 <p class="mut">${t("imghelp")}</p><p><button id="isv">${t("save")}</button></p></div>`;
 $("#isv").onclick=async()=>{const d={banner:okH($("#ib").value.trim())};app.querySelectorAll("[data-k]").forEach(i=>{d[i.dataset.k]=okH(i.value.trim())});await setDoc(doc(db,"settings","site"),d,{merge:true});S.site={...S.site,...d};$("#m").innerHTML=msg(t("saved"));};}

async function study(){if(!S.user||!S.user.emailVerified){app.innerHTML=msg(t("need"));return;}
 await loadSubs();const since=new Date();since.setDate(since.getDate()-29);const U=S.user.uid;
 const [ss,es,rs]=await Promise.all([getDocs(query(collection(db,"users",U,"study"),where("day",">=",dk(since)))),getDocs(collection(db,"users",U,"enrollments")),getDocs(collection(db,"users",U,"results"))]);
 const by={};ss.docs.forEach(d=>{const x=d.data();by[x.day]=(by[x.day]||0)+(x.sec||0)});
 const tm=Math.round((by[dk(new Date())]||0)/60),goal=Number(localStorage.sjGoal)||60;
 let st=0;const c=new Date();if(!by[dk(c)])c.setDate(c.getDate()-1);while(by[dk(c)]){st++;c.setDate(c.getDate()-1);}
 const days=[...Array(7)].map((_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return{m:Math.round((by[dk(d)]||0)/60),n:d.toLocaleDateString(S.lang==="bn"?"bn-BD":"en-US",{weekday:"short"})};});
 const mx=Math.max(goal,...days.map(d=>d.m),1),rr=rs.docs.map(d=>d.data()),avg=rr.length?Math.round(rr.reduce((a,r)=>a+r.score*100/(r.total||1),0)/rr.length):0;
 let run=null;try{run=JSON.parse(localStorage.sjTm||"null");}catch{}
 app.innerHTML=`<h1>${t("study")}</h1><div class="card"><p class="mut">${t("studyhelp")}</p><label>${t("subject")}</label><input id="tsb" list="tsl" value="${esc(run&&run.subject)}"><datalist id="tsl">${(S.subs||[]).filter(x=>!x.archived).map(x=>`<option value="${esc(x.name)}">`).join("")}</datalist>
 <h1 id="tdisp" style="text-align:center;font-size:2.6rem;margin:.4em 0">00:00</h1><p style="text-align:center"><button id="tgo"></button></p></div>
 <div class="grid"><div class="card" style="margin:0"><b>${t("today")}</b><h2>${tm} / ${goal} ${t("min")}</h2><div style="background:var(--line);border-radius:99px;height:12px"><div style="width:${Math.min(100,tm*100/goal)}%;height:12px;border-radius:99px;background:var(--acc)"></div></div><label>${t("goal")}</label><input id="gl" type="number" value="${goal}"></div>
 <div class="card" style="margin:0"><b>${t("streak")}</b><h2>${st} ${t("days")}</h2></div><div class="card" style="margin:0"><b>${t("my")}</b><h2>${es.size}</h2></div><div class="card" style="margin:0"><b>${t("exams")}</b><h2>${rr.length} · ${avg}%</h2></div></div>
 <div class="card"><b>${t("week")}</b><div style="display:flex;gap:6px;align-items:flex-end;margin-top:8px">${days.map(d=>`<div style="flex:1;text-align:center;font-size:.8rem"><div style="height:${Math.round(d.m*90/mx)}px;min-height:3px;background:linear-gradient(var(--pri),#6d6bd6);border-radius:6px"></div>${d.m}<br>${esc(d.n)}</div>`).join("")}</div></div>`;
 const btn=$("#tgo");clearInterval(S.ti);
 const draw=()=>{const el=$("#tdisp");if(!el){clearInterval(S.ti);return;}const r=run?Math.floor((Date.now()-run.start)/1000):0;el.textContent=String(Math.floor(r/60)).padStart(2,"0")+":"+String(r%60).padStart(2,"0");};
 const paint=()=>{btn.textContent=run?`⏹️ ${t("stopb")}`:`▶️ ${t("startb")}`;btn.className=run?"alt":"";};
 draw();paint();if(run)S.ti=setInterval(draw,1000);
 btn.onclick=async()=>{if(!run){run={start:Date.now(),subject:$("#tsb").value.trim()};localStorage.sjTm=JSON.stringify(run);S.ti=setInterval(draw,1000);paint();return;}
  clearInterval(S.ti);const sec=Math.min(Math.floor((Date.now()-run.start)/1000),43200),sub=run.subject||$("#tsb").value.trim();run=null;localStorage.removeItem("sjTm");
  if(sec<60){paint();draw();$("#tdisp").insertAdjacentHTML("afterend",msg(t("tooshort"),1));return;}
  await addDoc(collection(db,"users",U,"study"),{sec,subject:sub,day:dk(new Date()),at:serverTimestamp()});study();};
 $("#gl").onchange=()=>{localStorage.sjGoal=Math.max(1,Number($("#gl").value)||60);study();};}

const dl=(n,o)=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(o,null,1)],{type:"application/json"}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);};
const GRN=Object.fromEntries(Object.entries(GR).filter(([k])=>k!=="all"));

async function profile(){if(!S.user){app.innerHTML=msg(t("need"));return;}
 const U=S.user.uid,d=await getDoc(doc(db,"users",U)),p=d.exists()?d.data():{};let photo=p.photo||"";
 app.innerHTML=`<h1>${t("profile")}</h1><div class="card">${okP(p.photo)?`<img id="pav" src="${esc(p.photo)}" alt="" style="width:96px;height:96px;border-radius:50%;object-fit:cover">`:`<div style="font-size:3rem">🧑‍🎓</div>`}<p class="mut">${esc(S.user.email)}</p><div id="m"></div>
 <label>${t("name")}</label><input id="pn" value="${esc(p.name)}"><label>${t("phone")}</label><input id="pp" type="tel" value="${esc(p.phone)}">
 <label>${t("level")}</label><select id="pl"><option value="">—</option>${opts(LV,p.level)}</select><label>${t("group")}</label><select id="pg"><option value="">—</option>${opts(GRN,p.group)}</select>
 <label>${t("school")}</label><input id="ps" value="${esc(p.school)}"><label>${t("pickph")}</label><input id="pf" type="file" accept="image/*"> <button class="alt" id="prm" type="button">${t("rmph")}</button><p><button id="psv">${t("save")}</button></p></div>
 <div class="card"><p><button class="alt" id="pdl">${t("dlmy")}</button></p><p><button class="alt" id="pdr">${t("delreq")}</button> ${p.delReq?`<span class="badge">${t("delsent")}</span>`:""}</p></div>`;
 $("#pf").onchange=async()=>{const f=$("#pf").files[0];if(!f)return;try{photo=await shrink(f,240,0.8);const a=$("#pav");if(a)a.src=photo;else $("#pf").insertAdjacentHTML("beforebegin",`<img id="pav" src="${photo}" alt="" style="width:96px;height:96px;border-radius:50%;object-fit:cover;display:block">`);}catch{}};$("#prm").onclick=()=>{photo="";const a=$("#pav");if(a)a.remove();};
 $("#psv").onclick=async()=>{const ph=$("#pp").value.replace(/[\s-]/g,"");if(ph&&!/^(\+?88)?01[3-9]\d{8}$/.test(ph)){$("#m").innerHTML=msg(t("badphone"),1);return;}
  const data={name:$("#pn").value.trim(),phone:ph,level:$("#pl").value,group:$("#pg").value,school:$("#ps").value.trim(),photo:okP(photo)};
  if(d.exists())await updateDoc(doc(db,"users",U),data);else await setDoc(doc(db,"users",U),{...data,email:S.user.email,role:"student",createdAt:serverTimestamp()});
  S.prof={...(S.prof||{}),...data};nav();$("#m").innerHTML=msg(t("saved"));};
 $("#pdl").onclick=async()=>{const g=async n=>(await getDocs(collection(db,"users",U,n))).docs.map(x=>({id:x.id,...x.data()}));dl("my-study-jatra-data.json",{profile:p,enrollments:await g("enrollments"),results:await g("results"),study:await g("study")});};
 $("#pdr").onclick=async()=>{if(!await ask(t("delreqq")))return;await updateDoc(doc(db,"users",U),{delReq:serverTimestamp()});profile();};}

async function usersAdmin(){const us=(await getDocs(collection(db,"users"))).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
 app.innerHTML=`<p><a href="#/admin">← ${t("admin")}</a></p><h1>${t("students")} (${us.length})</h1>`+us.map(u=>`<div class="card"><b>${esc(u.name)}</b>${u.role==="admin"?` <span class="badge">🛠️ admin</span>`:""}${u.delReq?` <span class="badge paid">🗑️ ${t("delsent")}</span>`:""}<p class="mut">${esc(u.email)}${u.phone?" · "+esc(u.phone):""}</p><p>${u.level?esc(L(LV[u.level]||["",""])):""} ${u.group&&u.group!=="all"?esc(L(GR[u.group]||GR.all)):""} ${u.school?"· "+esc(u.school):""}</p></div>`).join("");}

async function backupAll(){const out={app:"study-jatra",at:new Date().toISOString()},g=async n=>(await getDocs(collection(db,n))).docs.map(d=>({id:d.id,...d.data()}));
 out.subjects=await g("subjects");out.notices=await g("notices");out.assignments=await g("assignments");out.exams=await g("exams");out.users=await g("users");
 out.courses=await Promise.all((await g("courses")).map(async c=>({...c,lessons:(await getDocs(collection(db,"courses",c.id,"lessons"))).docs.map(d=>({id:d.id,...d.data()}))})));
 out.settings={};for(const k of["site","features"]){const d=await getDoc(doc(db,"settings",k));if(d.exists())out.settings[k]=d.data();}
 dl("study-jatra-backup-"+dk(new Date())+".json",out);}

async function backupPage(){app.innerHTML=`<p><a href="#/admin">← ${t("admin")}</a></p><h1>${t("backup")}</h1><div class="card"><p>${t("backuph")}</p><div id="m"></div><p><button id="bk">${t("backupb")}</button></p></div>`;
 $("#bk").onclick=async()=>{$("#bk").disabled=true;try{await backupAll();$("#m").innerHTML=msg(t("saved"));}catch(x){$("#m").innerHTML=msg(x.code||x.message,1);}$("#bk").disabled=false;};}

const okP=u=>/^https:\/\//.test(u||"")||/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u||"")?u:"";
const shrink=(f,max,q)=>new Promise((res,rej)=>{const r=new FileReader();r.onerror=rej;r.onload=()=>{const im=new Image();im.onerror=rej;im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext("2d").drawImage(im,0,0,c.width,c.height);res(c.toDataURL("image/jpeg",q));};im.src=r.result;};r.readAsDataURL(f);});
const mineN=n=>!n.level||!(S.prof&&S.prof.level)||n.level===S.prof.level;
async function loadNotices(){const seen=Number(localStorage.sjSeen)||0;S.notices=(await getDocs(collection(db,"notices"))).docs.map(d=>({id:d.id,...d.data()})).filter(n=>!n.archived).sort((a,b)=>(b.at?.seconds||0)-(a.at?.seconds||0));S.unread=S.notices.filter(n=>mineN(n)&&(n.at?.seconds||0)*1000>seen).length;}

async function notices(){if(!S.user||!S.user.emailVerified){app.innerHTML=msg(t("need"));return;}
 try{await loadNotices();}catch{}localStorage.sjSeen=Date.now();S.unread=0;nav();const l=(S.notices||[]).filter(mineN);
 app.innerHTML=`<h1>${t("nb")}</h1>`+(l.length?l.map(n=>`<div class="card"><b>📢 ${esc(n.title)}</b>${n.level?` <span class="badge">${esc(L(LV[n.level]||["",""]))}</span>`:""}<p style="white-space:pre-line">${esc(n.body)}</p><p class="mut">${n.at?new Date(n.at.seconds*1000).toLocaleDateString():""}</p></div>`).join(""):msg(t("nonotice")));}

async function noticesAdmin(ne){const arr=(await getDocs(collection(db,"notices"))).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.at?.seconds||0)-(a.at?.seconds||0)),ed=arr.find(x=>x.id===ne)||{};
 app.innerHTML=`<p><a href="#/admin">← ${t("admin")}</a></p><h1>📢 ${t("nmgmt")}</h1><div class="card"><h2>${t(ne?"edit":"nadd")}</h2><label>${t("title")}</label><input id="nt" value="${esc(ed.title)}"><label>${t("level")}</label><select id="nl"><option value="">${t("all")}</option>${opts(LV,ed.level)}</select><label>${t("nbody")}</label><textarea id="nb" rows="5">${esc(ed.body)}</textarea>
 <p><button id="nsv">${t(ne?"upd":"save")}</button> ${ne?`<button class="alt" data-go="#/admin?notices=1">${t("cancel")}</button>`:""}</p></div>
 <div class="card">${arr.map(x=>`<div class="row" style="flex-wrap:wrap"><span>📢 ${esc(x.title)}${x.level?` <span class="badge">${esc(L(LV[x.level]||["",""]))}</span>`:""}${x.archived?` <span class="badge">${t("arch")}</span>`:""}</span><span><button class="alt" data-go="#/admin?notices=1&ne=${x.id}">${t("edit")}</button> <button class="alt" data-ar="${x.id}" data-a="${x.archived?0:1}">${t(x.archived?"rest":"arch")}</button>${x.archived?` <button class="alt" data-dl="${x.id}">${t("del")}</button>`:""}</span></div>`).join("")||msg(t("nonotice"))}</div>`;
 go();
 $("#nsv").onclick=async()=>{const ti=$("#nt").value.trim();if(!ti)return;const d={title:ti,level:$("#nl").value,body:$("#nb").value.trim()};
  if(ne){await updateDoc(doc(db,"notices",ne),d);location.hash="#/admin?notices=1";}else{await addDoc(collection(db,"notices"),{...d,archived:false,at:serverTimestamp()});noticesAdmin();}};
 app.querySelectorAll("[data-ar]").forEach(b=>b.onclick=async()=>{await updateDoc(doc(db,"notices",b.dataset.ar),{archived:b.dataset.a==="1"});noticesAdmin(ne);});
 app.querySelectorAll("[data-dl]").forEach(b=>b.onclick=async()=>{if(!await ask(t("delq2")))return;await deleteDoc(doc(db,"notices",b.dataset.dl));noticesAdmin(ne);});}

async function assigns(){if(S.flags.assignments===false){app.innerHTML=msg(t("off"));return;}
 if(!S.user||!S.user.emailVerified){app.innerHTML=msg(t("need"));return;}
 const lv=hq().get("level")||"",l=(await getDocs(collection(db,"assignments"))).docs.map(d=>({...d.data(),id:d.id})).filter(a=>!a.archived&&(!lv||a.level===lv)).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
 app.innerHTML=`<h1>${t("asg")}</h1><div class="card"><label>${t("level")}</label><select id="fl"><option value="">${t("all")}</option>${opts(LV,lv)}</select></div>`+(l.length?`<div class="grid">${l.map(a=>`<a class="card" style="text-decoration:none;color:inherit;margin:0" href="#/assignment?id=${esc(a.id)}">${img(a.thumb,100)}<div><span class="badge">${t(a.kind==="cq"?"cq":"hw")}</span> ${badges(a)}</div><h2>${esc(a.title)}</h2><p class="mut">${a.deadline?"📅 "+esc(a.deadline)+" · ":""}🎯 ${esc(a.marks)}</p></a>`).join("")}</div>`:msg(t("noasg")));
 $("#fl").onchange=()=>{location.hash="#/assign?level="+$("#fl").value};}

async function assignment(){const id=hq().get("id")||"x";if(!S.user||!S.user.emailVerified){app.innerHTML=msg(t("need"));return;}const U=S.user.uid;
 const [ad,sd,gd]=await Promise.all([getDoc(doc(db,"assignments",id)),getDoc(doc(db,"assignments",id,"subs",U)),getDoc(doc(db,"assignments",id,"grades",U))]);
 if(!ad.exists()){app.innerHTML=msg(t("none"));return;}
 const a=ad.data(),sub=sd.exists()?sd.data():null,g=gd.exists()?gd.data():null,late=a.deadline&&dk(new Date())>a.deadline;let im=sub?[...(sub.imgs||[])]:[];
 const show=()=>im.map((u,i)=>`<span style="position:relative;display:inline-block"><img src="${esc(okP(u))}" alt="" style="width:90px;height:90px;object-fit:cover;border-radius:10px;margin:4px">${g?"":`<button class="alt" data-rm="${i}" style="position:absolute;top:0;right:0;padding:0 6px">✖</button>`}</span>`).join("");
 app.innerHTML=`<p><a href="#/assign">← ${t("asg")}</a></p>${img(a.thumb,160)}<h1>${esc(a.title)}</h1><div><span class="badge">${t(a.kind==="cq"?"cq":"hw")}</span> ${badges(a)}</div><p class="mut">${a.deadline?"📅 "+esc(a.deadline)+" · ":""}🎯 ${t("marks")}: ${esc(a.marks)}</p><div class="card"><p style="white-space:pre-line">${esc(a.q)}</p></div>`
 +(g?`<div class="card"><h2>${t("graded")}: ${esc(g.marks)}/${esc(a.marks)}</h2>${g.feedback?`<p><b>${t("feedback")}:</b> ${esc(g.feedback)}</p>`:""}</div>`:"")
 +(sub&&!g?msg(t("submitted")):"")+(late&&!g?msg(t("late"),1):"")
 +`<div class="card"><label>${t("yourans")}</label><textarea id="at" rows="6" ${g||late?"disabled":""}>${esc(sub&&sub.text)}</textarea>${g||late?"":`<label>${t("photos")}</label><input id="af" type="file" accept="image/*" multiple>`}<div id="ap">${show()}</div><div id="m"></div>${g||late?"":`<p><button id="as">${t("submitb")}</button></p>`}</div>`;
 const rm=()=>app.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{im.splice(+b.dataset.rm,1);$("#ap").innerHTML=show();rm();});rm();
 if($("#af"))$("#af").onchange=async()=>{for(const f of [...$("#af").files]){if(im.length>=3)break;try{im.push(await shrink(f,900,0.7));}catch{}}$("#af").value="";$("#ap").innerHTML=show();rm();};
 if($("#as"))$("#as").onclick=async()=>{if(im.join("").length>700000){$("#m").innerHTML=msg(t("toobig"),1);return;}
  await setDoc(doc(db,"assignments",id,"subs",U),{uid:U,name:(S.prof&&S.prof.name)||S.user.displayName||"",text:$("#at").value.trim(),imgs:im,at:serverTimestamp()});assignment();};}

async function assignAdmin(ae){await loadSubs();const arr=(await getDocs(collection(db,"assignments"))).docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0)),ed=arr.find(x=>x.id===ae)||{};
 app.innerHTML=`<p><a href="#/admin">← ${t("admin")}</a></p><h1>📝 ${t("asgmgmt")}</h1><div class="card"><h2>${t(ae?"edit":"asgadd")}</h2>
 <label>${t("title")}</label><input id="at" value="${esc(ed.title)}"><label>${t("kind")}</label><select id="ak"><option value="cq" ${ed.kind==="cq"?"selected":""}>${t("cq")}</option><option value="hw" ${ed.kind==="hw"?"selected":""}>${t("hw")}</option></select>
 <label>${t("level")}</label><select id="al">${opts(LV,ed.level)}</select><label>${t("group")}</label><select id="ag">${opts(GR,ed.group)}</select><label>${t("subject")}</label><input id="as" list="asl" value="${esc(ed.subject)}"><datalist id="asl">${(S.subs||[]).filter(x=>!x.archived).map(x=>`<option value="${esc(x.name)}">`).join("")}</datalist>
 <label>${t("marks")}</label><input id="am" type="number" value="${esc(ed.marks||10)}"><label>${t("deadline")}</label><input id="ad" value="${esc(ed.deadline)}"><label>${t("img")}</label><input id="ai" value="${esc(ed.thumb)}"><label>${t("question")}</label><textarea id="aq" rows="8">${esc(ed.q)}</textarea>
 <p><button id="asv">${t(ae?"upd":"save")}</button> ${ae?`<button class="alt" data-go="#/admin?assign=1">${t("cancel")}</button>`:""}</p></div>
 <div class="card">${arr.map(x=>`<div class="row" style="flex-wrap:wrap"><span>${t(x.kind==="cq"?"cq":"hw")} ${esc(x.title)} ${badges(x)}${x.archived?` <span class="badge">${t("arch")}</span>`:""}</span><span><button class="alt" data-go="#/admin?subs=${x.id}">${t("subs")}</button> <button class="alt" data-go="#/admin?assign=1&ae=${x.id}">${t("edit")}</button> <button class="alt" data-ar="${x.id}" data-a="${x.archived?0:1}">${t(x.archived?"rest":"arch")}</button>${x.archived?` <button class="alt" data-dl="${x.id}">${t("del")}</button>`:""}</span></div>`).join("")||msg(t("noasg"))}</div>`;
 go();
 $("#asv").onclick=async()=>{const ti=$("#at").value.trim();if(!ti)return;const d={title:ti,kind:$("#ak").value,level:$("#al").value,group:$("#ag").value,subject:$("#as").value.trim(),marks:Number($("#am").value)||0,deadline:$("#ad").value.trim(),thumb:okH($("#ai").value.trim()),q:$("#aq").value.trim()};
  if(ae){await updateDoc(doc(db,"assignments",ae),d);location.hash="#/admin?assign=1";}else{await addDoc(collection(db,"assignments"),{...d,archived:false,createdAt:serverTimestamp()});assignAdmin();}};
 app.querySelectorAll("[data-ar]").forEach(b=>b.onclick=async()=>{await updateDoc(doc(db,"assignments",b.dataset.ar),{archived:b.dataset.a==="1"});assignAdmin(ae);});
 app.querySelectorAll("[data-dl]").forEach(b=>b.onclick=async()=>{if(!await ask(t("delq2")))return;const id=b.dataset.dl;for(const n of["subs","grades"])for(const x of(await getDocs(collection(db,"assignments",id,n))).docs)await deleteDoc(x.ref);await deleteDoc(doc(db,"assignments",id));assignAdmin(ae);});}

async function subsAdmin(id){const [ad,ss,gs]=await Promise.all([getDoc(doc(db,"assignments",id)),getDocs(collection(db,"assignments",id,"subs")),getDocs(collection(db,"assignments",id,"grades"))]);
 const a=ad.exists()?ad.data():{},gr={};gs.docs.forEach(d=>{gr[d.id]=d.data()});
 app.innerHTML=`<p><a href="#/admin?assign=1">← ${t("asgmgmt")}</a></p><h1>${esc(a.title)} — ${t("subs")} (${ss.size})</h1>`+(ss.size?ss.docs.map(d=>{const x=d.data(),g=gr[d.id]||{};return `<div class="card"><b>${esc(x.name)}</b> <span class="mut">${x.at?new Date(x.at.seconds*1000).toLocaleString():""}</span>${gr[d.id]?` <span class="badge">🏆 ${esc(g.marks)}</span>`:""}<p style="white-space:pre-line">${esc(x.text)}</p>${(x.imgs||[]).map(u=>`<img src="${esc(okP(u))}" alt="" style="width:100%;max-width:520px;border-radius:10px;margin:6px 0;display:block">`).join("")}<label>${t("marks")} (${esc(a.marks)})</label><input type="number" data-m="${d.id}" value="${esc(g.marks)}"><label>${t("feedback")}</label><textarea rows="2" data-fb="${d.id}">${esc(g.feedback)}</textarea><p><button data-g="${d.id}">${t("gradeb")}</button></p></div>`}).join(""):msg(t("nosubs")));
 app.querySelectorAll("[data-g]").forEach(b=>b.onclick=async()=>{const u=b.dataset.g;await setDoc(doc(db,"assignments",id,"grades",u),{marks:Number(app.querySelector(`[data-m="${u}"]`).value)||0,feedback:app.querySelector(`[data-fb="${u}"]`).value.trim(),at:serverTimestamp()});b.textContent="✅ "+t("saved");});}

async function restorePage(){let data=null;
 app.innerHTML=`<p><a href="#/admin">← ${t("admin")}</a></p><h1>${t("restore")}</h1><div class="card"><p>${t("restoreh")}</p><label>${t("pickfile")}</label><input id="rf" type="file" accept=".json,application/json"><div id="rp"></div><p><button id="rb" disabled>${t("restoreb")}</button></p></div>`;
 $("#rf").onchange=async()=>{try{data=JSON.parse(await $("#rf").files[0].text());if(data.app!=="study-jatra")throw 0;const n=k=>(data[k]||[]).length;$("#rp").innerHTML=msg(`📚 ${n("courses")} · 🧩 ${n("subjects")} · 📝 ${n("exams")} · 📢 ${n("notices")} · ✍️ ${n("assignments")}`);$("#rb").disabled=false;}catch{data=null;$("#rb").disabled=true;$("#rp").innerHTML=msg(t("badfile"),1);}};
 $("#rb").onclick=async()=>{if(!data||!await ask(t("restoreq"),t("restoreyes")))return;$("#rb").disabled=true;const w=[],strip=o=>{const c={...o};delete c.id;delete c.lessons;return c;};
  for(const k of["subjects","exams","notices","assignments"])(data[k]||[]).forEach(x=>w.push(()=>setDoc(doc(db,k,x.id),strip(x))));
  (data.courses||[]).forEach(c=>{w.push(()=>setDoc(doc(db,"courses",c.id),strip(c)));(c.lessons||[]).forEach(l=>w.push(()=>setDoc(doc(db,"courses",c.id,"lessons",l.id),strip(l))));});
  Object.entries(data.settings||{}).forEach(([k,v])=>w.push(()=>setDoc(doc(db,"settings",k),v)));
  try{for(let i=0;i<w.length;i+=25)await Promise.all(w.slice(i,i+25).map(f=>f()));$("#rp").innerHTML=msg(`✅ ${t("done")}: ${w.length}`);}catch(x){$("#rp").innerHTML=msg(x.code||x.message,1);}$("#rb").disabled=false;};}

async function admin(){if(S.role!=="admin"){app.innerHTML=msg(t("noadm"),1);return;}
 const q=hq();if(q.get("lessons"))return lessonsAdmin(q.get("lessons"),q.get("le"));if(q.get("subjects"))return subjectsAdmin(q.get("se"));if(q.get("exams"))return examsAdmin(q.get("ee"));if(q.get("images"))return imagesAdmin();if(q.get("users"))return usersAdmin();if(q.get("backup"))return backupPage();if(q.get("restore"))return restorePage();if(q.get("notices"))return noticesAdmin(q.get("ne"));if(q.get("assign"))return assignAdmin(q.get("ae"));if(q.get("subs"))return subsAdmin(q.get("subs"));
 const eid=q.get("edit");let cd={};if(eid){const d=await getDoc(doc(db,"courses",eid));if(d.exists())cd=d.data();}
 const s=await getDocs(collection(db,"courses"));
 app.innerHTML=`<h1>${t("admin")}</h1><p><button class="alt" data-go="#/admin?subjects=1">🧩 ${t("subjmgmt")}</button> <button class="alt" data-go="#/admin?exams=1">📝 ${t("exmgmt")}</button> <button class="alt" data-go="#/admin?images=1">🖼️ ${t("imgs")}</button> <button class="alt" data-go="#/admin?users=1">${t("students")}</button> <button class="alt" data-go="#/admin?backup=1">${t("backup")}</button> <button class="alt" data-go="#/admin?restore=1">${t("restore")}</button> <button class="alt" data-go="#/admin?notices=1">📢 ${t("nmgmt")}</button> <button class="alt" data-go="#/admin?assign=1">📝 ${t("asgmgmt")}</button></p><div class="card"><h2>${t(eid?"edit":"addc")}</h2>
 <label>${t("title")}</label><input id="ct" value="${esc(cd.title)}"><label>${t("level")}</label><select id="cl">${opts(LV,cd.level)}</select>
 <label>${t("group")}</label><select id="cg">${opts(GR,cd.group)}</select><label>${t("subject")}</label><div id="sbx"></div><input id="csb" placeholder="${t("othersub")}"><label>${t("thumbl")}</label><input id="cth2" value="${esc(cd.thumb)}"><label>${t("year")}</label><input id="cyr" value="${esc(cd.year||new Date().getFullYear())}"><label>${t("teacher")}</label><input id="cth" value="${esc(cd.teacher)}">
 <label>${t("desc")}</label><textarea id="cd" rows="3">${esc(cd.desc)}</textarea><label>${t("yt")}</label><input id="cy" value="${esc(cd.youtube)}"><label>${t("pdf")}</label><input id="cp" value="${esc(cd.pdf)}">
 <p><button id="sv">${t(eid?"upd":"save")}</button> ${eid?`<button class="alt" data-go="#/admin">${t("cancel")}</button>`:""}</p></div>
 <div class="card"><h2>${t("courses")}</h2><p class="mut">${t("delhint")}</p>${s.docs.map(d=>{const c=d.data();return `<div class="row" style="flex-wrap:wrap"><span>${esc(c.title)} <span class="badge">${esc(L(LV[c.level]||["",""]))}</span>${c.archived?` <span class="badge">${t("arch")}</span>`:""}</span><span><button class="alt" data-go="#/admin?edit=${d.id}">${t("edit")}</button> <button class="alt" data-go="#/admin?lessons=${d.id}">${t("lessons")}</button> <button class="alt" data-id="${d.id}" data-a="${c.archived?0:1}">${t(c.archived?"rest":"arch")}</button>${c.archived?` <button class="alt" data-del="${d.id}">${t("del")}</button>`:""}</span></div>`}).join("")||msg(t("none"))}</div>
 <div class="card"><h2>${t("feat")}</h2>${FEATURES.map(([k,bn,en,st])=>`<div class="row"><span>${esc(S.lang==="bn"?bn:en)} <span class="badge ${st==="paid"?"paid":""}">${t(st)}</span>${st==="paid"?`<br><small class="mut">${t("paidnote")}</small>`:""}</span>
 <input type="checkbox" style="width:auto" data-f="${k}" ${st==="live"?"":"disabled"} ${S.flags[k]!==false&&st==="live"?"checked":""}></div>`).join("")}</div>`;
 go();
 await loadSubs();const pre=new Set(sbj(cd));
 const fs=()=>{const first=!app.querySelector("#sbx input"),sel=first?pre:new Set([...app.querySelectorAll("#sbx input:checked")].map(x=>x.value)),l=subs($("#cl").value,$("#cg").value);$("#sbx").innerHTML=l.map(x=>`<label class="ck"><input type="checkbox" value="${esc(x)}" ${sel.has(x)?"checked":""}> ${esc(x)}</label>`).join("");if(first)$("#csb").value=[...pre].filter(x=>!l.includes(x)).join(", ");};$("#cl").onchange=fs;$("#cg").onchange=fs;fs();
 $("#sv").onclick=async()=>{const ti=$("#ct").value.trim();if(!ti)return;const pf=$("#cp").value.trim();
  const data={title:ti,level:$("#cl").value,group:$("#cg").value,year:$("#cyr").value.trim(),subject:[...new Set([...app.querySelectorAll("#sbx input:checked")].map(x=>x.value).concat($("#csb").value.split(",").map(x=>x.trim()).filter(Boolean)))].join(", "),thumb:/^https:\/\//.test($("#cth2").value.trim())?$("#cth2").value.trim():"",teacher:$("#cth").value.trim(),desc:$("#cd").value.trim(),youtube:$("#cy").value.trim(),pdf:/^https:\/\//.test(pf)?pf:""};
  if(eid){await updateDoc(doc(db,"courses",eid),data);location.hash="#/admin";}else{await addDoc(collection(db,"courses"),{...data,archived:false,createdAt:serverTimestamp()});admin();}};
 app.querySelectorAll("[data-id]").forEach(b=>b.onclick=async()=>{await updateDoc(doc(db,"courses",b.dataset.id),{archived:b.dataset.a==="1"});admin();});
 app.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{if(!await ask(t("delq")))return;const id=b.dataset.del;
  for(const l of (await getDocs(collection(db,"courses",id,"lessons"))).docs)await deleteDoc(l.ref);await deleteDoc(doc(db,"courses",id));admin();});
 app.querySelectorAll("[data-f]").forEach(c=>c.onchange=async()=>{S.flags[c.dataset.f]=c.checked;await setDoc(doc(db,"settings","features"),{[c.dataset.f]:c.checked},{merge:true});});}

$("#lang").onclick=()=>{S.lang=S.lang==="bn"?"en":"bn";localStorage.sjLang=S.lang;route();};
$("#theme").onclick=()=>{const d=document.documentElement;d.dataset.theme=d.dataset.theme==="dark"?"light":"dark";localStorage.sjTheme=d.dataset.theme;};
addEventListener("hashchange",route);
if(configured){try{const f=await getDoc(doc(db,"settings","features"));S.flags=f.exists()?f.data():{};}catch{}
 try{const w=await getDoc(doc(db,"settings","site"));S.site=w.exists()?w.data():{};}catch{}
 onAuthStateChanged(auth,async u=>{S.user=u;S.role="student";S.prof=null;if(u){try{const d=await getDoc(doc(db,"users",u.uid));if(d.exists()){S.role=d.data().role;S.prof=d.data();}}catch{}try{await loadNotices();}catch{}}route();});}
else route();
