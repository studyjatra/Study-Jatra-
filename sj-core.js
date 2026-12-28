/*! Study Jatra core rules: class/course selection + vocabulary parsing/filtering.
 *  Pure functions only (no DOM, no Firebase). Works in browser and Node. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.SJCore = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ---------- Classes: every class 1–12 is selectable ---------- */
  const CLASSES = Object.freeze([
    { id: 'c1', label: '১ম শ্রেণি', stage: 'k1' },
    { id: 'c2', label: '২য় শ্রেণি', stage: 'k1' },
    { id: 'c3', label: '৩য় শ্রেণি', stage: 'k1' },
    { id: 'c4', label: '৪র্থ শ্রেণি', stage: 'k2' },
    { id: 'c5', label: '৫ম শ্রেণি', stage: 'k2' },
    { id: 'c6', label: '৬ষ্ঠ শ্রেণি', stage: 'k2' },
    { id: 'c7', label: '৭ম শ্রেণি', stage: 'k2' },
    { id: 'c8', label: '৮ম শ্রেণি', stage: 'k2' },
    { id: 'c9', label: '৯ম শ্রেণি', stage: 'ssc' },
    { id: 'c10', label: '১০ম শ্রেণি (এসএসসি)', stage: 'ssc' },
    { id: 'c11', label: 'একাদশ শ্রেণি (এইচএসসি)', stage: 'hsc' },
    { id: 'c12', label: 'দ্বাদশ শ্রেণি (এইচএসসি)', stage: 'hsc' },
  ]);

  /* ---------- Optional courses: student may pick 0, 1 or 2 ---------- */
  const COURSES = Object.freeze([
    { id: 'adm', label: 'ভর্তি প্রস্তুতি', stage: 'adv' },
    { id: 'ielts', label: 'IELTS', stage: 'adv' },
    { id: 'eng', label: 'স্পিকিং ইংলিশ', stage: 'basic' },
    { id: 'free', label: 'ফ্রিল্যান্সিং', stage: 'adv' },
    { id: 'skill', label: 'স্কিল ডেভেলপমেন্ট', stage: 'basic' },
  ]);

  const MAX_COURSES = 2;
  const CLASS_IDS = new Set(CLASSES.map(c => c.id));
  const COURSE_IDS = new Set(COURSES.map(c => c.id));

  function classById(id) { return CLASSES.find(c => c.id === id) || null; }
  function courseById(id) { return COURSES.find(c => c.id === id) || null; }

  /* Returns {ok, errors[]} for a full selection. A class is required; courses are optional. */
  function validateSelection(sel) {
    const errors = [];
    if (!sel || !CLASS_IDS.has(sel.classId)) errors.push('CLASS_REQUIRED');
    const courses = Array.isArray(sel && sel.courses) ? sel.courses : [];
    const unique = new Set(courses);
    if (unique.size !== courses.length) errors.push('DUPLICATE_COURSE');
    if (courses.some(id => !COURSE_IDS.has(id))) errors.push('UNKNOWN_COURSE');
    if (courses.length > MAX_COURSES) errors.push('TOO_MANY_COURSES');
    return { ok: errors.length === 0, errors };
  }

  /* Toggle one course in the list, enforcing the limit. Returns {courses, error}. */
  function toggleCourse(courses, id) {
    const list = Array.isArray(courses) ? courses.slice() : [];
    if (!COURSE_IDS.has(id)) return { courses: list, error: 'UNKNOWN_COURSE' };
    const i = list.indexOf(id);
    if (i >= 0) { list.splice(i, 1); return { courses: list, error: null }; }
    if (list.length >= MAX_COURSES) return { courses: list, error: 'TOO_MANY_COURSES' };
    list.push(id);
    return { courses: list, error: null };
  }

  /* অ্যাডমিন যা লুকিয়ে রেখেছে সেগুলো বাদ দিয়ে তালিকা। hidden = ['c1','eng',...] */
  const DEFAULT_HIDDEN = Object.freeze(['c1', 'c2', 'c3', 'c4', 'eng']);
  function normalizeHidden(list) {
    const ok = new Set([...CLASS_IDS, ...COURSE_IDS]);
    return Array.isArray(list) ? [...new Set(list.filter(id => ok.has(id)))] : DEFAULT_HIDDEN.slice();
  }
  function visibleClasses(hidden) {
    const h = new Set(normalizeHidden(hidden));
    return CLASSES.filter(c => !h.has(c.id));
  }
  function visibleCourses(hidden) {
    const h = new Set(normalizeHidden(hidden));
    return COURSES.filter(c => !h.has(c.id));
  }

  /* Vocabulary stage for a selected class or course. Each class maps to one stage
   * so a Class-5 student never sees Class-10 or IELTS-level words by default. */
  const VOCAB_STAGES = Object.freeze({
    k1: 'প্রাথমিক (১ম–৩য়): ছবি ও খুব সহজ শব্দ',
    k2: 'মাধ্যমিক প্রস্তুতি (৪র্থ–৮ম): দৈনন্দিন শব্দ ও সহজ বাক্য',
    ssc: 'এসএসসি (৯ম–১০ম): পাঠ্যবইয়ের শব্দ ও ব্যাকরণ ব্যবহার',
    hsc: 'এইচএসসি (একাদশ–দ্বাদশ): উন্নত শব্দ ও প্রবন্ধের ব্যবহার',
    basic: 'দৈনন্দিন ইংরেজি: কথোপকথন ও প্রতিদিনের বাক্যাংশ',
    adv: 'উন্নত স্তর: একাডেমিক ও পেশাগত শব্দভান্ডার',
  });

  function vocabStageFor(id) {
    const c = classById(id) || courseById(id);
    return c ? c.stage : null;
  }

  /* ---------- Vocabulary bulk parser ----------
   * Format per line:  word | meaning | example sentence
   * Returns {items, errors}. Each error has line number and reason. Nothing is partly saved. */
  const MAX_LINES = 300;
  const MAX_FIELD = 300;

  function parseVocabBulk(text, stage) {
    const items = [];
    const errors = [];
    if (typeof text !== 'string' || !text.trim()) return { items, errors: [{ line: 0, reason: 'EMPTY' }] };
    if (!VOCAB_STAGES[stage]) return { items, errors: [{ line: 0, reason: 'BAD_STAGE' }] };

    const lines = text.replace(/\r/g, '').split('\n');
    let n = 0;
    const seen = new Set();
    for (let idx = 0; idx < lines.length; idx++) {
      const raw = lines[idx].trim();
      if (!raw) continue;
      n++;
      if (n > MAX_LINES) { errors.push({ line: idx + 1, reason: 'TOO_MANY_LINES' }); break; }
      const parts = raw.split('|').map(s => s.trim());
      if (parts.length !== 3) { errors.push({ line: idx + 1, reason: 'NEEDS_3_PARTS' }); continue; }
      const [word, meaning, example] = parts;
      if (!word || !meaning) { errors.push({ line: idx + 1, reason: 'EMPTY_FIELD' }); continue; }
      if (!example) { errors.push({ line: idx + 1, reason: 'NO_EXAMPLE' }); continue; }
      if (word.length > MAX_FIELD || meaning.length > MAX_FIELD || example.length > MAX_FIELD) {
        errors.push({ line: idx + 1, reason: 'TOO_LONG' }); continue;
      }
      if (!/^[A-Za-z][A-Za-z' -]*$/.test(word)) { errors.push({ line: idx + 1, reason: 'BAD_WORD' }); continue; }
      const key = word.toLowerCase() + '|' + stage;
      if (seen.has(key)) { errors.push({ line: idx + 1, reason: 'DUPLICATE_IN_PASTE' }); continue; }
      seen.add(key);
      items.push({ word, meaning, example, stage });
    }
    return { items, errors };
  }

  /* Filter stored vocab for a student's selected class/courses. */
  function vocabForSelection(allItems, sel) {
    const stages = new Set();
    if (sel && sel.classId) stages.add(vocabStageFor(sel.classId));
    (sel && sel.courses || []).forEach(id => stages.add(vocabStageFor(id)));
    stages.delete(null);
    return allItems.filter(it => stages.has(it.stage));
  }

  const ERROR_TEXT = {
    CLASS_REQUIRED: 'আগে একটি ক্লাস বাছুন।',
    DUPLICATE_COURSE: 'একই কোর্স দুইবার বাছা যাবে না।',
    UNKNOWN_COURSE: 'এই কোর্সটি পাওয়া যায়নি।',
    TOO_MANY_COURSES: `সর্বোচ্চ ${MAX_COURSES}টি কোর্স একসাথে নেওয়া যাবে।`,
    EMPTY: 'কিছু লেখা হয়নি।',
    BAD_STAGE: 'ভোকাবুলারির স্তর সঠিক নয়।',
    TOO_MANY_LINES: `একবারে সর্বোচ্চ ${MAX_LINES}টি লাইন যোগ করা যাবে।`,
    NEEDS_3_PARTS: 'ফরম্যাট: শব্দ | অর্থ | উদাহরণ',
    EMPTY_FIELD: 'শব্দ বা অর্থ খালি আছে।',
    NO_EXAMPLE: 'উদাহরণ বাক্য লিখুন।',
    TOO_LONG: 'লেখা খুব বড়।',
    BAD_WORD: 'শব্দে শুধু ইংরেজি অক্ষর লিখুন।',
    DUPLICATE_IN_PASTE: 'এই শব্দটি একবার আগে লেখা হয়েছে।',
  };

  /* পুরোনো কনটেন্ট সিস্টেমের লেভেল কী (sj-learn.js-এর CL/কোর্স কী) এর সাথে মিল।
   * null মানে এই ক্লাস/কোর্সের জন্য এখনো কনটেন্ট কী তৈরি হয়নি। */
  const LEGACY_CLASS = Object.freeze({
    c1: null, c2: null, c3: null, c4: null,        // ১ম–৪র্থ: নতুন কী দরকার
    c5: 'class5', c6: 'class6', c7: 'class7', c8: 'class8',
    c9: 'class9_10', c10: 'class9_10',
    c11: 'hsc', c12: 'hsc',
  });
  const LEGACY_COURSE = Object.freeze({
    adm: 'admission', ielts: 'ielts', skill: 'skill', free: 'free',
    eng: null,                                     // স্পিকিং ইংলিশ: নতুন কী দরকার
  });
  function legacyKeysFor(sel) {
    const keys = [];
    if (sel && CLASS_IDS.has(sel.classId)) keys.push(LEGACY_CLASS[sel.classId]);
    ((sel && sel.courses) || []).forEach(id => keys.push(LEGACY_COURSE[id]));
    return keys.filter(Boolean);
  }
  function missingLegacyFor(sel) {
    const miss = [];
    if (sel && CLASS_IDS.has(sel.classId) && !LEGACY_CLASS[sel.classId]) miss.push(sel.classId);
    ((sel && sel.courses) || []).forEach(id => { if (!LEGACY_COURSE[id]) miss.push(id); });
    return miss;
  }

  /* ---------- স্ট্রিক (টানা দৈনিক চর্চা) ----------
   * prev = { last: 'YYYY-MM-DD', count: n, best: n } | null ; today = 'YYYY-MM-DD'
   * একই দিনে একাধিকবার ঢুকলে কিছু বদলায় না। গতকাল ছিল হলে +১, না হলে আবার ১ থেকে। */
  function addDays(dateStr, n) {
    const d = new Date(dateStr + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function nextStreak(prev, today) {
    const p = prev && typeof prev === 'object' ? prev : {};
    if (p.last === today) return { last: today, count: p.count || 1, best: p.best || (p.count || 1), start: p.start || today };
    const cont = p.last === addDays(today, -1);
    const count = cont ? (p.count || 0) + 1 : 1;
    const start = cont && p.start ? p.start : today;
    return { last: today, count, best: Math.max(count, p.best || 0), start };
  }
  /* ৭ দিনের চক্র: কত নম্বর সপ্তাহ, এই সপ্তাহে কত দিন হলো, এবং সপ্তাহের ৭ দিনের তারিখ */
  function streakCycle(st) {
    const count = Math.max(1, st && st.count ? st.count : 1);
    const week = Math.floor((count - 1) / 7) + 1;
    const dayInWeek = ((count - 1) % 7) + 1;
    const weekStart = addDays(st.last || todayFallback(), -(dayInWeek - 1));
    const days = [];
    for (let i = 0; i < 7; i++) days.push({ date: addDays(weekStart, i), done: i < dayInWeek });
    return { week, dayInWeek, days, weekStart };
  }
  function todayFallback() { return new Date().toISOString().slice(0, 10); }

  return {
    CLASSES, COURSES, MAX_COURSES, MAX_LINES, VOCAB_STAGES, ERROR_TEXT,
    classById, courseById, validateSelection, toggleCourse,
    vocabStageFor, parseVocabBulk, vocabForSelection,
    LEGACY_CLASS, LEGACY_COURSE, legacyKeysFor, missingLegacyFor,
    DEFAULT_HIDDEN, normalizeHidden, visibleClasses, visibleCourses,
    addDays, nextStreak, streakCycle,
  };
});
