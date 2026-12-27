const assert = require('assert');
const C = require('./sj-core.js');

let passed = 0;
function t(name, fn) { fn(); passed++; console.log('ok -', name); }

// ---- classes ----
t('all 12 classes exist, unique ids', () => {
  assert.strictEqual(C.CLASSES.length, 12);
  assert.strictEqual(new Set(C.CLASSES.map(c => c.id)).size, 12);
});
t('every class maps to a vocab stage', () => {
  C.CLASSES.forEach(c => assert.ok(C.VOCAB_STAGES[c.stage], c.id));
});
t('class 5 gets basic school stage, class 10 gets SSC, class 11 gets HSC', () => {
  assert.strictEqual(C.vocabStageFor('c5'), 'k2');
  assert.strictEqual(C.vocabStageFor('c10'), 'ssc');
  assert.strictEqual(C.vocabStageFor('c11'), 'hsc');
});

// ---- validation ----
t('class required', () => {
  const r = C.validateSelection({ classId: null, courses: [] });
  assert.deepStrictEqual(r.errors, ['CLASS_REQUIRED']);
});
t('class alone is valid (0 courses)', () => {
  assert.strictEqual(C.validateSelection({ classId: 'c5', courses: [] }).ok, true);
});
t('1 course valid', () => {
  assert.strictEqual(C.validateSelection({ classId: 'c5', courses: ['ielts'] }).ok, true);
});
t('2 courses valid', () => {
  assert.strictEqual(C.validateSelection({ classId: 'c10', courses: ['ielts', 'eng'] }).ok, true);
});
t('3 courses rejected', () => {
  const r = C.validateSelection({ classId: 'c10', courses: ['ielts', 'eng', 'free'] });
  assert.ok(r.errors.includes('TOO_MANY_COURSES'));
});
t('duplicate course rejected', () => {
  const r = C.validateSelection({ classId: 'c10', courses: ['ielts', 'ielts'] });
  assert.ok(r.errors.includes('DUPLICATE_COURSE'));
});
t('unknown course rejected', () => {
  const r = C.validateSelection({ classId: 'c10', courses: ['hack'] });
  assert.ok(r.errors.includes('UNKNOWN_COURSE'));
});
t('class does not count toward course limit', () => {
  // class + 2 courses must be valid
  assert.strictEqual(C.validateSelection({ classId: 'c9', courses: ['adm', 'skill'] }).ok, true);
});

// ---- toggle ----
t('toggle adds then removes', () => {
  let r = C.toggleCourse([], 'ielts');
  assert.deepStrictEqual(r.courses, ['ielts']);
  r = C.toggleCourse(r.courses, 'ielts');
  assert.deepStrictEqual(r.courses, []);
});
t('toggle refuses third course with error, keeps list', () => {
  const r = C.toggleCourse(['ielts', 'eng'], 'free');
  assert.strictEqual(r.error, 'TOO_MANY_COURSES');
  assert.deepStrictEqual(r.courses, ['ielts', 'eng']);
});
t('toggle does not mutate input', () => {
  const input = ['ielts'];
  C.toggleCourse(input, 'eng');
  assert.deepStrictEqual(input, ['ielts']);
});

