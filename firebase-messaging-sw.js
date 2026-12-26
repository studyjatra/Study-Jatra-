/* Study Jatra — ব্যাকগ্রাউন্ড নোটিফিকেশন (সাইট বন্ধ থাকলেও)।
   এই ফাইলটি GitHub রিপোজিটরির ঠিক রুটে (index.html-এর পাশে) রাখতে হবে।
   নিচের firebaseConfig-এ আপনার Firebase Web config বসান (sj-config.js-এর মতো)। */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyAe0RFE40g6xSPF7XyYe9ZoZFjWz087Wec",
  authDomain: "study-jatra.firebaseapp.com",
  projectId: "study-jatra",
  storageBucket: "study-jatra.appspot.com",
  messagingSenderId: "368980393415",
  appId: "1:368980393415:web:13995aa6a13ed5c0b9ede2"
});

var messaging = firebase.messaging();

messaging.onBackgroundMessage(function (payload) {
  var n = payload.notification || {};
  var title = n.title || "Study Jatra স্টাডি যাত্রা";
  self.registration.showNotification(title, {
    body: n.body || "",
    icon: "./sj-icon.png",
    badge: "./sj-icon.png",
    data: { link: (payload.fcmOptions && payload.fcmOptions.link) || "./" }
  });
});

self.addEventListener("notificationclick", function (ev) {
  ev.notification.close();
  var url = (ev.notification.data && ev.notification.data.link) || "./";
  ev.waitUntil(clients.openWindow(url));
});
