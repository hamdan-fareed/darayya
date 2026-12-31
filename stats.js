'use strict';
// Stats: how steady your habits are, what you log, what you put off, and what needs more from you.
// Everything is worked out from the tasks themselves.
const round1 = n => Math.round(n * 10) / 10;

function groups() { // one entry per habit, or per single task
  const g = {};
  S.tasks.forEach(t => {
    if (t.tpl) return; const id = t.series || t.id, x = g[id] || (g[id] = { id, ts: [], repeats: false });
    x.ts.push(t); if (t.repeat || t.series) x.repeats = true;
  });
  return Object.values(g).map(x => {
    x.ts.sort((a, b) => (a.day || '') < (b.day || '') ? -1 : 1);
    const now = today(), past = x.ts.filter(t => t.day && t.day <= now), last = past.at(-1) || x.ts[0];
    return { ...x, past, last, title: last.title, unit: last.unit, goal: last.goal, moved: x.ts.reduce((n, t) => n + (t.moved || 0), 0) };
  });
}
function habit(g, days) {
  const now = today(), by = Object.fromEntries(g.past.map(t => [t.day, t]));
  const cells = days.map(k => { const t = by[k]; return { k, s: !t ? 'none' : t.done ? 'done' : t.count || t.act ? 'some' : k === now ? 'wait' : 'miss' }; });
  const due = cells.filter(c => ['done', 'some', 'miss'].includes(c.s)), done = due.filter(c => c.s === 'done').length;
  let streak = 0;
  for (const t of [...g.past].reverse()) { if (t.done) streak++; else if (t.day !== now) break; }
  return { cells, due: due.length, done, streak };
}
const CELL = { done: 'done', some: 'partly done', miss: 'missed', wait: 'still to do', none: 'not planned' };

