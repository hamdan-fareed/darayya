'use strict';
// The app's name lives here and nowhere else, so renaming it is one edit.
const APP_NAME = 'Darayya';
const STORE = 'planner-mockup-1';
const MIN = 6e4, HOUR = 36e5, DAY = 864e5, HOUR_PX = 52;

const CITIES = {
  Bengaluru: [12.972, 77.594], Chennai: [13.083, 80.270], Delhi: [28.614, 77.209], Hyderabad: [17.385, 78.487],
  Kochi: [9.931, 76.267], Kolkata: [22.573, 88.364], Lucknow: [26.847, 80.946], Mumbai: [19.076, 72.878], Srinagar: [34.084, 74.797],
};
const SALAH = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
const PRIO = { high: ['High', '#dc4c3e'], medium: ['Medium', '#ec9a3c'], low: ['Low', '#3563d8'] };
const REPEAT = { '': 'Does not repeat', day: 'Every day', weekday: 'Every weekday', week: 'Every week' };

// ---------- small helpers ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Math.random().toString(36).slice(2, 10);
const pad = n => String(n).padStart(2, '0');
const keyOf = d => { d = new Date(d); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const midnight = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return keyOf(new Date(y, m - 1, d + n)); };
const clock = t => { const d = new Date(t), h = d.getHours(); return `${h % 12 || 12}:${pad(d.getMinutes())}${h < 12 ? 'am' : 'pm'}`; };
const hm = m => `${Math.floor(m / 60)}:${pad(Math.round(m % 60))}`;
const long = m => { m = Math.max(0, Math.round(m)); const h = Math.floor(m / 60); return h ? `${h}h${m % 60 ? ` ${m % 60}m` : ''}` : `${m}m`; };
const wd = k => new Date(midnight(k)).toLocaleDateString('en', { weekday: 'short' });
const greg = k => new Date(midnight(k)).toLocaleDateString('en', { month: 'short', day: 'numeric' });
const sum = a => a.reduce((n, t) => n + (t.done ? 0 : t.est || 0), 0);

const P = {
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01', target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
  folder: 'M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z', left: 'm15 6-6 6 6 6', right: 'm9 6 6 6-6 6',
  panelL: 'M4 5h16v14H4ZM9 5v14', panelR: 'M4 5h16v14H4ZM15 5v14', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4',
  cal: 'M4 6h16v14H4ZM4 10h16M8 3v4M16 3v4', board: 'M4 5h6v14H4ZM14 5h6v9h-6Z', check: 'm5 12 5 5 9-10', plus: 'M12 5v14M5 12h14',
  updown: 'm8 9 4-4 4 4M8 15l4 4 4-4', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2', repeat: 'M4 11V9a3 3 0 0 1 3-3h11M15 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H6M9 21l-3-3 3-3',
  sub: 'M6 4v9a3 3 0 0 0 3 3h5M18 16a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z', note: 'M5 7h14M5 12h14M5 17h9', flag: 'M6 21V4h12l-3 4 3 4H6', tag: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8 11l4 4 4-4',
  dots: 'M12 6h.01M12 12h.01M12 18h.01', play: 'M8 5v14l11-7Z', x: 'M6 6l12 12M18 6 6 18', trash: 'M5 7h14M10 4h4M7 7l1 13h8l1-13', copy: 'M8 8h12v12H8ZM4 16V4h12',
  chart: 'M5 20v-7M12 20V5M19 20v-10', pen: 'M4 20l1-4L16 5l3 3L8 19Z',
  gear: 'M4 7h9M19 7h1M4 17h1M11 17h9M16 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z', key: 'M3 7h18v10H3ZM7 11h.01M11 11h.01M15 11h.01M8 14h8', moon: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10Z', arrow: 'M5 12h14M13 6l6 6-6 6', stop: 'M7 7h10v10H7Z',
};
const ic = (n, s = 15) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const LOGO = '<img src="icons/icon-small.svg" width="26" height="26" alt="">';
// Each list's logo. Tiny sizes use a simpler drawing, because the fine lines blur. Lists people add get the diamond.
const LIST_ART = { dump: 'brain', work: 'briefcase', personal: 'lantern' };
const listIcon = (id, s = 22) => `<img class="lico" src="icons/list-${LIST_ART[id] || 'other'}${s < 40 || !LIST_ART[id] ? '-small' : ''}.svg" width="${s}" height="${s}" alt="">`;

// ---------- state ----------
let S, ui = { drag: null, modal: null, plan: 0, tab: 'islamic', drafts: {}, comp: null, edit: null, pop: null, stat: { range: 30, by: 'n', id: null } }, undo = [];

function defaults() {
  return {
    v: 1, tasks: [], view: 'tasks', side: 'lists', list: 'dump', left: true, right: true, focus: false, anchor: null, filter: [], timer: null, planned: '',
    lists: [{ id: 'dump', name: 'Brain Dump' }, { id: 'work', name: 'Work' }, { id: 'personal', name: 'Personal' }],
    labels: [{ id: 'deep', name: 'Deep Work', color: '#8a3350' }, { id: 'admin', name: 'Admin', color: '#eb9a4b' }, { id: 'work', name: 'Work', color: '#3b7dd8' }, { id: 'pers', name: 'Personal', color: '#3f9d78' }, { id: 'deen', name: 'Deen', color: '#0f8f86' }],
    set: { maghrib: true, salah: true, hijri: true, adjust: 0, city: 'Bengaluru', lat: 12.972, lng: 77.594, method: 'karachi', asr: 'standard', brk: 20, rollover: true, focusMin: 25, breakMin: 5, defLabel: 'pers', defEst: 0 },
  };
}
function load() {
  S = defaults();
  try { const raw = JSON.parse(localStorage.getItem(STORE)); if (raw && raw.v === 1) { S = { ...S, ...raw, set: { ...S.set, ...raw.set } }; upgrade(); return; } } catch (e) { /* start fresh */ }
  S.sampleV = 2; // a new visitor starts empty, and never gets made-up history
}
// Older saves have no history. Keep every task, and give the sample habit something to show in Stats.
function upgrade() {
  S.tasks.forEach(t => { if (IN_MIN[t.unit] && t.count) { t.act = Math.max(t.act || 0, t.count * IN_MIN[t.unit]); t.count = 0; } }); // minutes and hours now live in time spent
  S.labels.forEach(l => { if (l.id === 'deep' && l.color === '#5b5bd6') l.color = '#8a3350'; }); // the old purple sample colour
  if (S.sampleV) return; S.sampleV = 2;
  if (!S.labels.some(l => l.name.toLowerCase() === 'work')) S.labels.push({ id: 'work', name: 'Work', color: '#3b7dd8' });
  const q = S.tasks.find(t => t.title === 'Read Quran' && t.series && t.day >= today());
  if (q) sampleHistory(q.series);
}
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* storage unavailable */ } }
function change(fn, note) {
  undo.push(JSON.stringify(S.tasks)); if (undo.length > 50) undo.shift();
  fn(); render(); if (note) toast(note, true);
}
function undoLast() { if (undo.length) { S.tasks = JSON.parse(undo.pop()); render(); toast('Undone'); } }

// ---------- the Islamic day ----------
const timesCache = {};
function times(k) {
  const s = S.set, id = [k, s.lat, s.lng, s.method, s.asr].join();
  return timesCache[id] || (timesCache[id] = prayerTimes(k, s));
}
// A day is named after its daytime. With "start at Maghrib" it opens at the sunset of the evening before.
const dayStart = k => S.set.maghrib ? times(addDays(k, -1)).maghrib : midnight(k);
const dayEnd = k => dayStart(addDays(k, 1));
function dayOf(t) { const k = keyOf(t); return t >= dayEnd(k) ? addDays(k, 1) : k; }
const today = () => dayOf(Date.now());
function blocks(k) {
  const a = times(addDays(k, -1)), b = times(k), s = dayStart(k), e = dayEnd(k);
  const marks = S.set.maghrib
    ? [['maghrib', a.maghrib], ['isha', a.isha], ['fajr', b.fajr], ['dhuhr', b.dhuhr], ['asr', b.asr]]
    : [['night', s], ['fajr', b.fajr], ['dhuhr', b.dhuhr], ['asr', b.asr], ['maghrib', b.maghrib], ['isha', b.isha]];
  return marks.map(([id, t], i) => ({ id, name: SALAH[id] || 'Before Fajr', start: t, end: i + 1 < marks.length ? marks[i + 1][1] : e }));
}
const blockAt = (k, t) => (blocks(k).find(b => t >= b.start && t < b.end) || {}).id || null;
function nextSalah(now = Date.now()) {
  const k = keyOf(now);
  for (const d of [k, addDays(k, 1)]) for (const p of ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) if (times(d)[p] > now) return { id: p, t: times(d)[p] };
}
// Never start a task on top of a salah break: move it to just after.
function clearOfSalah(k, t) {
  if (!S.set.salah) return t;
  const b = blocks(k).find(b => SALAH[b.id] && t >= b.start && t < b.start + S.set.brk * MIN);
  return b ? Math.ceil((b.start + S.set.brk * MIN) / (5 * MIN)) * 5 * MIN : t;
}
const crosses = t => S.set.salah && t.start ? blocks(t.day).find(b => SALAH[b.id] && b.start > t.start && b.start < t.start + (t.est || 30) * MIN) : null;
function label(k) {
  if (!S.set.hijri) return { main: greg(k), sub: '' };
  const h = hijriDate(k, S.set.adjust);
  return { main: `${h.day} ${h.month}`, sub: greg(k) };
}

