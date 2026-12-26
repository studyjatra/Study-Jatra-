/* Study Jatra — Email OTP (Gmail)
   Firebase Cloud Functions। Gmail App Password শুধু সার্ভারের Secret-এ থাকে, GitHub বা ফ্রন্টএন্ডে নয়।
   কোড হ্যাশ করে সংরক্ষণ; মেয়াদ ১০ মিনিট; ৬০ সেকেন্ড বিরতি; ঘণ্টায় সর্বোচ্চ ৫টি; ভুল চেষ্টা সর্বোচ্চ ৫টি। */
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const admin = require("firebase-admin");
const nodemailer = require("nodemailer");
const crypto = require("crypto");

admin.initializeApp();
const db = admin.firestore();

const GMAIL_USER = defineSecret("GMAIL_USER");
const GMAIL_APP_PASSWORD = defineSecret("GMAIL_APP_PASSWORD");
const REGION = "asia-south1";
const OPTS = { region: REGION, secrets: [GMAIL_USER, GMAIL_APP_PASSWORD], cors: true };

const TTL = 10 * 60 * 1000;
const GAP = 60 * 1000;
const HOUR = 60 * 60 * 1000;
const MAX_PER_HOUR = 5;
const MAX_TRY = 5;

function norm(e) { return String(e || "").trim().toLowerCase(); }
function validEmail(e) { return e.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e); }
function keyOf(e) { return crypto.createHash("sha256").update(e).digest("hex"); }
function hashCode(code, salt) { return crypto.createHmac("sha256", salt).update(code).digest("hex"); }

function mailHtml(code) {
  return `<!DOCTYPE html><html><body style="margin:0;background:#EAF7F3;font-family:Arial,'Hind Siliguri',sans-serif">
  <div style="max-width:440px;margin:24px auto;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 10px 30px rgba(14,124,107,.15)">
    <div style="background:linear-gradient(135deg,#1FB895,#0E7C6B);padding:26px;text-align:center;color:#fff">
      <div style="font-size:26px;font-weight:800;letter-spacing:1px">SJ</div>
      <div style="font-size:15px;margin-top:4px">Study Jatra · স্টাডি যাত্রা</div>
    </div>
    <div style="padding:26px;text-align:center;color:#0B3B36">
      <p style="margin:0 0 16px;font-size:15px">আপনার লগইন কোড:</p>
      <div style="display:inline-block;padding:14px 26px;border-radius:18px;background:#EAF7F3;font-size:30px;font-weight:800;letter-spacing:8px;color:#0E7C6B">${code}</div>
      <p style="margin:18px 0 0;font-size:13px;color:#4A7A74">এই কোড ১০ মিনিট পর্যন্ত বৈধ। কাউকে জানাবেন না।</p>
      <p style="margin:8px 0 0;font-size:12px;color:#8AA8A3">আপনি না চেয়ে থাকলে এই ইমেইল উপেক্ষা করুন।</p>
    </div>
  </div></body></html>`;
}

exports.requestEmailOtp = onCall(OPTS, async (req) => {
  const email = norm(req.data && req.data.email);
  if (!validEmail(email)) throw new HttpsError("invalid-argument", "সঠিক ইমেইল ঠিকানা লিখুন।");

  const now = Date.now();
  const ref = db.collection("otp_requests").doc(keyOf(email));
  const r = await db.runTransaction(async (t) => {
    const s = await t.get(ref);
    const d = s.exists ? s.data() : { windowStart: now, count: 0, last: 0 };
    if (now - d.last < GAP) return { wait: Math.ceil((GAP - (now - d.last)) / 1000) };
    if (now - d.windowStart > HOUR) { d.windowStart = now; d.count = 0; }
    if (d.count >= MAX_PER_HOUR) return { limit: true };
    d.count += 1; d.last = now;
    t.set(ref, d);
    return { ok: true };
  });
  if (r.wait) throw new HttpsError("resource-exhausted", `আবার পাঠাতে ${r.wait} সেকেন্ড অপেক্ষা করুন।`);
  if (r.limit) throw new HttpsError("resource-exhausted", "এই ইমেইলে আজ অনেকবার কোড চাওয়া হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।");

  const code = String(crypto.randomInt(100000, 1000000));
  const salt = crypto.randomBytes(16).toString("hex");
  await db.collection("otps").doc(keyOf(email)).set({
    salt: salt, hash: hashCode(code, salt), expiresAt: now + TTL, attempts: 0
  });

  const from = GMAIL_USER.value();
  const transport = nodemailer.createTransport({ service: "gmail", auth: { user: from, pass: GMAIL_APP_PASSWORD.value() } });
  await transport.sendMail({
    from: `"Study Jatra স্টাডি যাত্রা" <${from}>`,
    to: email,
    subject: `${code} — Study Jatra লগইন কোড`,
    text: `আপনার Study Jatra লগইন কোড: ${code}। ১০ মিনিট বৈধ।`,
    html: mailHtml(code)
  });
  return { ok: true, retryAfter: 60 };
});

exports.verifyEmailOtp = onCall(OPTS, async (req) => {
  const email = norm(req.data && req.data.email);
  const code = String((req.data && req.data.code) || "").trim();
  if (!validEmail(email) || !/^\d{6}$/.test(code)) throw new HttpsError("invalid-argument", "৬ সংখ্যার কোড লিখুন।");

  const ref = db.collection("otps").doc(keyOf(email));
  const s = await ref.get();
  if (!s.exists) throw new HttpsError("not-found", "কোড পাওয়া যায়নি। নতুন কোড নিন।");
  const d = s.data();
  if (Date.now() > d.expiresAt) { await ref.delete(); throw new HttpsError("deadline-exceeded", "কোডের মেয়াদ শেষ। নতুন কোড নিন।"); }
  if (d.attempts >= MAX_TRY) { await ref.delete(); throw new HttpsError("permission-denied", "অনেকবার ভুল হয়েছে। নতুন কোড নিন।"); }
  if (hashCode(code, d.salt) !== d.hash) {
    await ref.update({ attempts: admin.firestore.FieldValue.increment(1) });
    throw new HttpsError("invalid-argument", `OTP ভুল হয়েছে। আর ${MAX_TRY - d.attempts - 1} বার চেষ্টা বাকি।`);
  }
  await ref.delete();

  // একই ইমেইল = একই অ্যাকাউন্ট (uid বদলায় না)
  let user;
  try {
    user = await admin.auth().getUserByEmail(email);
    if (!user.emailVerified) await admin.auth().updateUser(user.uid, { emailVerified: true });
  } catch (e) {
    if (e.code === "auth/user-not-found") user = await admin.auth().createUser({ email: email, emailVerified: true });
    else throw e;
  }
  const uref = db.collection("users").doc(user.uid);
  const us = await uref.get();
  if (!us.exists) await uref.set({ email: email, role: "student", createdAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });

  const token = await admin.auth().createCustomToken(user.uid);
  return { token: token };
});