// ---- vocab parsing ----
t('parses valid 3-part lines', () => {
  const r = C.parseVocabBulk('Brave | সাহসী | The brave boy helped his friend.\nKind | দয়ালু | She is very kind.', 'k2');
  assert.strictEqual(r.items.length, 2);
  assert.strictEqual(r.errors.length, 0);
  assert.strictEqual(r.items[0].stage, 'k2');
});
t('empty input rejected', () => {
  assert.strictEqual(C.parseVocabBulk('   ', 'k2').errors[0].reason, 'EMPTY');
});
t('unknown stage rejected', () => {
  assert.strictEqual(C.parseVocabBulk('Brave | a | b', 'zzz').errors[0].reason, 'BAD_STAGE');
});
t('wrong part count reported with line number, valid lines still kept', () => {
  const r = C.parseVocabBulk('Brave | সাহসী | ok\nbad line only\nKind | দয়ালু | fine', 'k2');
  assert.strictEqual(r.items.length, 2);
  assert.deepStrictEqual(r.errors, [{ line: 2, reason: 'NEEDS_3_PARTS' }]);
});
t('missing example reported', () => {
  const r = C.parseVocabBulk('Brave | সাহসী |', 'k2');
  assert.strictEqual(r.errors[0].reason, 'NO_EXAMPLE');
});
t('non-English word rejected (prevents Bangla in word field)', () => {
  const r = C.parseVocabBulk('সাহসী | brave | x', 'k2');
  assert.strictEqual(r.errors[0].reason, 'BAD_WORD');
});
t('duplicate in same paste rejected, case-insensitive', () => {
  const r = C.parseVocabBulk('Brave | a | x\nbrave | b | y', 'k2');
  assert.strictEqual(r.items.length, 1);
  assert.strictEqual(r.errors[0].reason, 'DUPLICATE_IN_PASTE');
});
t('CRLF and blank lines handled', () => {
  const r = C.parseVocabBulk('Brave | a | x\r\n\r\nKind | b | y\r\n', 'k2');
  assert.strictEqual(r.items.length, 2);
});
t('too many lines stops with one error', () => {
  const letters = i => { let s = ''; i = i + 1; while (i > 0) { const r = (i - 1) % 26; s = String.fromCharCode(97 + r) + s; i = Math.floor((i - 1) / 26); } return s; };
  const big = Array.from({ length: C.MAX_LINES + 5 }, (_, i) => `w${letters(i)} | m | e`).join('\n');
  const r = C.parseVocabBulk(big, 'k2');
  assert.strictEqual(r.items.length, C.MAX_LINES);
  assert.strictEqual(r.errors[0].reason, 'TOO_MANY_LINES');
});

// ---- filtering for a student ----
t('class 5 student sees only k2 words, not ssc or ielts', () => {
  const all = [
    { word: 'Brave', stage: 'k2' },
    { word: 'Analyze', stage: 'ssc' },
    { word: 'Hypothesis', stage: 'adv' },
  ];
  const got = C.vocabForSelection(all, { classId: 'c5', courses: [] });
  assert.deepStrictEqual(got.map(x => x.word), ['Brave']);
});
t('class + IELTS student sees class stage and adv stage words', () => {
  const all = [
    { word: 'Brave', stage: 'k2' },
    { word: 'Hypothesis', stage: 'adv' },
    { word: 'Hello', stage: 'basic' },
  ];
  const got = C.vocabForSelection(all, { classId: 'c5', courses: ['ielts'] });
  assert.deepStrictEqual(got.map(x => x.word).sort(), ['Brave', 'Hypothesis']);
});
t('no selection returns nothing (no leak of all words)', () => {
  const all = [{ word: 'Brave', stage: 'k2' }];
  assert.strictEqual(C.vocabForSelection(all, null).length, 0);
});

t('legacy keys: class 5 + IELTS -> class5 + ielts', () => {
  assert.deepStrictEqual(C.legacyKeysFor({ classId: 'c5', courses: ['ielts'] }).sort(), ['class5','ielts']);
});
t('legacy keys: SSC and HSC map to the existing level keys', () => {
  assert.deepStrictEqual(C.legacyKeysFor({ classId: 'c10', courses: [] }), ['class9_10']);
  assert.deepStrictEqual(C.legacyKeysFor({ classId: 'c12', courses: ['adm'] }).sort(), ['admission','hsc']);
});
t('missing legacy keys are reported (class 1-4, spoken English)', () => {
  assert.deepStrictEqual(C.missingLegacyFor({ classId: 'c2', courses: ['eng'] }).sort(), ['c2','eng']);
  assert.deepStrictEqual(C.missingLegacyFor({ classId: 'c7', courses: ['ielts'] }), []);
});

console.log(`\n${passed} tests passed`);