// ---------- tasks ----------
const task = id => S.tasks.find(t => t.id === id);
const shown = t => !S.filter.length || S.filter.includes(t.label);
const onDay = k => S.tasks.filter(t => t.day === k && !t.tpl && shown(t)).sort((a, b) => a.done - b.done || (a.start || 0) - (b.start || 0) && (a.start && b.start ? a.start - b.start : 0) || a.order - b.order);
const inList = l => S.tasks.filter(t => !t.day && !t.tpl && t.list === l && shown(t)).sort((a, b) => a.done - b.done || a.order - b.order);
function make(o) {
  return { id: uid(), title: '', day: null, list: 'dump', block: null, start: null, est: 0, act: 0, count: 0, unit: null, goal: 0, moved: 0, doneAt: null, label: null, due: null, prio: null, notes: '', subs: [], repeat: '', series: null, done: false, order: S.tasks.length ? Math.max(...S.tasks.map(t => t.order)) + 1 : 0, ...o };
}
const putOff = (t, k) => { if (t.day && k > t.day && !t.done) t.moved = (t.moved || 0) + 1; }; // counts for Stats
function schedule(t, start) {
  let k = dayOf(start); start = clearOfSalah(k, start); k = dayOf(start);
  putOff(t, k); t.start = start; t.day = k; t.block = blockAt(k, start); if (!t.est) t.est = 30;
}
function timeOnDay(k, h, m) { // the moment a clock time falls inside day k
  for (const d of [k, addDays(k, -1)]) { const t = midnight(d) + h * HOUR + m * MIN; if (t >= dayStart(k) && t < dayEnd(k)) return t; }
  return midnight(k) + h * HOUR + m * MIN;
}
// Understands: tomorrow, at 2pm, after asr, 45m, [label]
function parse(text, base = {}) {
  const o = { ...base }; let s = ` ${text} `;
  const given = !!base.day;
  const eat = (re, fn) => { const m = s.match(re); if (m) { fn(m); s = s.replace(m[0], ' '); } };
  eat(/^\s*\/([fzdami])(?=\s)/i, m => { o.block = SLASH[m[1].toLowerCase()]; o.start = null; });
  eat(/\s\[([^\]]+)\](?=\s)/, m => { const l = S.labels.find(l => l.name.toLowerCase().startsWith(m[1].trim().toLowerCase())); if (l) o.label = l.id; });
  eat(/\s(today|tomorrow)(?=\s)/i, m => { o.day = m[1].toLowerCase() === 'today' ? today() : addDays(today(), 1); });
  eat(/\s(\d+(?:\.\d+)?)\s?(m|min|mins|h|hr|hrs)(?=\s)/i, m => { o.est = Math.round(m[1] * (m[2][0].toLowerCase() === 'h' ? 60 : 1)); });
  eat(/\safter (fajr|dhuhr|asr|maghrib|isha)(?=\s)/i, m => { o.block = m[1].toLowerCase(); o.start = null; });
  eat(/\sat (\d{1,2})(?::(\d{2}))?\s?(am|pm)(?=\s)/i, m => { o.day = o.day || today(); o.start = timeOnDay(o.day, m[1] % 12 + (m[3].toLowerCase() === 'pm' ? 12 : 0), +(m[2] || 0)); if (!given && !/\b(today|tomorrow)\b/i.test(text) && o.start < Date.now()) { o.day = addDays(o.day, 1); o.start = timeOnDay(o.day, new Date(o.start).getHours(), +(m[2] || 0)); } });
  if (o.block && !o.day) o.day = nextDayFor(o.block);
  o.title = s.trim().replace(/\s+/g, ' ');
  return o;
}
function place(t, zone, beforeId) { // drop a card into a list or a day
  if (t.tpl && !zone.tpl) { t = { ...JSON.parse(JSON.stringify(t)), id: uid(), tpl: false }; S.tasks.push(t); }
  if (zone.day) putOff(t, zone.day);
  const sameDay = t.day === (zone.day || null);
  t.day = zone.day || null; if (zone.list) t.list = zone.list;
  if (!t.day) { t.start = null; t.block = null; }
  else if (zone.block !== undefined) { t.block = zone.block || null; if (t.start && (!sameDay || blockAt(t.day, t.start) !== t.block)) t.start = null; }
  else if (!sameDay) { t.start = null; }
  const peers = (t.day ? S.tasks.filter(x => x.day === t.day) : S.tasks.filter(x => !x.day && x.list === t.list)).filter(x => x !== t).sort((a, b) => a.order - b.order);
  const i = beforeId ? peers.findIndex(x => x.id === beforeId) : peers.length;
  peers.splice(i < 0 ? peers.length : i, 0, t); peers.forEach((x, n) => { x.order = n; });
}
function setRepeat(t, rule) {
  if (t.series) {
    S.tasks = S.tasks.filter(x => x === t || x.series !== t.series || x.done || x.count || x.act || !x.day || x.day <= t.day);
    S.tasks.forEach(x => { if (x.series === t.series) x.repeat = rule; });
  }
  t.repeat = rule; if (!rule) return; // the series id stays, so its history still shows in Stats
  t.series = t.series || uid(); t.day = t.day || (t.block ? nextDayFor(t.block) : today());
  fillRepeats(t);
}
function fillRepeats(t) { // keep three weeks of a repeating task ready
  const until = addDays(today(), 21);
  for (let i = 1, k; (k = addDays(t.day, i)) <= until; i++) {
    const dow = new Date(midnight(k)).getDay();
    if (t.repeat === 'weekday' && (dow === 0 || dow === 6) || t.repeat === 'week' && i % 7) continue;
    const c = make({ ...t, id: uid(), day: k, done: false, doneAt: null, act: 0, count: 0, moved: 0, start: null, subs: t.subs.map(s => ({ ...s, done: false })) });
    if (t.start) { const d = new Date(t.start); schedule(c, timeOnDay(k, d.getHours(), d.getMinutes())); }
    S.tasks.push(c);
  }
}
function topUp() {
  const last = {}; S.tasks.forEach(t => { if (t.series && t.repeat && t.day && (!last[t.series] || t.day > last[t.series].day)) last[t.series] = t; });
  Object.values(last).forEach(fillRepeats);
}
function rollover() {
  topUp();
  if (!S.set.rollover) return 0;
  const now = today(); let n = 0;
  S.tasks.forEach(t => { if (t.day && !t.done && !t.tpl && !t.repeat && t.day < now && t.day >= addDays(now, -14)) { putOff(t, now); t.day = now; t.start = null; t.rolled = true; n++; } });
  return n;
}

// ---------- pieces of the screen ----------
const check = t => `<button class="check ${t.done ? 'on' : ''}" data-a="done" data-id="${t.id}" aria-label="${t.done ? 'Mark not done' : 'Mark done'}">${ic('check', 11)}</button>`;
const dueText = d => d === today() ? 'Due today' : d === addDays(today(), 1) ? 'Due tomorrow' : `${d < today() ? 'Was due' : 'Due'} ${greg(d)}`;
function card(t) {
  if (ui.edit === t.id) return editCard(t);
  const l = S.labels.find(l => l.id === t.label), m = [];
  if (l) m.push(`<span><i class="dot" style="background:${l.color}"></i>${esc(l.name)}</span>`);
  if (t.unit) m.push(`<button class="logc ${t.goal && amount(t) >= t.goal ? 'full' : ''}" data-a="log" data-id="${t.id}" title="Log ${esc(t.unit)}">${ic('chart', 11)}${nice(amount(t))}${t.goal ? `/${nice(t.goal)}` : ''} ${esc(t.unit)}</button>`);
  if (t.prio) m.push(`<span style="color:${PRIO[t.prio][1]}" title="${PRIO[t.prio][0]} priority">${ic('flag', 11)}</span>`);
  if (t.start) m.push(`<span>${clock(t.start)}</span>`);
  if (t.repeat) m.push(`<span title="${REPEAT[t.repeat]}">${ic('repeat', 11)}</span>`);
  if (t.subs.length) m.push(`<span>${ic('sub', 11)}${t.subs.filter(s => s.done).length}/${t.subs.length}</span>`);
  if (t.notes) m.push(`<span title="Has notes">${ic('note', 11)}</span>`);
  if (t.due) m.push(`<span>${ic('target', 11)}${dueText(t.due)}</span>`);
  const run = S.timer && S.timer.id === t.id;
  return `<div class="card ${t.done ? 'done' : ''}" draggable="true" data-card="${t.id}" data-a="open" data-id="${t.id}">
    <div class="row">${check(t)}<span class="t">${esc(t.title)}</span><button class="time" data-a="log" data-id="${t.id}" title="Set or log time">${hm(t.est)}</button></div>
    ${m.length ? `<div class="meta">${m.join('')}</div>` : ''}
    ${run ? `<div class="running">${ic('clock', 12)}<span data-live>Timer running</span></div>` : ''}${t.tpl ? '<div class="tpl">Task template</div>' : ''}<button class="pen" data-a="edit" data-id="${t.id}" title="Edit here (or double-click)" aria-label="Edit here">${ic('pen', 12)}</button></div>`;
}

