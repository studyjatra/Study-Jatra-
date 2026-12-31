/* ==========================================================
   Study Jatra v2 — Student app
   প্রবাহ: বিষয় → পত্র → শ্রেণি → বিভাগ → অধ্যায়/PDF
   URL উদাহরণ: #/subject/bangla/paper/0/class/c9/stream/science
   ========================================================== */

const T = {
  bn: {
    subjects: 'বিষয়', courses: 'কোর্স', lang: 'EN', theme: 'থিম',
    choose_subject: 'বিষয় নির্বাচন করো', choose_paper: 'পত্র নির্বাচন করো',
    choose_class: 'শ্রেণি নির্বাচন করো', choose_stream: 'বিভাগ নির্বাচন করো',
    chapters: 'অধ্যায়সমূহ', open: 'খুলুন', pdf_missing: 'PDF এখনো যুক্ত হয়নি',
    free: 'বিনামূল্যে', coming_soon: 'শীঘ্রই আসছে', open_status: 'খোলা', closed: 'বন্ধ',
    no_chapters: 'এখানে অধ্যায় এখনো যোগ হয়নি। শীঘ্রই আসছে।',
    courses_off: 'কোর্স বিভাগ এখন বন্ধ আছে।',
    not_found: 'পাতাটি পাওয়া যায়নি।',
    load_error: 'তথ্য লোড করা যায়নি। ইন্টারনেট সংযোগ দেখুন।',
    course_note: 'এই কোর্সে ভর্তি এখনো চালু হয়নি। শীঘ্রই জানানো হবে।',
    where_now: 'আপনি এখানে আছেন', step_class: 'শ্রেণি', step_stream: 'বিভাগ', step_chapter: 'অধ্যায়',
    papers_count: 'টি পত্র'
  },
  en: {
    subjects: 'Subjects', courses: 'Courses', lang: 'বাংলা', theme: 'Theme',
    choose_subject: 'Choose a subject', choose_paper: 'Choose a paper',
    choose_class: 'Choose your class', choose_stream: 'Choose your group',
    chapters: 'Chapters', open: 'Open', pdf_missing: 'PDF not added yet',
    free: 'Free', coming_soon: 'Coming soon', open_status: 'Open', closed: 'Closed',
    no_chapters: 'No chapters added here yet. Coming soon.',
    courses_off: 'Courses are currently turned off.',
    not_found: 'Page not found.',
    load_error: 'Could not load the content. Please check your connection.',
    course_note: 'Enrollment for this course is not open yet. We will announce it soon.',
    where_now: 'You are here', step_class: 'Class', step_stream: 'Group', step_chapter: 'Chapter',
    papers_count: 'papers'
  }
};

let DATA = null;
const S = {
  lang: localStorage.getItem('sj-lang') || 'bn',
  theme: localStorage.getItem('sj-theme') || 'light'
};

const $ = (sel) => document.querySelector(sel);
const t = (k) => (T[S.lang] && T[S.lang][k]) || k;
const nm = (o) => (S.lang === 'bn' ? o.bn : (o.en || o.bn));
const esc = (v = '') => String(v).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
const byId = (list, id) => (list || []).find((x) => x.id === id);
const price = (c) => (c.price === 0 ? t('free') : `৳ ${c.price}`);
const statusLabel = (s) => (s === 'open' ? t('open_status') : s === 'closed' ? t('closed') : t('coming_soon'));
const bnDigits = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

/* URL → object. "#/a/b/c/d" → { a: 'b', c: 'd' } */
function parseRoute() {
  const seg = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  const r = {};
  for (let i = 0; i < seg.length; i += 2) r[seg[i]] = seg[i + 1] ?? '';
  return r;
}

/* ---------- Route helpers ---------- */

const subBase = (sub, paper) => `#/subject/${sub.id}/paper/${paper}`;
const classHref = (sub, paper, cls) => `${subBase(sub, paper)}/class/${cls.id}`;
const streamHref = (sub, paper, cls, st) => `${classHref(sub, paper, cls)}/stream/${st.id}`;

function subjectSteps(sub, paper) {
  const steps = [{ label: nm(sub), href: `#/subject/${sub.id}` }];
  if (sub.papers.length) steps.push({ label: sub.papers[paper], href: subBase(sub, paper) });
  return steps;
}

