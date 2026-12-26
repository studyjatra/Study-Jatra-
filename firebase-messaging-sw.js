/* Study Jatra — ব্যাকগ্রাউন্ড নোটিফিকেশন (সাইট বন্ধ থাকলেও)।
   এই ফাইলটি GitHub রিপোজিটরির ঠিক রুটে (index.html-এর পাশে) রাখতে হবে।
   নিচের firebaseConfig-এ আপনার Firebase Web config বসান (sj-config.js-এর মতো)। */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "PASTE_API_KEY",
  authDomain: "PASTE_AUTH_DOMAIN",
  projectId: "study-jatra",
  storageBucket: "PASTE_STORAGE_BUCKET",
  messagingSenderId: "PASTE_SENDER_ID",
  appId: "PASTE_APP_ID"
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
