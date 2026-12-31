/* sj-engine.js — Study Jatra question engine (no Firebase, no DOM)
   Question schema:
   { id:'Q-000123', type:'mcq', text, img, exp,
     opts:[{id:'a', text, img, exp}], correct:['a'],
     tags:{cls, subject, paper, chapter}, neg:0 }
   Rules:
   - Options are shuffled per attempt; grading uses option IDs, never letter position.
   - Question order is shuffled per attempt when requested.
   - Answers are only revealed when the student chooses "আগে দেখি" (practice) or after submit. */
(function (root) {
  'use strict';

  function rand() {
    if (root.crypto && root.crypto.getRandomValues) {
      var a = new Uint32Array(1); root.crypto.getRandomValues(a); return a[0] / 4294967296;
    }
    return Math.random();
  }

  function shuffle(list) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // Builds one attempt. Each shown question keeps its original id; options are reordered.
  function buildAttempt(questions, opts) {
    opts = opts || {};
    var qs = opts.shuffleQuestions ? shuffle(questions) : questions.slice();
    return qs.map(function (q) {
      var options = opts.shuffleOptions === false ? q.opts.slice() : shuffle(q.opts);
      return { qid: q.id, type: q.type, text: q.text, img: q.img || '', exp: q.exp || '', opts: options, correct: q.correct.slice(), neg: q.neg || 0 };
    });
  }

  // Practice: reveal the correct option IDs and per-option explanations for one question.
  function reveal(q) {
    return {
      qid: q.id,
      correct: q.correct.slice(),
      exp: q.exp || '',
      opts: q.opts.map(function (o) { return { id: o.id, text: o.text, isCorrect: q.correct.indexOf(o.id) >= 0, exp: o.exp || '' }; })
    };
  }

  // answers: { [qid]: [optionId, ...] }. Multi-correct needs exact match.
  function grade(attempt, answers) {
    var score = 0, right = 0, wrong = 0, skipped = 0, wrongIds = [];
    attempt.forEach(function (item) {
      var chosen = answers[item.qid];
      if (!chosen || chosen.length === 0) { skipped++; return; }
      var ok = chosen.length === item.correct.length &&
        chosen.every(function (c) { return item.correct.indexOf(c) >= 0; });
      if (ok) { right++; score += 1; }
      else { wrong++; wrongIds.push(item.qid); score -= item.neg || 0; }
    });
    return { total: attempt.length, right: right, wrong: wrong, skipped: skipped, score: Math.round(score * 100) / 100, wrongIds: wrongIds };
  }

  root.SJEngine = { buildAttempt: buildAttempt, reveal: reveal, grade: grade, shuffle: shuffle };
})(typeof window !== 'undefined' ? window : globalThis);