function dayBody(k, id = k) {
  const all = onDay(k);
  let h = adder(id, sum(all), `data-day="${k}"`);
  if (!S.set.salah) return h + `<div class="zone" data-zone data-day="${k}">${all.map(card).join('')}</div>`;
  const bs = blocks(k), ids = bs.map(b => b.id), loose = all.filter(t => !ids.includes(t.block));
  h += `<div class="zone" data-zone data-day="${k}" data-block="">${loose.map(card).join('')}</div>`;
  return h + bs.map(b => {
    const mine = all.filter(t => t.block === b.id), used = sum(mine), room = (b.end - b.start) / MIN - (SALAH[b.id] ? S.set.brk : 0);
    return `<div class="salahrow" title="${long(room)} free in this part of the day"><b>${b.name}</b><u>${b.id === 'night' ? '' : clock(b.start)}</u><i></i>${used ? `<u class="${used > room ? 'over' : ''}">${hm(used)} / ${hm(room)}</u>` : ''}</div>
      <div class="zone" data-zone data-day="${k}" data-block="${b.id}">${mine.map(card).join('')}</div>`;
  }).join('');
}
function dayHead(k, tools = true) {
  const l = label(k), now = k === today();
  const starts = S.set.maghrib ? `from ${now && tools ? '' : `${wd(addDays(k, -1))} `}${clock(dayStart(k))}` : ''; // today also needs room for Plan and Focus
  return `<div class="colhead"><div><b>${wd(k)}</b><span>${l.main}</span>${now ? '<em>Today</em>' : ''}</div>
    <div class="l2"><small>${[l.sub, starts].filter(Boolean).join(' · ')}</small>${now && tools ? `<button class="do" data-a="plan">Plan</button><button class="do" data-a="focus">${S.focus ? 'Exit' : 'Focus'}</button>` : ''}</div></div>`;
}
const column = k => `<div class="col">${dayHead(k)}<div class="scroll" data-keep="col-${k}"><div class="stack">${dayBody(k)}</div></div></div>`;

function lanes(ts) { // side-by-side layout for overlapping tasks
  const out = []; let group = [], end = 0;
  const flush = () => { const n = Math.max(0, ...group.map(g => g.lane)) + 1; group.forEach(g => { g.of = n; out.push(g); }); group = []; };
  ts.sort((a, b) => a.start - b.start).forEach(t => {
    const e = t.start + Math.max(t.est || 30, 15) * MIN;
    if (t.start >= end) { flush(); end = 0; }
    let lane = 0; while (group.some(g => g.lane === lane && g.e > t.start)) lane++;
    group.push({ t, e, lane }); end = Math.max(end, e);
  });
  flush(); return out;
}
const nearSalah = (t, b) => t > b.start - 26 * MIN && t < b.start + 42 * MIN; // hide hour labels under a prayer's name
function timeline(k, axis = true) {
  const s = dayStart(k), e = dayEnd(k), y = t => (t - s) / HOUR * HOUR_PX;
  let h = '';
  const bs = S.set.salah ? blocks(k).filter(b => SALAH[b.id]) : [];
  for (let t = Math.ceil(s / HOUR - .5) * HOUR + (new Date(s).getTimezoneOffset() % 60 ? 30 * MIN : 0); t < e; t += HOUR) {
    if (t < s) continue;
    const near = bs.some(b => nearSalah(t, b)) || (axis && t - s < 10 * MIN);
    h += `<div class="hr" style="top:${y(t)}px">${axis && !near ? `<span>${clock(t).replace(':00', ' ').toUpperCase()}</span>` : ''}</div>`;
  }
  if (S.set.salah) {
    bs.forEach(b => { h += `<div class="sal" style="top:${y(b.start)}px;height:${S.set.brk / 60 * HOUR_PX}px">${axis ? `<span>${b.name}<small>${clock(b.start)}</small></span>` : ''}</div>`; });
    h += `<div class="sun" style="top:${y(times(k).sunrise)}px;${axis ? '' : 'left:0'}">${axis ? `<span>Sunrise ${clock(times(k).sunrise)}</span>` : ''}</div>`;
  }
  const now = Date.now(), evs = lanes(S.tasks.filter(t => t.day === k && t.start && !t.tpl && shown(t))).map(({ t, lane, of }) => {
    const c = (S.labels.find(l => l.id === t.label) || { color: '#64748b' }).color, x = crosses(t), px = Math.max(20, (t.est || 30) / 60 * HOUR_PX - 1);
    return `<div class="ev ${t.done ? 'done' : ''}" draggable="true" data-card="${t.id}" data-a="open" data-id="${t.id}" title="${esc(t.title)}" style="top:${y(t.start)}px;height:${px}px;left:calc(${lane / of * 100}% + 2px);width:calc(${100 / of}% - 6px);background:${c};color:#fff">${check(t)}<div><b>${esc(t.title)}</b>${px > 32 ? `<small>${clock(t.start)} – ${clock(t.start + t.est * MIN)}${x ? ` · crosses ${x.name}` : ''}</small>` : ''}</div><i class="rz" data-rz="${t.id}"></i></div>`;
  }).join('');
  if (now >= s && now < e) h += `<div class="nowl" style="top:${y(now)}px;${axis ? 'left:54px' : ''}"></div>`;
  return `<div class="tl" data-tl="${k}" style="height:${y(e)}px">${h}<div class="grid">${evs}</div></div>`;
}
const timebox = (k, keep = 'tl') => `<div class="tlhead">${wd(k)} <mark>${S.set.hijri ? hijriDate(k, S.set.adjust).day : +k.slice(8)}</mark>${S.set.maghrib ? `<small>Maghrib ${wd(addDays(k, -1))} to Maghrib ${wd(k)}</small>` : ''}</div>
  <div class="scroll" data-keep="${keep}" data-now="${k}">${timeline(k)}</div>`;

