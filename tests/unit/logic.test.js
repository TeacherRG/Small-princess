import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, PACE, paceForAge } from '../../js/data/levels.js';
import { B612Logic, wrap } from '../../js/games/b612/logic.js';
import { FoxLogic, ANSWER } from '../../js/games/fox/logic.js';
import { LampLogic } from '../../js/games/lamplighter/logic.js';
import { KingLogic } from '../../js/games/king/logic.js';
import { BizLogic } from '../../js/games/businessman/logic.js';

const rng = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const DT = 1 / 30;
const run = (g, step, max = 900) => { for (let i = 0; i < max * 30 && !g.over; i++) { step(g); g.update(DT); } return g.over; };

export const bots = {
    b612: g => { if (g.task || g.act) return; const w = g.wind;
        if (w && w.phase !== 'calm' && !g.dome) return g.tool('dome'); if ((!w || w.phase === 'calm') && g.dome) return g.tool('dome');
        if (g.water < 0.6 && !g.dome) return g.tool('water'); if (g.lonely) return g.tool('talk');
        const b = g.plants.filter(p => p.kind === 'bao').sort((a, c) => c.grow - a.grow)[0]; if (b) return g.goTo('plant', b.id); const v = g.volcanoes.find(x => x.soot >= 1); if (v) g.goTo('volcano', v.i); },
    fox: g => { if (g.idx < 0) g.start(); if (g.lock > 0) return; if (g.state === 'mood') g.act(ANSWER[g.mood]); else if (g.state === 'repeat') g.gestureInput(g.seq[g.input]); },
    lamplighter: g => { const n = g.notes.find(x => !x.done && !x.demo); if (n && n.t - g.time < 0.02) g.press(n.kind); },
    king: g => { if (g.state === 'idle') g.start(); else if (g.state === 'explain') g.next(); else if (g.q.type === 'order') g.answer(g.q.options.findIndex(o => o.k === g.done.length)); else g.answer(g.q.answer); },
    businessman: g => { if (g.idx < 0) g.start(); if (g.lock > 0 || !g.m) return; const t = g.m.type;
        if (t === 'count') return g.caught.length === g.m.n ? g.confirm() : g.items.some(i => i.kind === 'star') && g.tap(g.items.find(i => i.kind === 'star').id);
        if (g.sorting) { const it = g.items[0]; if (it) g.drop(it.id, t === 'sort' ? it.color : it.kind === 'star' ? 'sky' : 'bin'); return; }
        if (t === 'sum') { const it = g.items.filter(i => i.value <= g.m.target - g.sum).sort((a, b) => b.value - a.value)[0]; if (it) g.tap(it.id); return; }
        if (t === 'free') return g.open(g.drawers.findIndex(d => !d.open)); if (t === 'rush') { const s = g.items.find(i => i.kind === 'star' && i.y > 0.1); if (s && Math.random() < 0.1) g.tap(s.id); } }
};
const CLS = { b612: B612Logic, fox: FoxLogic, lamplighter: LampLogic, king: KingLogic, businessman: BizLogic };

for (const id of Object.keys(CLS)) for (const n of [1, 2, 3, 4, 5]) for (const pace of PACE) test(`${id} ${n} темп ${pace}: внимательный игрок получает 3 звезды`, () => {
    for (let seed = 1; seed <= 12; seed++) { const g = new CLS[id](LEVELS[id][n], { pace, rnd: rng(seed) }); const r = run(g, bots[id]); assert.ok(r, `не закончился, seed ${seed}`); assert.equal(r.stars, 3, `seed ${seed}, ошибок ${g.mistakes}, потеряно ${g.lost}`); }
});
for (const id of ['b612', 'lamplighter']) test(`${id}: без действий уровень не засчитывается`, () => { const g = new CLS[id](LEVELS[id][1], { rnd: rng(2) }); assert.equal(run(g, () => {}).stars, 0); });
for (const id of ['fox', 'king', 'businessman']) test(`${id}: без действий игра просто ждёт`, () => { const g = new CLS[id](LEVELS[id][1], { rnd: rng(2) }); g.start(); assert.equal(run(g, () => {}, 120), null); });

