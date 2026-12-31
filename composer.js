'use strict';
// Setting details quickly: the chips under every "Add a task" box, editing a card in place,
// the slash shortcuts, and logging numbers and minutes.
const SLASH = { f: 'fajr', z: 'dhuhr', d: 'dhuhr', a: 'asr', m: 'maghrib', i: 'isha' };
// What a task can track: the usual goal, and how much the − and + buttons change it.
const UNITS = { pages: [5, 1], minutes: [30, 5], hours: [1, .5], steps: [8000, 500] };
const IN_MIN = { minutes: 1, hours: 60 }; // these are the task's time spent, so the timer counts towards them
const EST = [5, 10, 15, 30, 45, 60, 90, 120];
const num = v => Math.max(0, Math.round((+v || 0) * 100) / 100);

// ---------- drafts: what has been chosen before the task exists ----------
function newDraft(base) {
  return { text: '', base: base || {}, day: null, start: null, block: null, est: S.set.defEst || 0, due: null, prio: null, repeat: '', unit: null, goal: 0,
    label: S.labels.some(l => l.id === S.set.defLabel) ? S.set.defLabel : null };
}
const draftOf = key => ui.drafts[key] || (ui.drafts[key] = newDraft());
function resolve(d) { // chips, plus anything typed in words
  const { text, base, ...f } = d;
  return parse(text, { ...f, day: f.day || base.day || null, list: base.list || 'dump' });
}
function bake(d) { const o = resolve(d); d.text = o.title; ['day', 'start', 'block', 'est', 'label'].forEach(f => { d[f] = o[f]; }); }
function addDraft(key) {
  const d = draftOf(key), o = resolve(d); if (!o.title) return false;
  closePop();
  let t;
  change(() => {
    const rule = o.repeat; t = make({ ...o, repeat: '' });
    if (o.start) schedule(t, o.start);
    S.tasks.push(t); if (rule) setRepeat(t, rule);
    ui.drafts[key] = newDraft(d.base);
  });
  if (key === 'cap' || t.day !== (d.base.day || null)) toast(t.day ? `Added to ${wd(t.day)} ${label(t.day).main}${t.block && SALAH[t.block] ? `, after ${SALAH[t.block]}` : ''}` : 'Added to Brain Dump', true);
  return true;
}
// "/f " at the start of a task files it after Fajr, and the "/f " disappears.
function eatSlash(el, use) {
  const m = el.value.match(/^\s*\/([fzdami])\s/i); if (!m) return;
  el.value = el.value.slice(m[0].length); use(SLASH[m[1].toLowerCase()]);
}
function nextDayFor(block) { const k = today(), b = blocks(k).find(b => b.id === block); return b && Date.now() >= b.end ? addDays(k, 1) : k; }

