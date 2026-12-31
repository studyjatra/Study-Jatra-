/* ==========================================================
   Study Jatra v2 — Admin
   সংরক্ষণ: "content.json ডাউনলোড" → GitHub-এ v2/data/content.json Replace করে Commit
   ========================================================== */

let D = null;
let dirty = false;

const $ = (s) => document.querySelector(s);
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
const slug = (s) => {
  const base = String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return base || ('item-' + Date.now());
};
const subById = (id) => D.subjects.find((s) => s.id === id);
const classById = (id) => D.classes.find((c) => c.id === id);
const streamById = (id) => D.streams.find((s) => s.id === id);
const idTaken = (list, id) => list.some((x) => x.id === id);

const row = (html, kind, i) =>
  `<li><span>${html}</span><button class="btn danger sm" type="button" data-del="${kind}:${i}">মুছুন</button></li>`;

function markDirty() {
  dirty = true;
  $('#dl').textContent = 'content.json ডাউনলোড ●';
}
function markClean() {
  dirty = false;
  $('#dl').textContent = 'content.json ডাউনলোড';
}

/* ---------- Load / normalise ---------- */

function normalise(data) {
  data.features = data.features || { courses: true };
  data.streams = data.streams || [];
  data.classes = (data.classes || []).map((c) => ({ ...c, streams: c.streams || [] }));
  data.subjects = (data.subjects || []).map((s) => ({ ...s, papers: s.papers || [] }));
  data.chapters = data.chapters || [];
  data.courses = data.courses || [];
  return data;
}

