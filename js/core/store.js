// Сохранение: версия, миграции, проверка каждого поля, контрольная сумма и резервная копия.
import { PLANETS, ITEMS, ACHIEVEMENTS, QUESTS } from '../data/levels.js';

export const VERSION = 3;
const KEY = 'lp_rahel_progress_v3', BAK = KEY + '_bak', KEY_V2 = 'lp_rahel_progress_v2';
const STATS = ['pulled', 'watered', 'bloomed', 'cleaned', 'sheltered', 'talked', 'trust', 'still', 'ritual', 'tamed', 'lamps', 'lampStreak', 'kingStreak', 'riddles', 'freed', 'heard', 'pagesRead', 'skystars', 'quiz', 'comeback', 'plays'];

export function blank() {
    return {
        v: VERSION, lang: null,
        settings: { music: 0.6, sfx: 0.8, voice: 1, mute: false, prompts: true, motion: null, difficulty: 1, age: null, openAll: false, pair: 'ru-he' },
        levels: Object.fromEntries(PLANETS.map(p => [p, {}])),
        best: Object.fromEntries(PLANETS.map(p => [p, 0])),
        foxBestTime: null,
        stats: Object.fromEntries(STATS.map(k => [k, 0])),
        items: {}, ach: {}, words: {}, pages: {}, seen: {},
        quests: { day: '', list: [] }, dust: 5, sky: { pts: [], links: [] }, playSec: 0, last: 'b612'
    };
}

const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const num = (v, d, a = 0, b = 1e7) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(a, Math.min(b, v)) : d);
const bool = (v, d) => (typeof v === 'boolean' ? v : d);

// Любые данные → заведомо правильная структура. Неизвестное отбрасывается, испорченное заменяется.
export function sanitize(d) {
    d = obj(d);
    const o = blank(), s = obj(d.settings);
    if (['ru', 'he', 'en'].includes(d.lang)) o.lang = d.lang;
    for (const k of ['music', 'sfx', 'voice']) o.settings[k] = num(s[k], o.settings[k], 0, 1);
    for (const k of ['mute', 'prompts', 'openAll']) o.settings[k] = bool(s[k], o.settings[k]);
    o.settings.motion = typeof s.motion === 'boolean' ? s.motion : null;
    o.settings.difficulty = Math.round(num(s.difficulty, 1, 0, 3));
    o.settings.age = typeof s.age === 'number' && s.age >= 5 && s.age <= 12 ? Math.round(s.age) : null; // 12 — «12 и старше»; хранится только на устройстве
    if (['single', 'ru-he', 'ru-en', 'he-en'].includes(s.pair)) o.settings.pair = s.pair;
    for (const p of PLANETS) {
        const l = obj(obj(d.levels)[p]);
        for (let i = 1; i <= 5; i++) if (l[i] !== undefined) { const v = Math.round(num(l[i], 0, 0, 3)); if (v) o.levels[p][i] = v; }
        o.best[p] = Math.round(num(obj(d.best)[p], 0));
    }
    if (typeof d.foxBestTime === 'number' && d.foxBestTime > 0 && Number.isFinite(d.foxBestTime)) o.foxBestTime = d.foxBestTime;
    for (const k of STATS) o.stats[k] = Math.round(num(obj(d.stats)[k], 0));
    for (const { id } of ITEMS) if (obj(d.items)[id]) o.items[id] = 1;
    for (const [id] of ACHIEVEMENTS) if (obj(d.ach)[id]) o.ach[id] = 1;
    for (const [k, v] of Object.entries(obj(d.words))) if (PLANETS.some(p => new RegExp(`^${p}\\.[0-7]$`).test(k))) o.words[k] = Math.round(num(v, 0, 0, 99));
    for (const p of PLANETS) if (obj(d.pages)[p]) o.pages[p] = 1;
    for (const k of ['start', 'all', ...PLANETS, ...PLANETS.map(p => 'out_' + p), ...PLANETS.map(p => 'visit_' + p)]) if (obj(d.seen)[k]) o.seen[k] = 1;
    const q = obj(d.quests);
    if (typeof q.day === 'string' && Array.isArray(q.list)) {
        o.quests = { day: q.day.slice(0, 10), list: q.list.slice(0, 3).map(obj).filter(x => QUESTS.some(z => z[0] === x.id)).map(x => ({ id: x.id, from: num(x.from, 0), done: !!x.done })) };
    }
    o.dust = Math.round(num(d.dust, 5, 0, 9999));
    const sky = obj(d.sky);
    if (Array.isArray(sky.pts)) o.sky.pts = sky.pts.slice(0, 200).filter(p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite)).map(p => [num(p[0], 0, 0, 1), num(p[1], 0, 0, 1)]);
    if (Array.isArray(sky.links)) o.sky.links = sky.links.slice(0, 400).filter(l => Array.isArray(l) && l.length === 2 && l.every(i => Number.isInteger(i) && i >= 0 && i < o.sky.pts.length));
    o.playSec = num(d.playSec, 0, 0, 1e9);
    if (PLANETS.includes(d.last)) o.last = d.last;
    return o;
}