// ---------- chips ----------
const isTask = key => key.startsWith('task:');
const subject = key => isTask(key) ? task(key.slice(5)) : resolve(draftOf(key));
const amount = (t, unit = t.unit) => IN_MIN[unit] ? num((t.act || 0) / IN_MIN[unit]) : t.unit === unit ? t.count || 0 : 0;
const nice = n => (n >= 100 ? Math.round(n) : num(n)).toLocaleString('en');
const named = (n, unit) => `${nice(n)} ${n === 1 ? unit.replace(/s$/, '') : unit}`;
const goalText = o => o.goal ? named(o.goal, o.unit) : o.unit;
function reach(t, was) { if (t.unit && t.goal && was < t.goal && amount(t) >= t.goal && !t.done) { t.done = true; t.doneAt = today(); } }
function strip(key) {
  const o = subject(key); if (!o) return '';
  const l = S.labels.find(l => l.id === o.label), d = !isTask(key) && draftOf(key), fixed = d && d.base.day;
  const chip = (f, icon, name, val) => `<button class="chip ${val ? 'on' : ''}" data-a="pick" data-f="${f}" data-k="${key}">${icon}${esc(val || name)}</button>`;
  return `<div class="chips">${chip('est', ic('clock', 12), 'Time', o.est ? long(o.est) : '')}
    ${chip('label', l ? `<i class="dot" style="background:${l.color}"></i>` : ic('tag', 12), 'Label', l && l.name)}
    ${fixed ? '' : chip('day', ic('cal', 12), 'Day', o.day ? (o.day === today() ? 'Today' : o.day === addDays(today(), 1) ? 'Tomorrow' : `${wd(o.day)} ${label(o.day).main}`) : '')}
    ${chip('block', ic('moon', 12), 'Prayer', o.start ? clock(o.start) : o.block ? (SALAH[o.block] ? `After ${SALAH[o.block]}` : 'Before Fajr') : '')}
    ${chip('due', ic('target', 12), 'Due', o.due ? dueText(o.due) : '')}
    ${chip('repeat', ic('repeat', 12), 'Repeat', o.repeat ? REPEAT[o.repeat] : '')}
    ${chip('prio', ic('flag', 12), 'Priority', o.prio ? PRIO[o.prio][0] : '')}
    ${chip('track', ic('chart', 12), 'Track', o.unit ? goalText(o) : '')}</div>
    ${d && !d.text ? '<p class="hint">Start with /f /z /a /m /i for a prayer</p>' : ''}`;
}
const drawStrip = key => { document.querySelectorAll(`[data-strip="${key}"]`).forEach(e => { e.innerHTML = strip(key); }); if (ui.comp === key) drawBadge(key, true); };
// The number beside an add box: the total for that list or day, or the new task's own time while adding.
const BADGE = ['Total planned. Click to set a time for a new task', 'Set a time for this task'];
function drawBadge(key, on) {
  const b = document.querySelector(`.addwrap[data-k="${key}"] .add .time`); if (!b) return;
  b.textContent = hm(on ? subject(key).est : +b.dataset.total); b.title = BADGE[+on];
}
function adder(id, total, attrs) {
  const key = `add-${id}`, on = ui.comp === key;
  return `<div class="addwrap ${on ? 'on' : ''}" data-k="${key}"><label class="add">${ic('plus', 13)}<input id="${key}" data-add ${attrs} value="${esc(ui.drafts[key]?.text)}" placeholder="Add a task" autocomplete="off" aria-label="Add a task"><button class="time" data-a="pick" data-f="est" data-k="${key}" data-total="${total}" title="${on ? BADGE[1] : BADGE[0]}">${hm(on ? subject(key).est : total)}</button></label><div class="strip" data-strip="${key}">${on ? strip(key) : ''}</div></div>`;
}
const editCard = t => `<div class="card editing" data-k="task:${t.id}"><div class="row">${check(t)}<input id="edit-title" value="${esc(t.title)}" aria-label="Title"></div><div class="strip" data-strip="task:${t.id}">${strip(`task:${t.id}`)}</div>
  <div class="ends"><button data-a="open" data-id="${t.id}">All details</button><button data-a="log" data-id="${t.id}">Log progress</button><i class="grow"></i><button class="ok" data-a="editdone">Done</button></div></div>`;