function leftPanel() {
  let body;
  if (S.side === 'lists') {
    const l = S.lists.find(l => l.id === S.list) || S.lists[0], ts = inList(l.id);
    body = `<div class="head">${listIcon(l.id)}<button class="name" data-a="lists">${esc(l.name)}${ic('updown', 12)}</button></div>
      <div class="scroll" data-keep="left"><div class="stack">${adder('list', sum(ts), `data-list="${l.id}"`)}<div class="zone" data-zone data-list="${l.id}">${ts.map(card).join('') || `<div class="empty">${listIcon(l.id, 84)}Everything on your mind goes here. No dates, no sorting.</div>`}</div></div></div>`;
  } else if (S.side === 'due') {
    const ts = S.tasks.filter(t => t.due && !t.done && !t.tpl && shown(t)).sort((a, b) => a.due < b.due ? -1 : 1);
    body = `<div class="head">Due dates</div><div class="scroll" data-keep="left"><div class="stack">${ts.map(card).join('') || '<div class="empty">Tasks with a due date show up here.</div>'}</div></div>`;
  } else {
    const ts = S.tasks.filter(t => t.tpl);
    body = `<div class="head">Task templates</div><div class="scroll" data-keep="left"><div class="stack">${ts.map(card).join('') || '<div class="empty">Open a task’s menu and choose “Save as template”.</div>'}</div></div>`;
  }
  const seg = [['lists', 'list', 'Lists'], ['due', 'target', 'Due dates'], ['tpl', 'folder', 'Templates']];
  return `<aside class="left"><div class="bar"><span class="logo">${LOGO}${esc(APP_NAME)}</span><i class="grow"></i><div class="seg">${seg.map(([id, i, n]) => `<button class="${S.side === id ? 'on' : ''}" data-a="side" data-v="${id}" title="${n}" aria-label="${n}" style="padding:0 6px">${ic(i, 13)}</button>`).join('')}</div></div>${body}</aside>`;
}
function middle() {
  const n = nextSalah(), now = today(), a = S.anchor || now, cal = S.view === 'calendar', stats = S.view === 'stats';
  const title = S.set.hijri ? `${hijriDate(a, S.set.adjust).month} ${hijriDate(a, S.set.adjust).year}` : new Date(midnight(a)).toLocaleDateString('en', { month: 'short', year: 'numeric' });
  let body;
  if (stats) body = statsView();
  else if (cal) {
    const first = addDays(a, -new Date(midnight(a)).getDay()), days = [...Array(7)].map((_, i) => addDays(first, i));
    const s = dayStart(a), bs = S.set.salah ? blocks(a).filter(b => SALAH[b.id]) : []; let ax = '';
    for (let t = Math.ceil(s / HOUR - .5) * HOUR + (new Date(s).getTimezoneOffset() % 60 ? 30 * MIN : 0); t < dayEnd(a); t += HOUR) if (t >= s && !bs.some(b => nearSalah(t, b))) ax += `<div class="hr" style="background:none;top:${(t - s) / HOUR * HOUR_PX}px"><span>${clock(t).replace(':00', ' ').toUpperCase()}</span></div>`;
    bs.forEach(b => { ax += `<div class="sal" style="border:0;background:none;top:${(b.start - s) / HOUR * HOUR_PX}px"><span>${b.name}<small>${clock(b.start)}</small></span></div>`; });
    body = `<div class="week"><div class="heads"><div></div>${days.map(k => { const x = label(k), num = S.set.hijri ? hijriDate(k, S.set.adjust).day : +k.slice(8); return `<div>${wd(k)} ${k === now ? `<mark>${num}</mark>` : num}<small>${x.sub || '&nbsp;'}</small></div>`; }).join('')}</div>
      <div class="scroll" data-keep="week" data-now="${now}"><div class="body"><div class="axis">${ax}</div>${days.map(k => timeline(k, false)).join('')}</div></div></div>`;
  } else {
    const days = S.focus ? [now] : [...Array(10)].map((_, i) => addDays(a, i));
    body = `<div class="scroll ${S.focus ? 'focus' : ''}" data-keep="cols" style="overflow-y:hidden"><div class="cols">${days.map(column).join('')}</div></div>`;
  }
  return `<main class="mid"><div class="bar"><button class="ic" data-a="left" aria-label="Show or hide the left panel">${ic('panelL')}</button>${cal ? `<b style="font-size:14px;white-space:nowrap">${title}</b>` : ''}
    <button class="btn" data-a="today">Today</button><button class="ic" data-a="move" data-v="-1" aria-label="Earlier">${ic('left')}</button><button class="ic" data-a="move" data-v="1" aria-label="Later">${ic('right')}</button><i class="grow"></i>
    ${S.set.salah ? `<button class="next" data-a="settings" data-v="islamic" title="Prayer settings">${ic('moon', 13)}<span id="count">${long((n.t - Date.now()) / MIN)} until ${SALAH[n.id]}</span></button>` : ''}
    <button class="btn st ${stats ? 'on' : ''}" data-a="view" data-v="${stats ? 'tasks' : 'stats'}" title="Stats">${ic('chart', 13)}<span>Stats</span></button>
    <button class="ic" data-a="search" aria-label="Search">${ic('search')}</button><button class="btn ${S.filter.length ? 'on' : ''}" data-a="filter">Filter${S.filter.length ? ` (${S.filter.length})` : ''}</button>
    <div class="seg"><button class="${cal ? 'on' : ''}" data-a="view" data-v="calendar" title="Calendar">${ic('cal', 13)}<span>Calendar</span></button><button class="${cal || stats ? '' : 'on'}" data-a="view" data-v="tasks" title="Tasks">${ic('board', 13)}<span>Tasks</span></button></div>
    <button class="avatar" data-a="settings" data-v="general" aria-label="Settings">${ic('gear', 14)}</button><button class="ic" data-a="right" aria-label="Show or hide the right panel">${ic('panelR')}</button></div>
    <div class="view">${body}</div></main>`;
}
function rightPanel() {
  const cal = S.view === 'calendar', k = ui.rday || today();
  const bar = `<div class="bar" style="gap:2px"><span style="display:flex;gap:6px;align-items:center;font-weight:600">${ic(cal ? 'board' : 'clock', 14)}${cal ? 'Tasks' : 'Timebox'}</span><i class="grow"></i><button class="ic" data-a="rmove" data-v="-1" aria-label="Previous day">${ic('left')}</button><button class="btn" data-a="rtoday">Today</button><button class="ic" data-a="rmove" data-v="1" aria-label="Next day">${ic('right')}</button></div>`;
  return `<aside class="right">${bar}${cal ? `${dayHead(k, false)}<div class="scroll" data-keep="rtasks"><div class="stack">${dayBody(k, 'right')}</div></div>` : `${timebox(k)}<div class="status">Drag a task here to give it a time</div>`}</aside>`;
}

// ---------- daily planning, at Maghrib ----------
function planScreen() {
  const k = today(), y = addDays(k, -1), step = ui.plan, all = onDay(k);
  const doneY = S.tasks.filter(t => t.done && t.day === y), rolled = all.filter(t => t.rolled && !t.done);
  const free = blocks(k).reduce((n, b) => n + (b.id === 'isha' || b.id === 'night' ? 0 : (b.end - Math.max(b.start, Math.min(b.end, Date.now()))) / MIN), 0), used = sum(all);
  const H = [null,
    ['Let’s review yesterday', 'See what got done. What you missed has moved to today.'],
    ['What fits before next Maghrib?', 'Drag over only what the next day can hold. The rest can wait.'],
    ['Place it between the prayers', 'Drag each task under a prayer, or onto the Timebox for an exact time.']][step];
  const pcol = (h, p, body) => `<div class="pcol"><h3>${h}</h3><p>${p}</p><div class="scroll" data-keep="p-${h}"><div class="stack">${body}</div></div></div>`;
  const dayCol = pcol(`${wd(k)} ${label(k).main}`, 'Your day', dayBody(k, 'plan'));
  const area = step === 1 ? pcol('Finished yesterday', 'Well done', doneY.map(card).join('') || '<div class="empty">Nothing was ticked off yesterday. That’s fine.</div>') + pcol('What you missed', 'Moved to today', rolled.map(card).join('') || '<div class="empty">Nothing left over.</div>')
    : step === 2 ? pcol('Brain Dump', 'Pick from here', adder('pdump', sum(inList('dump')), 'data-list="dump"') + `<div class="zone" data-zone data-list="dump">${inList('dump').map(card).join('')}</div>`) + dayCol
      : dayCol + `<div class="right">${timebox(k, 'ptl')}</div>`;
  const by = S.labels.map(l => [l, sum(all.filter(t => t.label === l.id))]).filter(x => x[1]);
  return `<div class="plan"><aside><span class="step">Step ${step} of 3</span><h2>${H[0]}</h2><p>${H[1]}</p>
    <div class="stat"><b>${step === 1 ? `${doneY.length} finished` : 'Planned'}</b><span>${long(step === 1 ? doneY.reduce((n, t) => n + (t.act || t.est), 0) : used)}</span></div>
    ${step > 1 ? `<div class="meter"><i style="width:${Math.min(100, used / Math.max(1, free) * 100)}%"></i></div><p>About ${long(free)} of waking time left, not counting after Isha.</p>${by.map(([l, m]) => `<div class="stat"><b style="font-weight:500"><i class="dot" style="background:${l.color};margin-right:7px"></i>${esc(l.name)}</b><span>${long(m)}</span></div>`).join('')}` : ''}
    <i class="grow"></i>${step > 1 ? '<button class="btn" data-a="pstep" data-v="-1">Back</button>' : ''}<button class="go" data-a="pstep" data-v="1">${step === 3 ? 'Start my day' : 'Next step'}${ic('arrow')}</button></aside>
    <div class="area"><button class="x" data-a="pclose" aria-label="Close planning">${ic('x', 13)}</button>${area}</div></div>`;
}