/* Journey: numbered route showing where the learner is. Last item = current step. */
function journey(items) {
  const lastIdx = items.length - 1;
  return `<nav class="journey" aria-label="${esc(t('where_now'))}"><ol>${
    items.map((it, i) => {
      const current = i === lastIdx;
      const inner = `<span class="step-no">${bnDigits(i + 1)}</span><span class="step-txt">${esc(it.label)}</span>`;
      const body = current || !it.href
        ? `<span class="step${current ? ' current' : ''}"${current ? ' aria-current="page"' : ''}>${inner}</span>`
        : `<a class="step" href="${esc(it.href)}">${inner}</a>`;
      return `<li>${body}</li>`;
    }).join('')
  }</ol></nav>`;
}

const notFound = () => `<div class="empty">${t('not_found')}</div>`;

/* ---------- Views ---------- */

function viewSubjects() {
  return `<h1 class="page-title">${t('choose_subject')}</h1>
  <div class="grid">${DATA.subjects.map((s) => `
    <a class="card subject-card" href="#/subject/${esc(s.id)}" style="--c:${esc(s.color)}">
      <span class="tile" aria-hidden="true">${esc(s.bn.slice(0, 1))}</span>
      <h3>${esc(nm(s))}</h3>
      <p class="card-sub">${s.papers.length ? esc(s.papers.length + ' ' + t('papers_count')) : esc(t('chapters'))}</p>
    </a>`).join('')}
  </div>`;
}

function viewPapers(sub) {
  return journey([{ label: nm(sub) }]) +
    `<h1 class="page-title">${t('choose_paper')}</h1>
  <div class="grid">${sub.papers.map((p, i) => `
    <a class="card choice" href="${subBase(sub, i)}" style="--c:${esc(sub.color)}">
      <h3>${esc(p)}</h3><span class="arrow" aria-hidden="true">›</span>
    </a>`).join('')}
  </div>`;
}

function viewClasses(sub, paper) {
  return journey([...subjectSteps(sub, paper), { label: t('step_class') }]) +
    `<h1 class="page-title">${t('choose_class')}</h1>
  <div class="grid">${DATA.classes.map((c) => `
    <a class="card choice" href="${esc(subBase(sub, paper))}/class/${esc(c.id)}" style="--c:${esc(sub.color)}">
      <h3>${esc(nm(c))}</h3><span class="arrow" aria-hidden="true">›</span>
    </a>`).join('')}
  </div>`;
}

function viewStreams(sub, paper, cls) {
  const streams = cls.streams.map((id) => byId(DATA.streams, id)).filter(Boolean);
  return journey([
    ...subjectSteps(sub, paper),
    { label: nm(cls), href: classHref(sub, paper, cls) },
    { label: t('step_stream') }
  ]) + `<h1 class="page-title">${t('choose_stream')}</h1>
  <div class="grid">${streams.map((st) => `
    <a class="card choice" href="${esc(streamHref(sub, paper, cls, st))}" style="--c:${esc(sub.color)}">
      <h3>${esc(nm(st))}</h3><span class="arrow" aria-hidden="true">›</span>
    </a>`).join('')}
  </div>`;
}

function viewChapters(sub, paper, cls, stream) {
  const steps = [...subjectSteps(sub, paper), { label: nm(cls), href: classHref(sub, paper, cls) }];
  if (stream) steps.push({ label: nm(stream), href: streamHref(sub, paper, cls, stream) });
  steps.push({ label: t('step_chapter') });

  const items = DATA.chapters
    .filter((ch) =>
      ch.subject === sub.id &&
      Number(ch.paper || 0) === paper &&
      ch.class === cls.id &&
      (ch.stream || null) === (stream ? stream.id : null))
    .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0));

  const body = items.length
    ? `<ul class="chapters">${items.map((ch) => `
        <li class="chapter">
          <span class="chapter-name">${esc(nm(ch))}</span>
          ${ch.pdf
            ? `<a class="btn sm" target="_blank" rel="noopener noreferrer" href="${esc(ch.pdf)}">${t('open')}</a>`
            : `<span class="muted">${t('pdf_missing')}</span>`}
        </li>`).join('')}
      </ul>`
    : `<div class="empty">${t('no_chapters')}</div>`;

  return journey(steps) + `<h1 class="page-title">${t('chapters')}</h1>` + body;
}

