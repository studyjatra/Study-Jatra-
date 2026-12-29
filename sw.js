/* Study Jatra — অফলাইন সহায়ক (service worker)।
 * শুধু একই সাইটের স্ট্যাটিক ফাইল ক্যাশ করে। Firebase ও অন্য সার্ভারের অনুরোধে হাত দেয় না,
 * তাই ডেটা বা লগইন কখনো ক্যাশে যায় না। নেটওয়ার্ক আগে, না পেলে ক্যাশ। */
var V = "sj-static-v1";
self.addEventListener("install", function (e) { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  if (!/\.(js|css|png|jpe?g|webp|svg|html|webmanifest)$/i.test(u.pathname) && !/\/$/.test(u.pathname)) return;
  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) { var copy = res.clone(); caches.open(V).then(function (c) { c.put(req, copy); }); }
      return res;
    }).catch(function () { return caches.match(req); })
  );
});