// Прогресс из версии 2 (рекорды первой игры) переносится в новую
export function migrateV2(d) {
    d = obj(d);
    const o = blank(), n = v => Math.round(num(v, 0));
    o.best.b612 = n(d.bestB612); o.best.lamplighter = n(d.lampBest); o.best.king = n(d.kingBest); o.best.businessman = n(d.bizBest);
    o.stats.pulled = o.best.b612; o.stats.lampStreak = o.best.lamplighter; o.stats.kingStreak = o.best.king; o.stats.freed = o.best.businessman;
    o.stats.tamed = d.foxTamed ? 1 : 0; o.foxBestTime = num(d.foxBestTime, null);
    // Играл раньше — пройденные планеты остаются открытыми
    const played = { b612: o.best.b612, king: o.best.king, businessman: o.best.businessman, lamplighter: o.best.lamplighter, fox: o.stats.tamed };
    const last = PLANETS.reduce((a, p, i) => (played[p] ? i : a), -1);
    for (let i = 0; i <= last; i++) o.levels[PLANETS[i]][1] = 1;
    return o;
}

export function checksum(s) { let h = 5381; for (let i = 0; i < s.length; i++) h = (Math.imul(h, 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
export const pack = d => { const body = JSON.stringify(d); return JSON.stringify({ sum: checksum(body), body }); };
export function unpack(rawText) {
    const w = JSON.parse(rawText);
    if (!w || typeof w.body !== 'string' || checksum(w.body) !== w.sum) throw new Error('checksum');
    const d = JSON.parse(w.body);
    if (!d || d.v > VERSION) throw new Error('version');
    return sanitize(d);
}

const ls = {
    get: k => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } },
    del: k => { try { localStorage.removeItem(k); } catch { /* хранилище недоступно */ } }
};

export function loadFrom(get) {
    for (const k of [KEY, BAK]) {
        const r = get(k);
        if (!r) continue;
        try { return { data: unpack(r), source: k === KEY ? 'main' : 'backup' }; } catch { /* пробуем копию */ }
    }
    const old = get(KEY_V2);
    if (old) { try { const d = migrateV2(JSON.parse(old)); const l = get('lp_lang'), pr = get('lp_book_pair'); return { data: sanitize({ ...d, lang: l, settings: { ...d.settings, pair: pr } }), source: 'v2' }; } catch { /* начнём заново */ } }
    return { data: blank(), source: 'new' };
}

let timer = null;
export const store = { data: blank(), source: 'new' };
export function load() { Object.assign(store, loadFrom(ls.get)); return store.data; }
export function flush() {
    clearTimeout(timer); timer = null;
    const prev = ls.get(KEY);
    if (prev) { try { unpack(prev); ls.set(BAK, prev); } catch { /* испорченное не копируем */ } }
    ls.set(KEY, pack(store.data));
}
export function save() { if (!timer) timer = setTimeout(flush, 250); }
export function reset() {
    const { lang, settings } = store.data;
    clearTimeout(timer); timer = null;
    [KEY, BAK, KEY_V2].forEach(ls.del);
    store.data = { ...blank(), lang, settings: { ...settings, openAll: false } };
    flush();
}