// ---------- windows ----------
const field = (i, n, v) => `<div class="f"><span>${ic(i, 14)}${n}</span><div>${v}</div></div>`;
const opts = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === String(v ?? '') ? 'selected' : ''}>${esc(n)}</option>`).join('');
function taskModal(t) {
  const d = t.start ? new Date(t.start) : null, bl = {}; if (t.day) blocks(t.day).forEach(b => { bl[b.id] = b.id === 'night' ? b.name : `After ${b.name}`; });
  return `<div class="modal" role="dialog" aria-label="Task"><div class="title">${check(t)}<input id="m-title" data-f="title" value="${esc(t.title)}" aria-label="Title"><button class="ic" data-a="more" data-id="${t.id}" aria-label="More">${ic('dots', 17)}</button><button class="ic" data-a="close" aria-label="Close">${ic('x', 15)}</button></div>
    ${field('cal', 'Task date', `<input type="date" id="m-day" data-f="day" value="${t.day || ''}">${t.day ? `<span class="lk">${wd(t.day)} ${label(t.day).main}</span><button class="lk" data-a="tolist">(Move to Brain Dump)</button>` : ''}`)}
    ${t.day ? field('clock', 'Time', `<input type="time" id="m-start" data-f="start" value="${d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : ''}">${S.set.salah ? `<select id="m-block" data-f="block" aria-label="Part of the day"><option value="">Any time</option>${opts(bl, t.block)}</select>` : ''}`) : ''}
    ${field('target', 'Due date', `<input type="date" id="m-due" data-f="due" value="${t.due || ''}">`)}
    ${field('clock', 'Estimated time', `<input type="number" id="m-est" data-f="est" min="0" step="5" value="${t.est || ''}" placeholder="0" style="width:64px"> min`)}
    ${field('clock', 'Actual time', `<input type="number" id="m-act" data-f="act" min="0" step="1" value="${Math.round(t.act) || ''}" placeholder="0" style="width:64px"> min <button class="lk" data-a="timer" data-id="${t.id}" data-v="up">(Start timer)</button><button class="lk" data-a="timer" data-id="${t.id}" data-v="pomo">(Start Pomodoro)</button>`)}
    ${field('chart', 'Track a number', `<button class="btn" data-a="pick" data-f="track" data-k="task:${t.id}">${t.unit ? esc(goalText(t)) : 'Off'}</button>${t.unit ? `<button class="btn" data-a="log" data-id="${t.id}">Log: ${esc(named(amount(t), t.unit))}</button>` : '<span class="lk">Pages, minutes, hours or steps</span>'}`)}
    ${field('flag', 'Priority', `<select id="m-prio" data-f="prio">${opts({ '': 'None', high: 'High', medium: 'Medium', low: 'Low' }, t.prio)}</select>`)}
    ${field('tag', 'Label', `<select id="m-label" data-f="label">${opts({ '': 'None', ...Object.fromEntries(S.labels.map(l => [l.id, l.name])) }, t.label)}</select>`)}
    ${field('repeat', 'Repeats', `<select id="m-repeat" data-f="repeat">${opts(REPEAT, t.repeat)}</select>`)}
    <h4>Notes</h4><textarea id="m-notes" data-f="notes" placeholder="Add any notes to the task">${esc(t.notes)}</textarea>
    <h4>Subtasks</h4>${t.subs.map((s, i) => `<div class="sub"><button class="check ${s.done ? 'on' : ''}" data-a="subdone" data-v="${i}" aria-label="Toggle subtask">${ic('check', 11)}</button><input value="${esc(s.title)}" data-sub="${i}" aria-label="Subtask"><button class="ic" data-a="subdel" data-v="${i}" aria-label="Delete subtask">${ic('x', 12)}</button></div>`).join('')}
    <div class="sub" style="color:var(--soft)">${ic('plus', 14)}<input id="m-sub" data-newsub placeholder="Add subtask"></div></div>`;
}
const sw = (k, n) => `<button class="sw ${S.set[k] ? 'on' : ''}" role="switch" aria-checked="${!!S.set[k]}" aria-label="${n}" data-a="toggle" data-v="${k}"></button>`;
const opt = (t, d, c) => `<div class="opt"><div><b>${t}</b><small>${d}</small></div>${c}</div>`;
const KEYS = [['/f  /z  /a  /m  /i', 'Start a task with one of these, then a space, to put it after Fajr, Dhuhr, Asr, Maghrib or Isha'], ['Double-click', 'Edit a task where it is'], ['N', 'New task from anywhere'], ['/', 'Search'], ['T', 'Go to today'], ['← →', 'Earlier or later'], ['C', 'Switch Calendar and Tasks'], ['F', 'Focus on today'], ['P', 'Plan your day'], ['S', 'Salah breaks on or off'], ['[  ]', 'Hide the left or right panel'], ['⌘ Z', 'Undo'], ['Esc', 'Close']];
function settings() {
  const s = S.set, tabs = [['general', 'gear', 'General'], ['islamic', 'moon', 'Islamic day'], ['labels', 'tag', 'Labels'], ['keys', 'key', 'Keyboard shortcuts']], h = hijriDate(today(), s.adjust), pt = times(keyOf(Date.now()));
  const B = {
    general: opt('Default label', 'New tasks get this label unless you pick another.', `<select id="s-dl" data-s="defLabel">${opts({ '': 'None', ...Object.fromEntries(S.labels.map(l => [l.id, l.name])) }, s.defLabel)}</select>`)
      + opt('Default time', 'Minutes planned for a new task. 0 means no time.', `<input type="number" id="s-de" data-s="defEst" min="0" max="600" step="5" value="${s.defEst}">`)
      + opt('Roll over unfinished tasks', `At the end of the day, unfinished tasks move to the next one.`, sw('rollover', 'Roll over'))
      + opt('Focus length', 'Minutes in one Pomodoro.', `<input type="number" id="s-focus" data-s="focusMin" min="1" max="180" value="${s.focusMin}">`) + opt('Break length', 'Minutes of rest between Pomodoros.', `<input type="number" id="s-break" data-s="breakMin" min="1" max="60" value="${s.breakMin}">`)
      + opt('Example tasks', 'Add some made-up tasks to try things out.', '<button class="btn" data-a="reseed">Add examples</button>')
      + opt('Delete all tasks', 'Your tasks are saved only in this browser.', '<button class="btn danger" data-a="wipe">Delete all</button>'),
    islamic: `<div class="times">${['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'].map(p => `<div>${SALAH[p] || 'Sunrise'}<small>${clock(pt[p])}</small></div>`).join('')}</div>`
      + opt('Start the day at Maghrib', 'Each day runs from sunset to sunset. Off means midnight to midnight.', sw('maghrib', 'Start the day at Maghrib')) + opt('Salah breaks', 'Split every day by the five prayers and keep time free for each.', sw('salah', 'Salah breaks'))
      + opt('Break length', 'Minutes kept free from the start of each prayer.', `<input type="number" id="s-brk" data-s="brk" min="5" max="90" step="5" value="${s.brk}">`) + opt('Hijri dates', `Today is ${h.day} ${h.month} ${h.year}.`, sw('hijri', 'Hijri dates'))
      + opt('Adjust the Hijri date', 'Match your local moon sighting.', `<select id="s-adj" data-s="adjust">${opts({ '-2': '2 days earlier', '-1': '1 day earlier', 0: 'No change', 1: '1 day later', 2: '2 days later' }, s.adjust)}</select>`)
      + opt('City', 'Used only in this browser, to work out prayer times.', `<select id="s-city" data-s="city">${opts({ ...Object.fromEntries(Object.keys(CITIES).map(c => [c, c])), custom: 'Other (enter coordinates)' }, s.city)}</select>`)
      + (s.city === 'custom' ? opt('Coordinates', 'Latitude, then longitude. Times show in this device’s time zone.', `<input type="number" id="s-lat" step="0.001" min="-66" max="66" data-s="lat" value="${s.lat}"><input type="number" id="s-lng" step="0.001" min="-180" max="180" data-s="lng" value="${s.lng}">`) : '')
      + opt('Calculation method', 'Changes Fajr and Isha.', `<select id="s-method" data-s="method">${opts(Object.fromEntries(Object.entries(METHODS).map(([k, m]) => [k, m.name])), s.method)}</select>`) + opt('Asr', 'Hanafi is later.', `<select id="s-asr" data-s="asr">${opts({ standard: 'Shafi, Maliki, Hanbali', hanafi: 'Hanafi' }, s.asr)}</select>`),
    labels: S.labels.map(l => `<div class="opt"><input type="color" value="${l.color}" data-lcolor="${l.id}" aria-label="Colour" style="width:34px;padding:2px"><div><input value="${esc(l.name)}" data-lname="${l.id}" aria-label="Label name"></div><button class="ic" data-a="ldel" data-v="${l.id}" aria-label="Delete label">${ic('trash', 14)}</button></div>`).join('') + '<div style="padding-top:12px"><button class="btn" data-a="ladd">Create label</button></div>',
    keys: KEYS.map(([k, n]) => `<div class="opt"><div>${n}</div><kbd>${k}</kbd></div>`).join(''),
  };
  return `<div class="modal settings" role="dialog" aria-label="Settings"><nav><h5>App settings</h5>${tabs.map(([id, i, n]) => `<button class="${ui.tab === id ? 'on' : ''}" data-a="tab" data-v="${id}">${ic(i, 14)}${n}</button>`).join('')}</nav>
    <section><header>${tabs.find(t => t[0] === ui.tab)[2]}<button class="ic" data-a="close" aria-label="Close">${ic('x', 15)}</button></header><div class="bodyy">${B[ui.tab]}</div></section></div>`;
}
function drawLayer() {
  if (ui.down) { ui.lateLayer = true; return; }
  const m = ui.modal, el = $('#layer');
  if (!m) { el.innerHTML = ''; return; }
  const top = el.querySelector('.bodyy,.modal')?.scrollTop || 0, act = document.activeElement?.id;
  if (m.type === 'task') { const t = task(m.id); if (!t) { ui.modal = null; el.innerHTML = ''; return; } el.innerHTML = taskModal(t); }
  if (m.type === 'settings') el.innerHTML = settings();
  if (m.type === 'capture') el.innerHTML = `<div class="modal capture" role="dialog" aria-label="Quick capture"><input id="cap" value="${esc(draftOf('cap').text)}" placeholder="What’s the task?" autocomplete="off" aria-label="New task"><div class="pv strip" data-strip="cap">${strip('cap')}</div></div>`;
  if (m.type === 'search') el.innerHTML = '<div class="modal capture" role="dialog" aria-label="Search"><input id="find" placeholder="Search tasks and notes" autocomplete="off" aria-label="Search"><div class="results"></div></div>';
  const sc = el.querySelector('.bodyy') || el.querySelector('.modal'); if (sc) sc.scrollTop = top;
  const f = act && document.getElementById(act) || el.querySelector('#cap,#find'); if (f) f.focus();
}
const open = m => { ui.modal = m; closePop(); drawLayer(); };
const close = () => { ui.modal = null; drawLayer(); render(); };

function menu(at, html) {
  const r = at.getBoundingClientRect(), p = $('#pop'); p.innerHTML = `<div class="menu">${html}</div>`;
  const m = p.firstChild; m.style.left = `${Math.max(8, Math.min(r.left, innerWidth - m.offsetWidth - 8))}px`;
  m.style.top = `${r.bottom + m.offsetHeight + 8 > innerHeight ? Math.max(8, r.top - m.offsetHeight - 4) : r.bottom + 4}px`;
}
const closePop = () => { ui.pop = null; $('#pop').innerHTML = ''; };
const item = (a, i, n, extra = '', on = false) => `<button data-a="${a}" ${extra}>${i ? (i[0] === '<' ? i : ic(i, 14)) : ''}<span class="grow">${esc(n)}</span>${on ? ic('check', 13) : ''}</button>`;
let toastT;
function toast(msg, canUndo) { $('#toast').innerHTML = `<span>${esc(msg)}</span>${canUndo ? '<button data-a="undo">Undo</button>' : ''}`; clearTimeout(toastT); toastT = setTimeout(() => { $('#toast').innerHTML = ''; }, 5000); }

// ---------- timer ----------
const elapsed = t => t.acc + (t.from ? Date.now() - t.from : 0);
function startTimer(id, mode) { stopTimer(); const t = task(id); if (!t) return; S.timer = { id, mode, phase: 'focus', acc: 0, from: Date.now() }; ui.modal = null; drawLayer(); render(); }
function bank() { const T = S.timer, t = T && task(T.id); if (t && T.phase === 'focus') { const was = amount(t); t.act += elapsed(T) / MIN; reach(t, was); } }
function stopTimer() { if (S.timer) { bank(); S.timer = null; } }
function phase(next) { bank(); S.timer = { ...S.timer, phase: next, acc: 0, from: Date.now() }; render(); }
function drawTimer() {
  const T = S.timer, el = $('#timer'), t = T && task(T.id); if (!t) { el.innerHTML = ''; return; }
  const pomo = T.mode === 'pomo', len = (T.phase === 'focus' ? S.set.focusMin : S.set.breakMin) * MIN, e = elapsed(T);
  if (pomo && e >= len) { const n = T.phase === 'focus' ? 'break' : 'focus'; toast(n === 'break' ? 'Focus finished. Take a break.' : 'Break over. Back to it.'); phase(n); return; }
  const left = Math.ceil((pomo ? len - e : e) / 1000), txt = `${Math.floor(left / 60)}:${pad(left % 60)}`, n = nextSalah(), ends = pomo && T.phase === 'focus' && n.t < Date.now() + len - e;
  const live = $('[data-live]'); if (live) live.textContent = T.phase === 'focus' ? `Focus active (${txt})` : `Break (${txt})`;
  const sig = [T.id, T.mode, T.phase, !!T.from, t.title, ends].join();
  if (el.dataset.sig === sig && el.innerHTML) { el.querySelector('[data-t]').textContent = txt; el.querySelector('.ring').style.setProperty('--p', pomo ? e / len * 100 : 100); return; }
  el.dataset.sig = sig;
  el.innerHTML = `<div class="top"><div class="ring" style="--p:${pomo ? e / len * 100 : 100}"><div><span data-t>${txt}</span><small>${T.phase === 'focus' ? 'Focus' : 'Break'}</small></div></div><p>${esc(t.title)}${S.set.salah && ends ? `<small>${SALAH[n.id]} is at ${clock(n.t)}, before this ends</small>` : ''}</p></div>
    <div class="acts">${pomo ? `<button data-a="tphase">${T.phase === 'focus' ? 'Break early' : 'Skip break'}</button>` : `<button data-a="tdone">Complete</button>`}<button class="p" data-a="tpause">${T.from ? 'Pause' : 'Resume'}</button><button class="s" data-a="tstop" aria-label="Stop">${ic('stop', 14)}</button></div>`;
}

// ---------- draw ----------
function render() {
  if (ui.down) { ui.late = true; return; } // never redraw between a press and its click
  const keep = {}; document.querySelectorAll('[data-keep]').forEach(e => { keep[e.dataset.keep] = [e.scrollLeft, e.scrollTop, e.dataset.now]; });
  const ae = document.activeElement, f = ae?.matches?.('[data-add],#edit-title') ? ae.id : null, caret = f && ae.selectionStart;
  const app = $('#app'); app.style.setProperty('--l', S.left ? '224px' : '0px'); app.style.setProperty('--r', S.right ? '240px' : '0px');
  app.innerHTML = (S.left ? leftPanel() : '<i></i>') + middle() + (S.right ? rightPanel() : '<i></i>') + (ui.plan ? planScreen() : '');
  document.querySelectorAll('[data-keep]').forEach(e => {
    const k = keep[e.dataset.keep], d = e.dataset.now;
    if (k && k[2] === d) { e.scrollLeft = k[0]; e.scrollTop = k[1]; }
    else if (d) { const now = Date.now(), s = dayStart(d), at = now >= s && now < dayEnd(d) ? now : S.set.maghrib ? times(d).fajr : midnight(d) + 7 * HOUR; e.scrollTop = Math.max(0, (at - s) / HOUR * HOUR_PX - 90); }
  });
  if (f) { const e = document.getElementById(f); if (e) { e.focus(); e.setSelectionRange(caret, caret); } }
  drawPop(); drawTimer(); save();
}

// ---------- actions ----------
const A = {
  open: d => open({ type: 'task', id: d.id }), close,
  done: (d, el) => { const t = task(d.id), on = !t.done; if (S.timer?.id === t.id && on) stopTimer(); const r = el?.getBoundingClientRect(); change(() => { t.done = on; t.doneAt = t.done ? today() : null; }); if (ui.modal) drawLayer();
    if (t.done && t.unit && !amount(t) && r) openPop({ getBoundingClientRect: () => r }, { kind: 'log', id: t.id, focus: 'lg-amt' }); },
  side: d => { S.side = d.v; render(); }, left: () => { S.left = !S.left; render(); }, right: () => { S.right = !S.right; render(); },
  today: () => { S.anchor = null; render(); $('[data-keep=cols]')?.scrollTo(0, 0); }, move: d => { S.focus = false; S.anchor = addDays(S.anchor || today(), d.v * (S.view === 'calendar' ? 7 : 1)); render(); },
  rtoday: () => { ui.rday = null; render(); }, rmove: d => { ui.rday = addDays(ui.rday || today(), +d.v); render(); },
  view: d => { S.view = d.v; S.focus = false; render(); }, focus: () => { S.focus = !S.focus; S.view = 'tasks'; render(); },
  plan: () => { ui.plan = 1; render(); }, pclose: () => { ui.plan = 0; render(); },
  pstep: d => { ui.plan += +d.v; if (ui.plan > 3) { ui.plan = 0; S.planned = today(); S.tasks.forEach(t => { delete t.rolled; }); toast('Your day is planned'); } render(); },
  search: () => open({ type: 'search' }), settings: d => { ui.tab = d.v; open({ type: 'settings' }); }, tab: d => { ui.tab = d.v; drawLayer(); },
  toggle: d => setOption(d.v, !S.set[d.v]),
  lists: (d, el) => menu(el, S.lists.map(l => item('list', listIcon(l.id), l.name, `data-v="${l.id}"`, l.id === S.list)).join('') + '<hr>' + item('newlist', 'plus', 'New list') + (S.list !== 'dump' ? item('dellist', 'trash', 'Delete this list') : '')),
  list: d => { S.list = d.v; closePop(); render(); },
  newlist: () => { $('#pop .menu').innerHTML = '<div class="est"><input id="nl" style="width:160px" placeholder="List name"></div>'; $('#nl').focus(); },
  dellist: () => { const id = S.list; closePop(); change(() => { S.tasks.forEach(t => { if (t.list === id) t.list = 'dump'; }); S.lists = S.lists.filter(l => l.id !== id); S.list = 'dump'; }); toast('List deleted. Its tasks are in Brain Dump.'); },
  filter: (d, el) => menu(el || $('[data-a=filter]'), S.labels.map(l => item('flt', `<i class="dot" style="background:${l.color}"></i>`, l.name, `data-v="${l.id}"`, S.filter.includes(l.id))).join('') + (S.filter.length ? '<hr>' + item('fltx', 'x', 'Clear filter') : '')),
  flt: d => { S.filter = S.filter.includes(d.v) ? S.filter.filter(x => x !== d.v) : [...S.filter, d.v]; render(); A.filter({}); }, fltx: () => { S.filter = []; closePop(); render(); },
  timer: d => { closePop(); startTimer(d.id, d.v); }, tphase: () => phase(S.timer.phase === 'focus' ? 'break' : 'focus'), tstop: () => { stopTimer(); render(); },
  tpause: () => { const T = S.timer; if (T.from) { T.acc = elapsed(T); T.from = null; } else T.from = Date.now(); render(); }, tdone: () => A.done({ id: S.timer.id }),
  more: (d, el) => { const t = task(d.id); menu(el, item('dup', 'copy', 'Duplicate', `data-id="${t.id}"`) + (t.tpl ? '' : item('tpl', 'folder', 'Save as template', `data-id="${t.id}"`)) + (t.repeat ? item('match', 'copy', 'Match later repeats to this', `data-id="${t.id}"`) + item('delall', 'repeat', 'Delete all repeats', `data-id="${t.id}"`) : '') + '<hr>' + item('del', 'trash', 'Delete', `data-id="${t.id}"`)); },
  dup: d => { closePop(); change(() => S.tasks.push(make({ ...JSON.parse(JSON.stringify(task(d.id))), id: uid(), series: null, repeat: '', done: false, doneAt: null, act: 0, count: 0, moved: 0, order: 1e6 })), 'Task duplicated'); close(); },
  tpl: d => { closePop(); change(() => S.tasks.push(make({ ...JSON.parse(JSON.stringify(task(d.id))), id: uid(), tpl: true, day: null, start: null, block: null, done: false, doneAt: null, act: 0, count: 0, moved: 0, series: null, repeat: '' })), 'Saved to Templates'); },
  del: d => { closePop(); if (S.timer?.id === d.id) stopTimer(); change(() => { S.tasks = S.tasks.filter(t => t.id !== d.id); }, 'Task deleted'); close(); },
  delall: d => { const s = task(d.id).series; closePop(); change(() => { S.tasks = S.tasks.filter(t => t.series !== s || t.done || t.count || t.act); S.tasks.forEach(t => { if (t.series === s) t.repeat = ''; }); }, 'Repeats deleted'); close(); },
  match: d => { const t = task(d.id); closePop(); change(() => S.tasks.forEach(x => { if (x !== t && x.series === t.series && !x.done && x.day > t.day) { ['title', 'label', 'prio', 'est', 'unit', 'goal', 'notes', 'block'].forEach(f => { x[f] = t[f]; }); x.start = null; if (t.start) { const o = new Date(t.start); schedule(x, timeOnDay(x.day, o.getHours(), o.getMinutes())); } } }), 'Later repeats updated'); },
  tolist: () => { change(() => place(task(ui.modal.id), { list: 'dump' })); drawLayer(); },
  subdone: d => { const s = task(ui.modal.id).subs[d.v]; change(() => { s.done = !s.done; }); drawLayer(); }, subdel: d => { change(() => task(ui.modal.id).subs.splice(d.v, 1)); drawLayer(); },
  ladd: () => { S.labels.push({ id: uid(), name: 'New label', color: '#64748b' }); drawLayer(); render(); }, ldel: d => { S.labels = S.labels.filter(l => l.id !== d.v); S.filter = S.filter.filter(x => x !== d.v); S.tasks.forEach(t => { if (t.label === d.v) t.label = null; }); drawLayer(); render(); },
  undo: undoLast, dropfake: () => change(() => { S.tasks = S.tasks.filter(t => !t.fake); }, 'Made-up history removed'), wipe: () => { stopTimer(); change(() => { S.tasks = []; }, 'All tasks deleted'); }, reseed: () => { if (S.tasks.some(t => t.series === 'sample-stretch')) return toast('The examples are already here'); change(sample, 'Examples added'); }, find: d => open({ type: 'task', id: d.id }),
};
Object.assign(A, COMPOSER_ACTIONS, STATS_ACTIONS);
function setOption(k, v) {
  S.set[k] = v; if (k === 'city' && CITIES[v]) [S.set.lat, S.set.lng] = CITIES[v];
  // Timed tasks keep their clock time; work out which day and prayer they now belong to.
  S.tasks.forEach(t => { if (t.start) { t.day = dayOf(t.start); t.block = blockAt(t.day, t.start); } });
  ui.rday = null; render(); if (ui.modal) drawLayer();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-a]');
  if (!e.target.closest('#pop') && !(b && ['lists', 'filter', 'more', 'pick', 'log', 'done'].includes(b.dataset.a))) closePop();
  const inPop = e.target.closest('#pop'), inEdit = inPop || e.target.closest('.editing'), inAdd = inPop || e.target.closest('.addwrap');
  clearTimeout(ui.click);
  if (b && b.dataset.a === 'open' && b.matches('.card')) { const d = { ...b.dataset }; ui.click = setTimeout(() => A.open(d), 220); } // wait, in case it is a double-click
  else if (b) A[b.dataset.a](b.dataset, b); else if (e.target.id === 'layer') close();
  if (!inAdd) closeComposer();
  if (ui.edit && !inEdit && b?.dataset.a !== 'edit') endEdit();
});
document.addEventListener('dblclick', e => { const c = e.target.closest('.card[data-card]'); if (c && !e.target.closest('button')) { clearTimeout(ui.click); startEdit(c.dataset.card); } });
addEventListener('pointerdown', () => { ui.down = true; }, true);
const released = () => { ui.down = false; setTimeout(() => { if (ui.late) { ui.late = false; render(); } if (ui.lateLayer) { ui.lateLayer = false; drawLayer(); } }); };
['pointerup', 'pointercancel', 'dragend', 'blur'].forEach(n => addEventListener(n, released, true));
document.addEventListener('contextmenu', e => { const c = e.target.closest('[data-card]'); if (c) { e.preventDefault(); A.more({ id: c.dataset.card }, c); } });
document.addEventListener('input', e => {
  const el = e.target;
  openComposer(el);
  if (el.id === 'cap' || 'add' in el.dataset) { const d = draftOf(el.id); eatSlash(el, b => { d.block = b; d.start = null; if (!d.base.day) d.day = nextDayFor(b); }); d.text = el.value; drawStrip(el.id); }
  if (el.id === 'edit-title') { const t = task(ui.edit); eatSlash(el, b => { applyField(t, 'block', b); drawStrip(`task:${t.id}`); }); if (el.value.trim()) applyField(t, 'title', el.value.trim()); }
  if (el.id === 'find') { const q = el.value.trim().toLowerCase(); $('.results').innerHTML = !q ? '' : S.tasks.filter(t => !t.tpl && `${t.title} ${t.notes}`.toLowerCase().includes(q)).slice(0, 9).map(t => `<button data-a="find" data-id="${t.id}">${esc(t.title)}<small>${t.day ? `${wd(t.day)} ${label(t.day).main}` : esc(S.lists.find(l => l.id === t.list)?.name)}</small></button>`).join('') || '<div class="empty">No matches</div>'; }
});
document.addEventListener('change', e => {
  const el = e.target, d = el.dataset, v = el.value;
  if (d.setf) setField(d.k, d.setf, v);
  if (d.log) setLog(task(d.id), d.log, v);
  if ('spick' in d) { ui.stat.id = v; render(); }
  if (d.s) { const n = el.type === 'number' ? Math.min(+el.max || 1e9, Math.max(el.min === '' ? -1e9 : +el.min, +v || 0)) : v; setOption(d.s, d.s === 'adjust' ? +v : n); }
  if (d.lname) { S.labels.find(l => l.id === d.lname).name = v.trim() || 'Label'; render(); }
  if (d.lcolor) { S.labels.find(l => l.id === d.lcolor).color = v; render(); }
  if (d.sub) change(() => { task(ui.modal.id).subs[d.sub].title = v; });
  if (d.f) {
    const t = task(ui.modal.id);
    change(() => {
      if (d.f === 'title') { if (v.trim()) applyField(t, 'title', v.trim()); }
      else if (d.f === 'start') { if (v) { const [h, m] = v.split(':').map(Number); schedule(t, timeOnDay(t.day, h, m)); } else t.start = null; }
      else if (d.f === 'repeat') setRepeat(t, v);
      else if (['day', 'block', 'label', 'prio'].includes(d.f)) applyField(t, d.f, v || null);
      else if (d.f === 'est' || d.f === 'act') t[d.f] = Math.max(0, +v || 0);
      else if (d.f === 'notes') t.notes = v; else t[d.f] = v || null;
    }); drawLayer();
  }
});
document.addEventListener('keydown', e => {
  const el = e.target, typing = el.matches?.('input,textarea,select'), v = typing ? el.value : '';
  if (e.key === 'Escape') { if ($('#pop').innerHTML) closePop(); else if (ui.modal) close(); else if (ui.edit) endEdit(); else if (ui.comp) { delete ui.drafts[ui.comp]; el.value = ''; el.blur(); closeComposer(); } else if (S.view === 'stats') A.view({ v: 'tasks' }); else if (ui.plan) A.pclose(); else el.blur?.(); return; }
  if (e.key === 'Enter' && typing && !e.isComposing) {
    if ('add' in el.dataset) { addDraft(el.id); document.getElementById(el.id)?.focus(); }
    if (el.id === 'cap' && addDraft('cap')) close();
    if (el.id === 'edit-title') endEdit();
    if (el.dataset.setf || el.dataset.log) { el.blur(); const k = el.dataset.k; closePop(); if (k) (document.getElementById(k) || $('#edit-title'))?.focus(); }
    if (el.id === 'nl' && v.trim()) { const id = uid(); S.lists.push({ id, name: v.trim() }); S.list = id; closePop(); render(); }
    if (el.id === 'find') $('.results button')?.click();
    if ('newsub' in el.dataset && v.trim()) { change(() => task(ui.modal.id).subs.push({ title: v.trim(), done: false })); el.blur(); drawLayer(); $('#m-sub').focus(); }
    if (el.id === 'm-title') el.blur();
    return;
  }
  if (typing) return;
  if ((e.metaKey || e.ctrlKey) && e.key === 'z') { e.preventDefault(); undoLast(); return; }
  if (e.metaKey || e.ctrlKey || e.altKey || ui.modal) return;
  const K = { n: () => open({ type: 'capture' }), '/': A.search, t: A.today, c: () => A.view({ v: S.view === 'calendar' ? 'tasks' : 'calendar' }), f: A.focus, p: A.plan, s: () => { setOption('salah', !S.set.salah); toast(S.set.salah ? 'Salah breaks on' : 'Salah breaks off'); }, '[': A.left, ']': A.right, ArrowLeft: () => A.move({ v: -1 }), ArrowRight: () => A.move({ v: 1 }) }[e.key];
  if (K) { e.preventDefault(); K(); }
});

// ---------- drag, drop and resize ----------
document.addEventListener('dragstart', e => { const c = e.target.closest('[data-card]'); if (!c || ui.resizing) { e.preventDefault(); return; } ui.drag = { id: c.dataset.card, dy: c.classList.contains('ev') ? e.clientY - c.getBoundingClientRect().top : 0 }; e.dataTransfer.setData('text/plain', c.dataset.card); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => c.classList.add('drag')); });
const unmark = () => { document.querySelectorAll('.over-drop').forEach(x => x.classList.remove('over-drop')); document.querySelector('.ghost')?.remove(); };
const dropTime = (tl, y) => dayStart(tl.dataset.tl) + (y - ui.drag.dy - tl.getBoundingClientRect().top) / HOUR_PX * HOUR;
const snap = t => Math.round(t / (15 * MIN)) * 15 * MIN;
function dropSpot(e) { const tl = e.target.closest('[data-tl]'); if (tl) return { tl }; const col = e.target.closest('.col,.pcol,.left,.right'); return { zone: e.target.closest('[data-zone]') || e.target.closest('.salahrow')?.nextElementSibling || col?.querySelector('[data-zone]') }; }
document.addEventListener('dragover', e => {
  if (!ui.drag) return; const { tl, zone } = dropSpot(e); unmark(); if (!tl && !zone) return; e.preventDefault();
  if (tl) { const k = tl.dataset.tl, t = Math.max(dayStart(k), Math.min(dayEnd(k) - 15 * MIN, clearOfSalah(k, snap(dropTime(tl, e.clientY))))), g = document.createElement('div'); g.className = 'ev ghost'; g.style.cssText = `top:${(t - dayStart(k)) / HOUR * HOUR_PX}px;height:${Math.max(20, (task(ui.drag.id)?.est || 30) / 60 * HOUR_PX)}px;left:2px;right:4px;background:#4f1fd633;color:#4f1fd6;pointer-events:none`; g.textContent = clock(t); tl.querySelector('.grid').append(g); }
  else zone.classList.add('over-drop');
});
document.addEventListener('drop', e => {
  if (!ui.drag) return; e.preventDefault(); const { tl, zone } = dropSpot(e), id = ui.drag.id;
  if (tl) { const k = tl.dataset.tl, at = Math.max(dayStart(k), Math.min(dayEnd(k) - 15 * MIN, snap(dropTime(tl, e.clientY)))); change(() => { let t = task(id); if (t.tpl) { t = { ...JSON.parse(JSON.stringify(t)), id: uid(), tpl: false }; S.tasks.push(t); } schedule(t, at); }); }
  else if (zone) { const c = [...zone.querySelectorAll('[data-card]')].filter(c => c.dataset.card !== id).find(c => { const r = c.getBoundingClientRect(); return e.clientY < r.top + r.height / 2; }), d = zone.dataset; change(() => place(task(id), d.list ? { list: d.list } : { day: d.day, block: d.block }, c?.dataset.card)); }
  ui.drag = null; unmark();
});
document.addEventListener('dragend', () => { ui.drag = null; unmark(); document.querySelectorAll('.drag').forEach(x => x.classList.remove('drag')); });
document.addEventListener('pointerdown', e => {
  const id = e.target.dataset?.rz; if (!id) return; e.preventDefault(); ui.resizing = true;
  const t = task(id), ev = e.target.closest('.ev'), y0 = e.clientY, e0 = t.est || 30; let est = e0; ev.draggable = false;
  const mv = m => { est = Math.max(15, Math.round((e0 + (m.clientY - y0) / HOUR_PX * 60) / 5) * 5); ev.style.height = `${est / 60 * HOUR_PX - 1}px`; };
  const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); setTimeout(() => { ui.resizing = false; }); if (est !== e0) change(() => { t.est = est; }); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up);
});

