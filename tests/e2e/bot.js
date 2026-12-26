// Игрок-бот внутри страницы: нажимает настоящие кнопки и холст, а время прокручивает быстрее.
export const bot = `(() => {
const app = window.__app, down = b => b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 }));
const tap = (s, x, y) => { s.pointer('down', x, y); s.pointer('up', x, y); };
const acts = {
  b612(s, L, V) {
    if (L.task || L.act) return; if (L.cfg.endless && L.pulled > 14) return;
    if (L.lonely) return V.bTalk.click(); const w = L.wind; if (w && (w.phase !== 'calm') !== L.dome) return V.bDome.click();
    if (L.thirsty && !L.dome) return V.bWater.click();
    const b = L.plants.filter(p => p.kind === 'bao').sort((a, c) => c.grow - a.grow)[0]; if (b) return tap(s, ...V.at(b.a, 14 * V.k));
    const v = L.volcanoes.find(v => v.soot >= 0.95); if (v) tap(s, ...V.at(v.a, 28 * V.k));
  },
  fox(s, L, V) { if (L.lock > 0) return; if (L.state === 'mood') V.btn[{ curious: 'step', wary: 'still', sad: 'word', playful: 'play' }[L.mood]].click(); else if (L.state === 'repeat') { const g = L.seq[L.input]; V.btn[L.cfg.endless && L.seq.length > 5 ? (g === 'paw' ? 'tail' : 'paw') : g].click(); } },
  lamplighter(s, L, V) { if (L.cfg.endless && L.hits > 40) return; const n = L.notes.find(x => !x.done && !x.demo); if (n && Math.abs(n.t - L.time) < 0.05) down(V.btn[n.kind]); },
  king(s, L, V) { if (L.state === 'explain') return V.card.querySelector('.riddle-foot .gold')?.click(); if (L.state !== 'ask') return; const bad = L.cfg.endless && L.solved > 7, i = L.q.type === 'order' ? L.q.options.findIndex(o => o.k === L.done.length) : L.q.answer; const no = L.q.options.findIndex((_, j) => j !== i && !L.out.has(j) && !L.done.includes(j)), b = V.opts[bad && no >= 0 ? no : i]; b?.click(); },
  businessman(s, L, V) {
    if (L.lock > 0 || !L.m) return; const m = L.m, star = L.items.filter(i => i.kind === 'star' && i.y > 0.02);
    if (m.type === 'count') { if (L.caught.length >= m.n) return V.bar.querySelector('button').click(); }
    if (m.type === 'free') { const d = L.drawers.find(d => !d.open); const [x, y] = V.drawerAt(d.i); return tap(s, x, y); }
    if (L.sorting) { const it = L.items.find(i => i.y > 0.02 && i.y < 0.9); if (!it) return; if (L.sel === null) return tap(s, ...V.P(it)); const c = L.get(L.sel), k = m.type === 'sort' ? c.color : c.kind === 'star' ? 'sky' : 'bin'; const [x, y] = V.basketAt(L.baskets.indexOf(k)); return tap(s, x, y); }
    let it = star[0]; if (m.type === 'sum') { const left = m.target - L.sum; it = star.find(i => i.value === left) || star.filter(i => i.value < left).sort((a, b) => b.value - a.value)[0]; } if (it) tap(s, ...V.P(it));
  }
};
// Прокрутка: шаг 1/60, каждый восьмой кадр рисуется по-настоящему
window.__run = (sec = 200) => { const s = app.session, e = app.engine; let i = 0; const max = sec * 60; while (!s.logic.over && i++ < max) { e.time += 1 / 60; s.animate(1 / 60, e.time); s.update(1 / 60); if (i % 3 === 0) acts[s.planet](s, s.logic, s.view); if (i % 8 === 0) e.draw(); } return s.logic.over; };
window.__skim = sec => { const s = app.session, e = app.engine; for (let i = 0; i < sec * 60 && !s.logic.over; i++) { e.time += 1 / 60; s.animate(1 / 60, e.time); s.update(1 / 60); if (i % 3 === 0) acts[s.planet](s, s.logic, s.view); } };
})()`;