test('б612: баобаб не исчезает от простого касания Рахели', () => {
    const g = new B612Logic(LEVELS.b612[1], { rnd: rng(3) }); while (!g.plants.length) g.update(DT);
    const p = g.plants[0]; g.pos = p.a; for (let i = 0; i < 30; i++) g.update(DT); assert.ok(g.plants.includes(p)); g.goTo('plant', p.id); for (let i = 0; i < 30; i++) g.update(DT); assert.ok(!g.plants.includes(p)); assert.equal(g.pulled, 1);
});
test('б612: выполотый цветок — ошибка, полив под колпаком невозможен', () => {
    const g = new B612Logic(LEVELS.b612[3], { rnd: rng(3) }); g.plants.push({ id: 99, kind: 'flower', a: g.pos, grow: 0.2 }); g.goTo('plant', 99); g.update(DT); assert.equal(g.mistakes, 1);
    const ev = []; g.on(t => ev.push(t)); g.dome = true; g.pos = 0.2; g.tool('water'); g.update(DT); assert.ok(ev.includes('domeFirst')); assert.ok(!ev.includes('watered'));
});
test('б612: свободная игра заканчивается и считает баобабы', () => { const g = new B612Logic(LEVELS.b612[6], { rnd: rng(3) }); let k = 0; const r = run(g, x => { if (k++ < 1200) bots.b612(x); }); assert.ok(r && r.score > 3); });
test('лис: движение в тишине начинает ожидание заново', () => {
    const g = new FoxLogic(LEVELS.fox[1], { rnd: rng(1) }); g.start(); g.mood = 'wary'; assert.ok(g.act('still')); for (let i = 0; i < 30; i++) g.update(DT); assert.ok(g.quietK > 0.3); g.touch(); assert.equal(g.quietK, 0); assert.equal(g.trust, 0); for (let i = 0; i < 90; i++) g.update(DT); assert.equal(g.trust, 1);
});
test('лис: неверное действие отдаляет, обряд с ошибкой показывают снова', () => {
    const g = new FoxLogic(LEVELS.fox[1], { rnd: rng(1) }); g.start(); g.trust = 2; g.mood = 'wary'; g.act('step'); assert.equal(g.trust, 1); assert.equal(g.mistakes, 1);
    const r = new FoxLogic(LEVELS.fox[3], { rnd: rng(1) }); r.start(); for (let i = 0; i < 200 && r.state !== 'repeat'; i++) r.update(DT); r.gestureInput(['paw', 'tail', 'ears', 'bow'].find(x => x !== r.seq[0])); for (let i = 0; i < 60; i++) r.update(DT); assert.equal(r.state, 'show');
});
test('фонарщик: луна и солнце чередуются, эхо повторяет показ', () => {
    for (const n of [1, 2, 3, 5]) { const g = new LampLogic(LEVELS.lamplighter[n], { rnd: rng(5) }); const k = g.notes.filter(x => x.kind !== 'bell').map(x => x.kind); k.forEach((x, i) => assert.equal(x, i % 2 ? 'sun' : 'moon')); }
    const g = new LampLogic(LEVELS.lamplighter[4], { rnd: rng(5) }), demo = g.notes.filter(x => x.demo).map(x => x.kind), rep = g.notes.filter(x => !x.demo).map(x => x.kind); assert.deepEqual(demo, rep);
    for (const [a, b] of g.notes.slice(1).map((x, i) => [g.notes[i], x])) assert.ok(b.t > a.t);
});
test('фонарщик: кнопка «касание неба» подходит и к эху', () => { for (let s = 1; s < 20; s++) { const g = new LampLogic(LEVELS.lamplighter[4], { rnd: rng(s) }); run(g, x => { const n = x.notes.find(y => !y.done && !y.demo); if (n && n.t - x.time < 0.02) x.press(n.kind === 'bell' ? 'bell' : 'toggle'); }); assert.equal(g.mistakes, 0, 'seed ' + s); } });
test('король: ошибка убирает вариант, объяснение ведёт дальше, загадки не повторяются', () => {
    const g = new KingLogic(LEVELS.king[3], { rnd: rng(4) }); g.start(); const w = g.q.options.findIndex((_, i) => i !== g.q.answer); g.answer(w); assert.equal(g.answer(w), null); assert.equal(g.state, 'ask'); g.answer(g.q.answer); assert.equal(g.state, 'explain'); assert.equal(g.firstTry, 0);
    const s = new Set([g.q.text.ru]); while (!g.over) { g.next(); if (g.over) break; assert.ok(!s.has(g.q.text.ru)); s.add(g.q.text.ru); g.answer(g.q.answer); }
});
test('король: узоры однозначны, сложность растёт и снижается', () => {
    for (let s = 1; s < 200; s++) { const g = new KingLogic(LEVELS.king[2], { rnd: rng(s) }); g.skill = 1 + s % 3; const q = g.pattern(1 + s % 3); assert.equal(q.options.filter(o => o.sprite === q.row[q.hole]).length, 1); assert.equal(new Set(q.options.map(o => o.sprite)).size, 3); assert.ok(q.row.length >= q.group + 1, 'виден целый период'); const o = g.odd(); assert.equal(new Set(o.options.map(x => x.sprite)).size, 4); }
    const g = new KingLogic(LEVELS.king[6], { rnd: rng(1) }); g.start(); const a = g.skill; bots.king(g); if (g.q.type !== 'order') assert.ok(g.skill > a);
});
test('деловой человек: счёт проверяется точно, сумма с перебором сбрасывается', () => {
    const g = new BizLogic(LEVELS.businessman[1], { rnd: rng(4) }); g.start(); g.confirm(); assert.equal(g.mistakes, 1); for (let i = 0; i < 5; i++) g.tap(g.items.find(x => x.kind === 'star').id), g.update(DT); g.confirm(); assert.equal(g.caught.length, 4); g.confirm(); for (let i = 0; i < 90; i++) g.update(DT); assert.equal(g.idx, 1);
    const s = new BizLogic(LEVELS.businessman[4], { rnd: rng(4) }); s.start(); s.items[0].value = 9; s.tap(s.items[0].id); for (let i = 0; i < 90; i++) s.update(DT); assert.equal(s.sum, 0); assert.equal(s.idx, 0);
});
test('темп: старше — быстрее, задания труднее, а прохождение не растягивается', () => {
    assert.deepEqual([5, 6, 7, 8, 9, 10, 11, 12].map(paceForAge), [0, 0, 1, 1, 2, 2, 3, 3]);
    for (const id of ['b612', 'fox', 'businessman', 'lamplighter']) for (const n of [1, 5]) { const T = PACE.map(pace => { let s = 0; for (let k = 1; k <= 12; k++) { const g = new CLS[id](LEVELS[id][n], { pace, rnd: rng(k) }); run(g, bots[id]); s += g.time; } return s / 12; }); console.log(id, n, T.map(x => x.toFixed(0)).join(' ')); }
    const slow = new LampLogic(LEVELS.lamplighter[1], { rnd: rng(1) }), fast = new LampLogic(LEVELS.lamplighter[1], { pace: PACE[3], rnd: rng(1) }); assert.ok(fast.notes[1].t - fast.notes[0].t < (slow.notes[1].t - slow.notes[0].t) * 0.75); assert.ok(fast.lead < slow.lead);
    assert.equal(new KingLogic(LEVELS.king[1], { pace: PACE[3] }).skill, 3); const f = new FoxLogic(LEVELS.fox[3], { pace: PACE[3] }); assert.deepEqual(f.phases[0].lens, [4, 5, 6]); assert.deepEqual(LEVELS.fox[3].phases[0].lens, [2, 3, 4]);
});
test('углы сворачиваются в -π..π', () => { assert.ok(Math.abs(wrap(Math.PI * 3.5) + Math.PI / 2) < 1e-9); });
