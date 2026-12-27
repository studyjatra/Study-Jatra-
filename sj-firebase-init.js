/* Study Jatra — Firebase শুরু করার ফাইল।
 * কনফিগ আসে firebase-config.js থেকে, ঠিক যেভাবে app.js পড়ে।
 * দুটি জায়গায় আলাদা কনফিগ থাকলে "duplicate-app" এরর হয়, তাই একটিই উৎস। */
import { cfg } from "./firebase-config.js";
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = getApps().length ? getApps()[0] : initializeApp(cfg);
const auth = getAuth(app);
const db = F.getFirestore(app);

// সাইটের বাকি স্ক্রিপ্ট এই ফাংশন থেকে db, user ও Firestore ফাংশন পায়।
if (!window.sjhLoad) {
  window.sjhLoad = function () {
    return auth.authStateReady().then(function () {
      return { db: db, user: auth.currentUser, f: F };
    });
  };
}