// ---------- choosing a value ----------
function pickHtml(f, key) {
  const o = subject(key); if (!o) return '';
  const it = (v, n, icon = '') => item('set', icon, n, `data-f="${f}" data-k="${key}" data-v="${v ?? ''}"`, String(o[f] ?? '') === String(v ?? ''));
  const inp = (type, id, v, extra = '') => `<input id="pk-${id}" type="${type}" data-setf="${id}" data-k="${key}" value="${esc(v)}" ${extra}>`;
  const T = today();
  if (f === 'est') return `<div class="quick">${EST.map(m => `<button class="${o.est === m ? 'on' : ''}" data-a="set" data-f="est" data-k="${key}" data-v="${m}">${long(m)}</button>`).join('')}</div><div class="est">Other ${inp('number', 'est', o.est || '', 'min="0" step="5" placeholder="0"')} min</div>${o.est ? it(0, 'No time', 'x') : ''}`;
  if (f === 'label') return S.labels.map(l => it(l.id, l.name, `<i class="dot" style="background:${l.color}"></i>`)).join('') + '<hr>' + it('', 'No label', 'x');
  if (f === 'day') return it('', 'Brain Dump', 'list') + it(T, `Today, ${label(T).main}`, 'cal') + it(addDays(T, 1), `Tomorrow, ${label(addDays(T, 1)).main}`, 'cal') + `<div class="est">Pick ${inp('date', 'day', o.day || '')}</div>`;
  if (f === 'block') return blocks(o.day || T).map(b => it(b.id, SALAH[b.id] ? `After ${b.name}` : b.name, 'moon')).join('') + '<hr>' + it('', 'Any time', 'x');
  if (f === 'due') return it(T, 'Today') + it(addDays(T, 1), 'Tomorrow') + it(addDays(T, 7), 'In a week') + `<div class="est">Pick ${inp('date', 'due', o.due || '')}</div>` + (o.due ? it('', 'No due date', 'x') : '');
  if (f === 'repeat') return Object.entries(REPEAT).map(([v, n]) => it(v, n)).join('');
  if (f === 'prio') return Object.entries(PRIO).map(([v, [n, c]]) => it(v, n, `<span style="color:${c}">${ic('flag', 13)}</span>`)).join('') + '<hr>' + it('', 'No priority', 'x');
  return `<p class="hint">Count something each time you do this</p><div class="quick">${Object.keys(UNITS).map(u => `<button class="${o.unit === u ? 'on' : ''}" data-a="set" data-f="unit" data-k="${key}" data-v="${u}">${u}</button>`).join('')}</div>
    <div class="est">Goal each time ${inp('number', 'goal', o.goal || '', `min="0" step="any" placeholder="${(UNITS[o.unit] || UNITS.pages)[0]}"`)}</div>${o.unit ? it.call(null, '', 'Stop tracking', 'x').replace('data-f="track"', 'data-f="unit"') : ''}`;
}
function setField(key, f, v) {
  if (['est', 'goal'].includes(f)) v = num(v); else v = String(v).trim() || (f === 'repeat' ? '' : null);
  if (isTask(key)) { const t = task(key.slice(5)); change(() => applyField(t, f, v)); if (ui.modal) drawLayer(); return; }
  const d = draftOf(key); bake(d); if (f === 'unit' && d.unit && v !== d.unit) d.goal = 0; d[f] = v;
  if (f === 'block') { d.start = null; if (v && !d.day && !d.base.day) d.day = nextDayFor(v); }
  if (f === 'day') { if (!v) { d.block = null; d.start = null; } else if (d.start) { const s = new Date(d.start); d.start = timeOnDay(v, s.getHours(), s.getMinutes()); } }
  const el = document.getElementById(key); if (el) el.value = d.text;
  drawStrip(key); drawPop();
}
function applyField(t, f, v) {
  if (f === 'repeat') setRepeat(t, v);
  else if (f === 'day') {
    if (!v) place(t, { list: t.list });
    else if (t.start) { const s = new Date(t.start); schedule(t, timeOnDay(v, s.getHours(), s.getMinutes())); } else { putOff(t, v); t.day = v; }
  } else if (f === 'block') { if (v && !t.day) t.day = nextDayFor(v); t.block = v; t.start = null; }
  else { if (f === 'unit' && t.unit && v !== t.unit) { t.goal = 0; if (v) t.count = 0; } t[f] = v; } // 5 pages is not 5 steps
  // What a repeating task is should match on every later day. When and how long can differ.
  if (t.repeat && ['label', 'prio', 'unit', 'goal', 'title'].includes(f)) S.tasks.forEach(x => { if (x !== t && x.series === t.series && !x.done && x.day > t.day) { x[f] = v; if (f === 'unit') x.goal = t.goal; } });
}

