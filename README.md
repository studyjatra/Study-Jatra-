# Study Jatra v2 — আপলোড গাইড

## ১. ফোল্ডার কোথায় যাবে

GitHub রিপোজিটরিতে (`Study-Jatra`) এই ফোল্ডারটি রাখুন:

```
Study-Jatra/
├── (পুরোনো ফাইলগুলো — এগুলোতে হাত দেওয়ার দরকার নেই)
└── v2/
    ├── index.html
    ├── admin.html
    ├── manifest.json
    ├── sw.js
    ├── icon.svg
    ├── README.md
    ├── assets/
    │   ├── css/style.css
    │   └── js/app.js
    │   └── js/admin.js
    └── data/
        └── content.json
```

ওয়েব ঠিকানা হবে: `https://studyjatra.github.io/Study-Jatra/v2/`

## ২. আপলোড করার ধাপ

1. GitHub-এ Repository খুলুন → **Add file → Upload files**।
2. পুরো `v2` ফোল্ডারটি (বা ভেতরের ফাইল ও ফোল্ডার) ড্র্যাগ করে দিন।
3. নিচে **Commit changes** চাপুন।
4. ১–২ মিনিট পর `.../Study-Jatra/v2/` খুলে দেখুন।

> আগের সাইটের কোনো ফাইল মুছতে বা বদলাতে হবে না।

## ৩. Admin ব্যবহার

- ঠিকানা: `.../Study-Jatra/v2/admin.html`
- এই লিংক কোথাও শেয়ার করবেন না। এখনো লগইন সুরক্ষা নেই।
- বিষয়, অধ্যায়/PDF, কোর্স যোগ/মুছা এবং কোর্স বিভাগ চালু/বন্ধ করা যায়।
- পরিবর্তনের পর **content.json ডাউনলোড** চাপুন, তারপর GitHub-এ `v2/data/content.json` ফাইলটি Replace করে Commit করুন।

## ৪. অ্যাপ হিসেবে ইনস্টল

- **Android (Chrome):** সাইট খুলে ⋮ মেনু → "Install app" / "Add to Home screen"।
- **iPhone (Safari):** Share → "Add to Home Screen"।
- ইনস্টল করা অ্যাপে নিচের মেনু দেখাবে। ডেস্কটপ ব্রাউজারে নিচের মেনু থাকবে না।

## ৫. পরে যা যোগ করতে হবে

- **PNG আইকন:** Chrome ভালোভাবে ইনস্টল করার জন্য 192×192 ও 512×512 PNG আইকন দরকার। `icon.svg` থেকে PNG বানিয়ে `manifest.json`-এ যোগ করা যাবে।
- **Admin লগইন:** Firebase Auth বা Supabase দিয়ে নিরাপদ লগইন।
- **PDF:** Google Drive ফাইলের "সবার জন্য দেখা যাবে" লিংক, অথবা GitHub Releases-এর লিংক ব্যবহার করুন।
- **কোর্স ভর্তি ও পেমেন্ট:** এখনো চালু নেই। বাটন নিষ্ক্রিয় রাখা হয়েছে।
