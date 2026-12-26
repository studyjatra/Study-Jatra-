/* Study Jatra — নোটিশ পুশ (Blaze প্ল্যান লাগবে)।
   announcements-এ নতুন নোটিশ এলে সব ছাত্রের ডিভাইসে নোটিফিকেশন যায়। */
const { onDocumentCreated } = require("firebase-functions/v2/firestore");
const admin = require("firebase-admin");

exports.pushNotice = onDocumentCreated({ document: "announcements/{id}", region: "asia-south1" }, async (event) => {
  const d = event.data && event.data.data();
  if (!d) return;
  const db = admin.firestore();
  const snap = await db.collection("fcm_tokens").get();
  const tokens = snap.docs.map((x) => x.id);
  const payload = {
    notification: { title: d.title || "Study Jatra", body: d.body || "" },
    webpush: { fcmOptions: { link: "https://studyjatra.github.io/Study-Jatra-/" } }
  };
  for (let i = 0; i < tokens.length; i += 500) {
    const batch = tokens.slice(i, i + 500);
    const res = await admin.messaging().sendEachForMulticast({ tokens: batch, ...payload });
    res.responses.forEach((r, idx) => {
      if (!r.success && r.error && /registration-token-not-registered|invalid-registration-token/.test(r.error.code)) {
        db.collection("fcm_tokens").doc(batch[idx]).delete().catch(() => {});
      }
    });
  }
});
