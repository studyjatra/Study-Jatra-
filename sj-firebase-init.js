/* Study Jatra — Firebase শুরু করার ফাইল (একবারই চলে, সবার আগে)।
 * কনফিগ হুবহু sj-config.js থেকে নেওয়া। সব পেজ এই একই app ব্যবহার করে। */
import { initializeApp, getApps } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAe0RFE40g6xSPF7XyYe9ZoZFjWz087Wec",
  authDomain: "study-jatra.firebaseapp.com",
  projectId: "study-jatra",
  storageBucket: "study-jatra.firebasestorage.app",
  messagingSenderId: "368980393415",
  appId: "1:368980393415:web:13995aa6a13ed5c0b9ede2"
};

const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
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