// ---------- sample tasks ----------
function sample() {
  const k = today(), y = addDays(k, -1), n = addDays(k, 1), T = (title, o) => { const t = make({ title, ...o }); S.tasks.push(t); return t; };
  T('Reading list for the trip', { est: 15, label: 'pers' }); T('Book the dentist', { est: 10, label: 'pers' }); T('Compare new laptop prices', { est: 30, label: 'admin' }); T('Try the new note-taking setup', { est: 45, label: 'deep' }); T('Ideas for Ramadan prep', { est: 60, label: 'deen' });
  T('Outline the quarterly report', { list: 'work', est: 60, label: 'deep' }); T('Fix the kitchen shelf', { moved: 4, list: 'personal', est: 40, label: 'pers' });
  T('Reply to landlord', { day: y, done: true, est: 15, act: 12, label: 'admin' }); T('Finish the slides', { day: y, done: true, est: 60, act: 74, label: 'deep' });
  T('Call Ahmed back', { moved: 2, day: k, est: 15, label: 'pers', rolled: true });
  T('Pack bag for tomorrow', { day: k, block: 'isha', est: 10, label: 'pers' });
  T('Read Quran', { day: k, block: 'fajr', est: 20, label: 'deen', repeat: 'day', series: 'sample-quran' }); sampleHistory('sample-quran');
  schedule(T('Write the launch announcement', { est: 90, label: 'deep', prio: 'high', due: n, notes: 'Keep it to one page.', subs: [{ title: 'Draft', done: true }, { title: 'Get feedback', done: false }] }), timeOnDay(k, 9, 0));
  schedule(T('Send follow-up emails', { est: 30, label: 'admin' }), timeOnDay(k, 14, 0)); T('Go for a run', { day: k, block: 'asr', est: 45, label: 'pers' });
  schedule(T('Review last month’s budget', { est: 60, label: 'admin' }), timeOnDay(n, 9, 30)); T('Order groceries', { day: n, block: 'asr', est: 20, label: 'pers' }); T('Family dinner', { day: addDays(k, 2), block: 'maghrib', est: 90, label: 'pers' });
  T('Weekly review', { tpl: true, est: 30, label: 'admin', subs: [{ title: 'Clear the Brain Dump', done: false }, { title: 'Look at next week', done: false }] });
}