// ---------- logging ----------
function logHtml(t) {
  const by = (UNITS[t.unit] || UNITS.pages)[1];
  const step = (f, v, n) => `<button class="stp" data-a="bump" data-f="${f}" data-id="${t.id}" data-v="${v}">${n}</button>`;
  const inp = (f, v) => `<input id="lg-${f}" type="number" min="0" step="any" data-log="${f}" data-id="${t.id}" value="${v || ''}" placeholder="0">`;
  return `<h6>${esc(t.title)}</h6>
    ${t.unit ? `<div class="est"><b>${esc(t.unit)}</b><span>${step('amt', -by, '−')}${inp('amt', amount(t))}${step('amt', by, '+')}</span></div>${t.goal ? `<div class="meter"><i style="width:${Math.min(100, amount(t) / t.goal * 100)}%"></i></div><p class="hint">Goal: ${goalText(t)}</p>` : ''}` : ''}
    ${IN_MIN[t.unit] ? '' : `<div class="est"><b>Minutes spent</b><span>${inp('act', Math.round(t.act))}${step('act', 5, '+5')}${step('act', 15, '+15')}</span></div>`}
    ${t.unit ? '' : item('pick', 'chart', 'Track a number too, like pages', `data-f="track" data-k="task:${t.id}"`)}
    <hr><div class="est"><b>Planned</b></div><div class="quick">${EST.map(m => `<button class="${t.est === m ? 'on' : ''}" data-a="set" data-stay="1" data-f="est" data-k="task:${t.id}" data-v="${m}">${long(m)}</button>`).join('')}</div>
    <div class="est">Other <span><input id="pk-est" type="number" min="0" step="5" data-setf="est" data-k="task:${t.id}" value="${t.est || ''}" placeholder="0"> min</span></div>
    <hr>${item('timer', 'play', 'Start timer', `data-id="${t.id}" data-v="up"`)}${item('timer', 'clock', 'Start Pomodoro', `data-id="${t.id}" data-v="pomo"`)}`;
}
function setLog(t, f, v) {
  change(() => {
    const was = amount(t); delete t.fake;
    if (f !== 'amt') t[f] = num(v); else if (IN_MIN[t.unit]) t.act = num(v) * IN_MIN[t.unit]; else t.count = num(v);
    reach(t, was);
  });
}

// ---------- small windows that stay open while you use them ----------
function openPop(at, p) { ui.pop = p; menu(at, popHtml(p)); $('#pop input')?.closest('.menu') && p.focus && document.getElementById(p.focus)?.select(); }
const popHtml = p => p.kind === 'log' ? (task(p.id) ? logHtml(task(p.id)) : '') : pickHtml(p.f, p.key);
function drawPop() {
  const m = $('#pop .menu'); if (!ui.pop || !m) return;
  const id = document.activeElement?.closest?.('#pop') && document.activeElement.id; m.innerHTML = popHtml(ui.pop);
  if (id) document.getElementById(id)?.focus();
}
function startEdit(id) { undo.push(JSON.stringify(S.tasks)); ui.edit = id; ui.comp = null; closePop(); render(); const e = $('#edit-title'); if (e) { e.focus(); e.setSelectionRange(e.value.length, e.value.length); } }
function endEdit() { ui.edit = null; render(); }
function closeComposer() { const k = ui.comp; if (!k) return; ui.comp = null; if (!ui.drafts[k]?.text) delete ui.drafts[k]; const w = document.querySelector(`.addwrap[data-k="${k}"]`); if (w) { w.classList.remove('on'); w.querySelector('.strip').innerHTML = ''; drawBadge(k, false); } }

const COMPOSER_ACTIONS = {
  pick: (d, el) => { if (el.matches('.add .time')) document.getElementById(d.k).focus(), openComposer(document.getElementById(d.k)); openPop(el, { kind: 'pick', f: d.f, key: d.k }); },
  set: d => {
    const stay = d.stay || d.f === 'unit' && d.v; if (!stay) closePop();
    setField(d.k, d.f, d.v);
    if (stay) { if (d.f === 'unit') document.getElementById('pk-goal')?.focus(); } else (document.getElementById(d.k) || $('#edit-title'))?.focus();
  },
  log: (d, el) => openPop(el, { kind: 'log', id: d.id, focus: task(d.id).unit ? 'lg-amt' : 'lg-act' }),
  bump: d => { const t = task(d.id); setLog(t, d.f, (d.f === 'amt' ? amount(t) : t[d.f] || 0) + +d.v); },
  edit: d => startEdit(d.id), editdone: endEdit,
};
function openComposer(el) {
  if (!('add' in (el.dataset || {})) || ui.comp === el.id) return;
  closeComposer(); ui.comp = el.id; draftOf(el.id).base = { day: el.dataset.day, list: el.dataset.list };
  el.closest('.addwrap').classList.add('on'); drawStrip(el.id);
}
document.addEventListener('focusin', e => openComposer(e.target));