async function load() {
  try {
    const res = await fetch('data/content.json', { cache: 'no-cache' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    D = normalise(await res.json());
  } catch (e) {
    alert('content.json লোড করা যায়নি। GitHub Pages বা Local Server চালু আছে কিনা দেখুন।');
    return;
  }
  draw();
  markClean();
}

/* ---------- Drawing ---------- */

function fillSelects() {
  const subSel = $('#chap-subject');
  const prevSub = subSel.value;
  subSel.innerHTML = D.subjects.map((s) =>
    `<option value="${esc(s.id)}">${esc(s.bn)}</option>`).join('');
  if (prevSub && subById(prevSub)) subSel.value = prevSub;
  fillPapers();

  const clsSel = $('#chap-class');
  const prevCls = clsSel.value;
  clsSel.innerHTML = D.classes.map((c) =>
    `<option value="${esc(c.id)}">${esc(c.bn)}</option>`).join('');
  if (prevCls && classById(prevCls)) clsSel.value = prevCls;
  fillStreams();
}

function fillPapers() {
  const sub = subById($('#chap-subject').value);
  const list = sub && sub.papers.length ? sub.papers : ['(পত্র নেই)'];
  $('#chap-paper').innerHTML = list.map((p, i) => `<option value="${i}">${esc(p)}</option>`).join('');
  $('#chap-paper').disabled = !(sub && sub.papers.length);
}

function fillStreams() {
  const cls = classById($('#chap-class').value);
  const ids = cls ? cls.streams : [];
  const sel = $('#chap-stream');
  sel.innerHTML = ids.length
    ? ids.map((id) => {
      const st = streamById(id);
      return `<option value="${esc(id)}">${esc(st ? st.bn : id)}</option>`;
    }).join('')
    : '<option value="">(বিভাগ নেই)</option>';
  sel.disabled = !ids.length;
}

function drawMatrix() {
  if (!D.streams.length) {
    $('#matrix').innerHTML = '<p class="muted">আগে বিভাগ যোগ করুন।</p>';
    return;
  }
  $('#matrix').innerHTML = D.classes.map((c) => `
    <div class="matrix-row">
      <b>${esc(c.bn)}</b>
      <div class="matrix-checks">
        ${D.streams.map((st) => `
          <label class="check">
            <input type="checkbox" data-cls="${esc(c.id)}" data-stream="${esc(st.id)}"
              ${c.streams.includes(st.id) ? 'checked' : ''}> ${esc(st.bn)}
          </label>`).join('')}
      </div>
    </div>`).join('');
}

function draw() {
  $('#feat-courses').checked = !!D.features.courses;

  $('#l-subjects').innerHTML = D.subjects.map((s, i) =>
    row(`<b>${esc(s.bn)}</b> — ${s.papers.length ? s.papers.length + ' টি পত্র' : 'পত্র নেই'}`, 'subject', i)).join('')
    || '<li class="muted">কোনো বিষয় নেই</li>';

  $('#l-streams').innerHTML = D.streams.map((st, i) =>
    row(`<b>${esc(st.bn)}</b> (${esc(st.id)})`, 'stream', i)).join('')
    || '<li class="muted">কোনো বিভাগ নেই</li>';

  $('#l-chapters').innerHTML = D.chapters.map((c, i) => {
    const sub = subById(c.subject);
    const cls = classById(c.class);
    const st = c.stream ? streamById(c.stream) : null;
    const where = [sub && sub.bn, cls && cls.bn, st && st.bn].filter(Boolean).join(' / ');
    return row(`<b>${esc(c.bn)}</b> — ${esc(where)} — ${c.pdf ? 'PDF আছে' : 'PDF নেই'}`, 'chapter', i);
  }).join('') || '<li class="muted">কোনো অধ্যায় নেই</li>';

  $('#l-courses').innerHTML = D.courses.map((c, i) =>
    row(`<b>${esc(c.bn)}</b> — ${esc(c.status)} — ${c.price === 0 ? 'বিনামূল্যে' : '৳ ' + c.price}`, 'course', i)).join('')
    || '<li class="muted">কোনো কোর্স নেই</li>';

  drawMatrix();
  fillSelects();
}

/* ---------- Validation ---------- */

/* একটি অধ্যায়ের সারি যাচাই। ভুল হলে বাংলা বার্তা, ঠিক হলে null */
function validateChapter(r) {
  const sub = subById(r.subject);
  if (!sub) return `বিষয় "${r.subject}" পাওয়া যায়নি`;

  const paper = Number(r.paper || 0);
  if (sub.papers.length) {
    if (!Number.isInteger(paper) || paper < 0 || paper >= sub.papers.length) {
      return `"${sub.bn}" বিষয়ের পত্র নম্বর ০ থেকে ${sub.papers.length - 1} এর মধ্যে হবে`;
    }
  } else if (paper !== 0) {
    return `"${sub.bn}" বিষয়ে পত্র নেই, পত্র নম্বর 0 দিন`;
  }

  const cls = classById(r.class);
  if (!cls) return `শ্রেণি "${r.class}" পাওয়া যায়নি`;

  const needsStream = cls.streams.length > 0;
  if (needsStream && !r.stream) return `"${cls.bn}" এর জন্য বিভাগ লাগবে`;
  if (!needsStream && r.stream) return `"${cls.bn}" এ বিভাগ নেই, বিভাগ ফাঁকা রাখুন`;
  if (needsStream && !cls.streams.includes(r.stream)) {
    return `"${cls.bn}" এ "${r.stream}" বিভাগ নেই`;
  }
  if (!r.bn) return 'অধ্যায়ের নাম (বাংলা) ফাঁকা';
  return null;
}

function toChapter(r) {
  return {
    subject: r.subject,
    paper: Number(r.paper || 0),
    class: r.class,
    stream: r.stream || null,
    bn: r.bn,
    en: r.en || r.bn,
    pdf: r.pdf || '',
    order: Number(r.order) || 0
  };
}

/* ---------- CSV ---------- */

/* কমা ও উদ্ধৃতি সহ CSV পার্স */
function parseCSV(text) {
  const rows = [];
  let cur = [];
  let field = '';
  let inQ = false;
  const s = text.replace(/^\uFEFF/, '');

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQ) {
      if (ch === '"' && s[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') inQ = false;
      else field += ch;
    } else if (ch === '"') {
      inQ = true;
    } else if (ch === ',') {
      cur.push(field); field = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      cur.push(field); field = '';
      rows.push(cur); cur = [];
    } else {
      field += ch;
    }
  }
  if (field !== '' || cur.length) { cur.push(field); rows.push(cur); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

const CSV_HEADER = ['subject', 'paper', 'class', 'stream', 'bn', 'en', 'pdf', 'order'];
const CSV_SAMPLE = [
  CSV_HEADER.join(','),
  'bangla,0,c9,science,গদ্য সংকলন,Prose Collection,https://example.com/bangla-9-1.pdf,1',
  'math,0,c5,,ভগ্নাংশ,Fractions,,2',
  'physics,0,hsc,humanities,পদার্থ অধ্যায় ১,Physics Ch 1,,1'
].join('\n');

function bulkRun() {
  const report = $('#csv-report');
  const text = $('#csv-text').value.trim();
  if (!text) {
    report.innerHTML = '<div class="notice">CSV ফাইল বেছে নিন অথবা লেখা পেস্ট করুন।</div>';
    return;
  }

  const rows = parseCSV(text);
  let header = CSV_HEADER;
  let dataRows = rows;
  let firstLine = 1;
  if (rows[0] && rows[0][0].trim().toLowerCase() === 'subject') {
    header = rows[0].map((h) => h.trim().toLowerCase());
    dataRows = rows.slice(1);
    firstLine = 2;
  }

  const missing = ['subject', 'paper', 'class', 'bn'].filter((k) => !header.includes(k));
  if (missing.length) {
    report.innerHTML = `<div class="notice">Header-এ এই কলামগুলো নেই: ${esc(missing.join(', '))}</div>`;
    return;
  }

  const errors = [];
  const good = [];
  dataRows.forEach((cells, idx) => {
    const lineNo = idx + firstLine;
    const obj = {};
    header.forEach((k, i) => { obj[k] = (cells[i] ?? '').trim(); });
    const err = validateChapter(obj);
    if (err) errors.push(`সারি ${lineNo}: ${err}`);
    else good.push(toChapter(obj));
  });

  if (errors.length) {
    report.innerHTML = `
      <div class="notice"><b>${errors.length} টি সারিতে ভুল আছে। কোনোটিই যোগ হয়নি।</b>
        <ul class="err-list">${errors.map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
      </div>`;
    return;
  }

  D.chapters.push(...good);
  markDirty();
  draw();
  $('#csv-text').value = '';
  $('#csv-file').value = '';
  report.innerHTML = `<div class="ok">${good.length} টি অধ্যায় যোগ হয়েছে। এখন content.json ডাউনলোড করে সংরক্ষণ করুন।</div>`;
}

/* ---------- Events ---------- */

$('#feat-courses').addEventListener('change', (e) => {
  D.features.courses = e.target.checked;
  markDirty();
});

$('#chap-subject').addEventListener('change', () => { fillPapers(); });
$('#chap-class').addEventListener('change', () => { fillStreams(); });

$('#f-subject').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const bn = f.bn.value.trim();
  const en = f.en.value.trim() || bn;
  const id = slug(en);
  if (idTaken(D.subjects, id)) { alert('এই ID আগে থেকেই আছে। English নাম একটু বদলান।'); return; }
  D.subjects.push({
    id, bn, en, color: f.color.value,
    papers: f.papers.value.split(',').map((x) => x.trim()).filter(Boolean)
  });
  f.reset();
  f.color.value = '#1D4ED8';
  markDirty();
  draw();
});

$('#f-stream').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const bn = f.bn.value.trim();
  const en = f.en.value.trim() || bn;
  const id = slug(en);
  if (idTaken(D.streams, id)) { alert('এই বিভাগ আগে থেকেই আছে।'); return; }
  D.streams.push({ id, bn, en });
  f.reset();
  markDirty();
  draw();
});