function viewCourses() {
  if (!DATA.features.courses) return `<div class="empty">${t('courses_off')}</div>`;
  return journey([{ label: t('courses') }]) + `<h1 class="page-title">${t('courses')}</h1>
  <div class="grid">${DATA.courses.map((c) => `
    <a class="card" href="#/course/${esc(c.id)}">
      <span class="tag ${esc(c.status)}">${statusLabel(c.status)}</span>
      <h3>${esc(nm(c))}</h3>
      <p class="price">${esc(price(c))}</p>
    </a>`).join('')}
  </div>`;
}

function viewCourse(id) {
  if (!DATA.features.courses) return `<div class="empty">${t('courses_off')}</div>`;
  const c = byId(DATA.courses, id);
  if (!c) return notFound();
  const desc = S.lang === 'bn' ? c.desc_bn : (c.desc_en || c.desc_bn);
  return journey([{ label: t('courses'), href: '#/courses' }, { label: nm(c) }]) + `
  <article class="card detail">
    <span class="tag ${esc(c.status)}">${statusLabel(c.status)}</span>
    <h1>${esc(nm(c))}</h1>
    <p>${esc(desc)}</p>
    <p class="price">${esc(price(c))}</p>
    <p class="muted">${t('course_note')}</p>
    <button class="btn" type="button" disabled>${t('coming_soon')}</button>
  </article>`;
}

/* Subject flow: decides which step to show based on the route */
function viewSubjectFlow(r) {
  const sub = byId(DATA.subjects, r.subject);
  if (!sub) return notFound();

  const hasPapers = sub.papers.length > 0;
  if (hasPapers && r.paper === undefined) return viewPapers(sub);

  const paper = hasPapers ? Number(r.paper) : 0;
  if (hasPapers && !sub.papers[paper]) return notFound();

  if (r.class === undefined) return viewClasses(sub, paper);

  const cls = byId(DATA.classes, r.class);
  if (!cls) return notFound();

  const needsStream = cls.streams && cls.streams.length > 0;
  if (needsStream && r.stream === undefined) return viewStreams(sub, paper, cls);

  let stream = null;
  if (needsStream) {
    stream = byId(DATA.streams, r.stream);
    if (!stream || !cls.streams.includes(stream.id)) return notFound();
  }
  return viewChapters(sub, paper, cls, stream);
}

/* ---------- Render & init ---------- */

function render() {
  if (!DATA) return;
  const r = parseRoute();
  let html;
  try {
    if (r.course !== undefined) html = viewCourse(r.course);
    else if (r.courses !== undefined) html = viewCourses();
    else if (r.subject !== undefined) html = viewSubjectFlow(r);
    else html = viewSubjects();
  } catch (e) {
    console.error(e);
    html = notFound();
  }
  $('#app').innerHTML = html;

  const navKey = (r.course !== undefined || r.courses !== undefined) ? 'courses' : 'subjects';
  document.querySelectorAll('[data-nav]').forEach((a) =>
    a.classList.toggle('active', a.dataset.nav === navKey));
  window.scrollTo(0, 0);
}

function applyPrefs() {
  document.documentElement.dataset.theme = S.theme;
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = S.theme === 'dark' ? '#0B1220' : '#1E3A8A';
}

function toggleLang() {
  S.lang = S.lang === 'bn' ? 'en' : 'bn';
  localStorage.setItem('sj-lang', S.lang);
  applyPrefs();
  render();
}

function toggleTheme() {
  S.theme = S.theme === 'light' ? 'dark' : 'light';
  localStorage.setItem('sj-theme', S.theme);
  applyPrefs();
}

function isInstalledApp() {
  return window.matchMedia('(display-mode: standalone)').matches
    || window.navigator.standalone === true
    || new URLSearchParams(location.search).get('app') === '1';
}

document.addEventListener('DOMContentLoaded', async () => {
  document.body.classList.toggle('is-app', isInstalledApp());

  try {
    const res = await fetch('data/content.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    DATA = await res.json();
    DATA.streams = DATA.streams || [];
    DATA.classes.forEach((c) => { c.streams = c.streams || []; });
  } catch (e) {
    console.error(e);
    $('#app').innerHTML = `<div class="empty">${T[S.lang].load_error}</div>`;
    return;
  }

  document.querySelectorAll('.js-lang').forEach((b) => b.addEventListener('click', toggleLang));
  document.querySelectorAll('.js-theme').forEach((b) => b.addEventListener('click', toggleTheme));
  applyPrefs();
  render();
  window.addEventListener('hashchange', render);

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});