function sampleHistory(series) {
  const k = today(), old = n => addDays(k, -n), at = (title, series, o) => S.tasks.push({ ...make({ title, series, repeat: 'day', ...o }), fake: true });
  S.sampleV = 2;
  S.tasks.forEach(t => { if (t.series === series && !t.unit) { t.unit = 'pages'; t.goal = 5; } });
  [5, 5, 7, 0, 5, 6, 3, 5, 5, 10, 5, 0, 2, 5, 5, 6, 5, 4, 0, 5, 5, 8, 5, 5].forEach((n, i) => { if (!S.tasks.some(t => t.series === series && t.day === old(i + 1))) at('Read Quran', series, { day: old(i + 1), block: 'fajr', est: 20, label: 'deen', unit: 'pages', goal: 5, count: n, act: n * 4, done: n >= 5 }); });
  [1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0].forEach((n, i) => at('Stretch', 'sample-stretch', { day: old(i + 1), block: 'maghrib', est: 10, label: 'pers', act: n * 10, done: !!n }));
  at('Stretch', 'sample-stretch', { day: k, block: 'maghrib', est: 10, label: 'pers' }); topUp();
}

// ---------- start ----------
load(); document.title = APP_NAME;
let lastDay = today(); const moved = rollover(); render(); if (moved) toast(`${moved} unfinished ${moved === 1 ? 'task' : 'tasks'} moved to today`);
setInterval(drawTimer, 500);
setInterval(() => {
  const k = today(); if (k !== lastDay) { lastDay = k; rollover(); render(); toast(S.set.maghrib ? 'It’s Maghrib. A new day has begun.' : 'A new day has begun.'); return; }
  const n = nextSalah(), c = $('#count'); if (c) c.textContent = `${long((n.t - Date.now()) / MIN)} until ${SALAH[n.id]}`;
}, 15000);