/* শ্রেণি-বিভাগ ম্যাট্রিক্স */
$('#matrix').addEventListener('change', (e) => {
  const cb = e.target;
  if (!cb.matches('input[data-cls][data-stream]')) return;
  const cls = classById(cb.dataset.cls);
  if (!cls) return;
  const sid = cb.dataset.stream;
  cls.streams = cb.checked
    ? [...new Set([...cls.streams, sid])]
    : cls.streams.filter((x) => x !== sid);
  markDirty();
  fillStreams();
});

$('#f-chapter').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const r = {
    subject: f.subject.value,
    paper: f.paper.value,
    class: f.class.value,
    stream: $('#chap-stream').disabled ? '' : f.stream.value,
    bn: f.bn.value.trim(),
    en: f.en.value.trim(),
    pdf: f.pdf.value.trim(),
    order: f.order.value
  };
  const err = validateChapter(r);
  if (err) { alert(err); return; }
  D.chapters.push(toChapter(r));
  f.bn.value = ''; f.en.value = ''; f.pdf.value = ''; f.order.value = '0';
  markDirty();
  draw();
});

$('#f-course').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const bn = f.bn.value.trim();
  const en = f.en.value.trim() || bn;
  D.courses.push({
    id: slug(en),
    bn,
    en,
    price: Math.max(0, Number(f.price.value) || 0),
    status: f.status.value,
    desc_bn: f.desc_bn.value.trim(),
    desc_en: f.desc_en.value.trim()
  });
  f.reset();
  f.price.value = '0';
  markDirty();
  draw();
});

$('#csv-run').addEventListener('click', bulkRun);
$('#csv-clear').addEventListener('click', () => {
  $('#csv-text').value = '';
  $('#csv-file').value = '';
  $('#csv-report').innerHTML = '';
});
$('#csv-file').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  $('#csv-text').value = await file.text();
  bulkRun();
});
$('#csv-template').addEventListener('click', () => {
  const blob = new Blob(['\uFEFF' + CSV_SAMPLE + '\n'], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'chapters-template.csv';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-del]');
  if (!btn) return;
  const [kind, idx] = btn.dataset.del.split(':');
  const i = Number(idx);
  if (!confirm('মুছে ফেলতে চান? এটি সাইট থেকে সরে যাবে।')) return;

  if (kind === 'subject') {
    const id = D.subjects[i].id;
    D.subjects.splice(i, 1);
    D.chapters = D.chapters.filter((c) => c.subject !== id);
  }
  if (kind === 'stream') {
    const id = D.streams[i].id;
    D.streams.splice(i, 1);
    D.classes.forEach((c) => { c.streams = c.streams.filter((x) => x !== id); });
    D.chapters = D.chapters.filter((c) => c.stream !== id);
  }
  if (kind === 'chapter') D.chapters.splice(i, 1);
  if (kind === 'course') D.courses.splice(i, 1);

  markDirty();
  draw();
});

$('#dl').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'content.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  markClean();
});

$('#imp').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!Array.isArray(parsed.subjects) || !Array.isArray(parsed.classes)) {
      throw new Error('bad shape');
    }
    D = normalise(parsed);
    draw();
    markClean();
    alert('content.json যোগ হয়েছে।');
  } catch (err) {
    alert('ফাইলটি সঠিক content.json নয়।');
  }
  e.target.value = '';
});

window.addEventListener('beforeunload', (e) => {
  if (dirty) { e.preventDefault(); e.returnValue = ''; }
});

load();