function statsView() {
  const s = ui.stat, now = today(), days = [...Array(s.range)].map((_, i) => addDays(now, i - s.range + 1));
  const all = groups(), habits = all.filter(g => g.repeats && g.past.length).map(g => ({ g, h: habit(g, days) })).filter(x => x.h.due || x.h.cells.at(-1).s === 'wait');
  const logged = all.filter(g => g.past.some(t => t.count || t.act) || g.repeats && g.unit && g.past.length).sort((a, b) => !!b.unit - !!a.unit || b.past.length - a.past.length);
  const pick = logged.find(g => g.id === s.id) || logged[0];
  const late = all.filter(g => g.moved).sort((a, b) => b.moved - a.moved).slice(0, 5);
  const behind = habits.map(({ g, h }) => {
    const seen = g.past.filter(t => days.includes(t.day) && (t.day < now || t.done)), avg = seen.length ? seen.reduce((n, t) => n + amount(t, g.unit), 0) / seen.length : 0;
    const rate = h.due ? h.done / h.due : 1, short = g.goal ? avg / g.goal : 1;
    return { g, h, avg, score: Math.min(rate, short), why: short < rate ? `About ${named(round1(avg), g.unit)} each time. Your goal is ${nice(g.goal)}.` : `Done ${h.done} of ${h.due} times.` };
  }).filter(x => x.h.due >= 3 && x.score < .75).sort((a, b) => a.score - b.score).slice(0, 5);
  const none = t => `<p class="none">${t}</p>`;
  const row = (g, sub) => `<button class="srow" data-a="open" data-id="${g.last.id}"><b>${esc(g.title)}</b><small>${sub}</small></button>`;
  return `<div class="scroll stats" data-keep="stats"><div class="sw1"><div class="stop"><h1>Stats</h1><i class="grow"></i><div class="seg">${[7, 30, 90].map(n => `<button class="${s.range === n ? 'on' : ''}" data-a="srange" data-v="${n}">${n} days</button>`).join('')}</div><button class="ic" data-a="view" data-v="tasks" aria-label="Close Stats">${ic('x', 15)}</button></div>
    ${S.tasks.some(t => t.fake) ? '<p class="none">Some of this history is made up, so you can see how the page looks. <button class="lnk" data-a="dropfake">Remove it</button></p>' : ''}
    <section><h2>Habits</h2>${habits.length ? `<div class="habits">${habits.map(({ g, h }) => `<button class="hab ${pick && pick.id === g.id ? 'on' : ''}" data-a="spick" data-v="${g.id}"><span><b>${esc(g.title)}</b><small>${h.streak > 1 ? `${h.streak} in a row` : h.streak ? 'Done last time' : 'No streak right now'}</small></span><span class="cells" style="gap:${s.range > 30 ? 1 : 2}px">${h.cells.map(c => `<i class="${c.s}" title="${wd(c.k)} ${label(c.k).main}: ${CELL[c.s]}"></i>`).join('')}</span><span class="of"><b>${h.done} of ${h.due}</b></span></button>`).join('')}</div>
      <p class="key"><i class="done"></i>Done<i class="some"></i>Partly<i class="miss"></i>Missed</p>` : none('Give a task a repeat, like every day, and it becomes a habit here.')}</section>
    <section>${pick ? chart(pick, days, logged) : `<h2>Progress</h2>${none('Click the time on any task to log pages, steps or time. The graph shows up here.')}`}</section>
    <div class="two"><section><h2>What you put off most</h2>${late.map(g => row(g, `Moved to a later day ${g.moved === 1 ? 'once' : `${g.moved} times`}${g.last.done ? ', then done' : ''}`)).join('') || none('Nothing has been pushed back.')}</section>
    <section><h2>What needs more from you</h2>${behind.map(x => row(x.g, x.why)).join('') || none('Your habits are on track.')}</section></div></div></div>`;
}
function chart(g, days, logged) {
  const s = ui.stat, timed = IN_MIN[g.unit], byCount = g.unit && (timed || s.by !== 'min'), unit = byCount ? g.unit : 'min', goal = byCount ? g.goal : 0, now = today();
  const val = k => g.past.filter(t => t.day === k).reduce((n, t) => n + (byCount ? amount(t, g.unit) : t.act || 0), 0);
  const vs = days.map(k => ({ k, v: byCount ? num(val(k)) : Math.round(val(k)), t: g.past.find(t => t.day === k) }));
  const total = vs.reduce((n, x) => n + x.v, 0), used = vs.filter(x => x.v).length;
  const rough = Math.max(goal, 1, ...vs.map(x => x.v)), stepBase = 10 ** Math.floor(Math.log10(rough / 2)), step = Math.max(byCount && rough < 2 ? .5 : 1, [1, 2, 5, 10].map(m => m * stepBase).find(m => rough / m <= 4)), top = Math.ceil(rough / step) * step;
  const every = Math.ceil(days.length / 7), best = Math.max(...vs.map(x => x.v));
  return `<div class="stop"><h2>${logged.length > 1 ? 'Progress' : esc(g.title)}</h2>${logged.length > 1 ? `<select id="s-pick" data-spick aria-label="Task to show">${opts(Object.fromEntries(logged.map(l => [l.id, l.title])), g.id)}</select>` : ''}<i class="grow"></i>${g.unit && !timed ? `<div class="seg"><button class="${byCount ? 'on' : ''}" data-a="sby" data-v="n">${esc(g.unit)}</button><button class="${byCount ? '' : 'on'}" data-a="sby" data-v="min">minutes</button></div>` : ''}<button class="btn" data-a="log" data-id="${g.last.id}">Log ${g.last.day === now ? 'today' : 'latest'}</button></div>
    <p class="sum"><b>${byCount ? nice(total) : long(total)}</b> ${byCount ? `${esc(unit)} ` : ''}in ${days.length} days${used ? `, about ${byCount ? esc(named(round1(total / used), unit)) : long(total / used)} on each day you did it` : ''}</p>
    <div class="plot"><div class="yax">${[...Array(Math.round(top / step) + 1)].map((_, i) => `<span style="bottom:${i * step / top * 100}%">${i * step >= 1000 ? `${round1(i * step / 1000)}k` : round1(i * step)}</span>`).join('')}</div><div class="bars">${[...Array(Math.round(top / step) + 1)].map((_, i) => `<u style="bottom:${i * step / top * 100}%"></u>`).join('')}${goal ? `<em style="bottom:${goal / top * 100}%"><span>Goal ${nice(goal)}</span></em>` : ''}
      ${vs.map((x, i) => `<button class="b" ${x.t ? `data-a="log" data-id="${x.t.id}"` : 'disabled'} aria-label="${wd(x.k)} ${label(x.k).main}: ${nice(x.v)} ${esc(unit)}"><i style="height:${x.v / top * 100}%">${x.v && x.v === best && vs.findIndex(y => y.v === best) === i ? `<strong>${nice(x.v)}</strong>` : ''}</i><span class="tip">${wd(x.k)} ${label(x.k).main}<br><b>${nice(x.v)} ${esc(unit)}</b></span>${(days.length - 1 - i) % every === 0 ? `<small>${x.k === now ? 'Today' : label(x.k).main}</small>` : ''}</button>`).join('')}</div></div>
    <details class="tbl"><summary>Show as a table</summary><table><tr><th>Day</th><th>${esc(unit)}</th></tr>${vs.filter(x => x.v).reverse().map(x => `<tr><td>${wd(x.k)} ${label(x.k).main}</td><td>${nice(x.v)}</td></tr>`).join('') || '<tr><td colspan="2">Nothing logged yet</td></tr>'}</table></details>`;
}
const STATS_ACTIONS = {
  srange: d => { ui.stat.range = +d.v; render(); }, sby: d => { ui.stat.by = d.v; render(); }, spick: d => { ui.stat.id = d.v; render(); },
};
