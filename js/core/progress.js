// Прогресс: открытия, награды, достижения, задания дня. Чистая логика над store.data.
import { store, save } from './store.js';
import { PLANETS, LEVELS_PER_PLANET, ENDLESS, ITEMS, SECRET, ACHIEVEMENTS, QUESTS, QUEST_DUST } from '../data/levels.js';

const P = () => store.data;
let notify = () => {};
export const onReward = fn => { notify = fn; };

export function planetOpen(id) {
    const i = PLANETS.indexOf(id), p = P();
    return p.settings.openAll || i === 0 || !!p.levels[id][1] || !!p.levels[PLANETS[i - 1]][1];
}
export function levelOpen(id, n) {
    const p = P();
    if (p.settings.openAll) return true;
    if (!planetOpen(id)) return false;
    if (n === ENDLESS) return !!p.levels[id][3];
    return n === 1 || !!p.levels[id][n - 1];
}
export const planetStars = id => Object.values(P().levels[id]).reduce((a, b) => a + b, 0);
export function nextLevel(id) {
    for (let n = 1; n <= LEVELS_PER_PLANET; n++) if (!P().levels[id][n]) return n;
    return LEVELS_PER_PLANET;
}
export function summary(p = P()) {
    return {
        stars: PLANETS.reduce((a, id) => a + Object.values(p.levels[id]).reduce((x, y) => x + y, 0), 0),
        words: Object.values(p.words).filter(v => v >= 2).length,
        items: Object.keys(p.items).length,
        secrets: Object.values(SECRET).filter(id => p.items[id]).length,
        visited: PLANETS.filter(id => p.seen['visit_' + id]).length,
        finished: PLANETS.filter(id => p.levels[id][LEVELS_PER_PLANET]).length
    };
}
function check() {
    const p = P(), s = summary();
    for (const [id, f] of ACHIEVEMENTS) if (!p.ach[id]) { const [a, b] = f(p, s); if (a >= b) { p.ach[id] = 1; notify('ach', id); } }
    for (const q of p.quests.list) if (!q.done) {
        const [, stat, goal] = QUESTS.find(z => z[0] === q.id);
        if (p.stats[stat] - q.from >= goal) { q.done = true; p.dust += QUEST_DUST; notify('quest', q.id); }
    }
    save();
}
export const achProgress = id => { const [a, b] = ACHIEVEMENTS.find(x => x[0] === id)[1](P(), summary()); return [Math.min(a, b), b]; };

export function count(stat, n = 1) { P().stats[stat] += n; check(); }
export function peak(stat, v) { if (v > P().stats[stat]) { P().stats[stat] = v; check(); } }

// Задания дня: три штуки по дате, без штрафов и без серий
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const NEEDS = { riddles: 'king', freed: 'businessman', lamps: 'lamplighter', trust: 'fox' };
export function ensureQuests(day = today()) {
    const p = P();
    if (p.quests.day === day && p.quests.list.length) return p.quests.list;
    let h = 7; for (const c of day) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    // Предлагаем только то, что ребёнок уже может сделать
    const pool = QUESTS.filter(([id]) => !NEEDS[id] || planetOpen(NEEDS[id])), list = [];
    while (list.length < 3) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const [q] = pool.splice((h >>> 8) % pool.length, 1); list.push({ id: q[0], from: p.stats[q[1]], done: false }); }
    p.quests = { day, list }; save();
    return list;
}
export function questProgress(q) { const [, stat, goal] = QUESTS.find(z => z[0] === q.id); return [q.done ? goal : Math.min(goal, P().stats[stat] - q.from), goal]; }

export function giveItem(id) {
    if (P().items[id]) return false;
    P().items[id] = 1; check(); return true;
}
export function findSecret(planet) {
    const ok = giveItem(SECRET[planet]);
    if (ok) { P().dust += 3; save(); }
    return ok;
}
export const secretFound = planet => !!P().items[SECRET[planet]];

// Итог уровня. Возвращает всё, что нужно показать на экране победы
export function finishLevel(id, n, { stars, score }) {
    const p = P(), r = { items: [], planet: null, dust: 0, record: false, first: false };
    if (n === ENDLESS) {
        r.dust = Math.min(5, Math.floor(score / 8)); p.dust += r.dust;
        if (score > p.best[id]) { p.best[id] = score; r.record = score > 0; }
        check(); return r;
    }
    if (!stars) { check(); return r; }
    const i = PLANETS.indexOf(id), nextId = PLANETS[i + 1], wasOpen = nextId && planetOpen(nextId);
    const prev = p.levels[id][n] || 0;
    r.first = !prev;
    r.dust = Math.max(0, stars - prev) + 1; p.dust += r.dust;
    p.levels[id][n] = Math.max(prev, stars);
    for (const it of ITEMS) if (it.planet === id && it.how === n && !p.items[it.id]) { p.items[it.id] = 1; r.items.push(it); }
    if (nextId && !wasOpen && planetOpen(nextId)) r.planet = nextId;
    check();
    return r;
}
export function visit(id) { P().seen['visit_' + id] = 1; P().last = id; check(); }

// Слово считается выученным после двух встреч: послушать, увидеть в игре или ответить верно
export const wordKnown = k => (P().words[k] || 0) >= 2;
export function meetWord(k, by = 1) { P().words[k] = Math.min(99, (P().words[k] || 0) + by); check(); }
export function readPage(planet) { P().stats.pagesRead++; P().pages[planet] = 1; check(); }
export function skyChanged(added) { if (added > 0) P().stats.skystars += added; check(); }
