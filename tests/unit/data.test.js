import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DICT, format, plural } from '../../js/core/i18n.js';
import { RIDDLES, CATS } from '../../js/data/riddles.js';
import { bookExcerpts } from '../../js/data/books.js';
import { ITEMS, ACHIEVEMENTS, QUESTS, PLANETS, LEVELS } from '../../js/data/levels.js';
import * as S from '../../js/core/store.js';
import * as P from '../../js/core/progress.js';

const flat = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? flat(v, p + k + '.') : [[p + k, v]]));
const RX = { ru: /[a-zA-Z\u0590-\u05FF]/, he: /[a-zA-Z\u0400-\u04FF]/, en: /[\u0400-\u04FF\u0590-\u05FF]/ };
const clean = s => s.replace(/\{\w+(\|[^}]*)?\}/g, m => (m.includes('|') ? m.replace(/\{\w+/, '') : ''));

test('во всех языках одинаковый набор ключей и параметров', () => {
    const r = Object.fromEntries(flat(DICT.ru)); for (const l of ['he', 'en']) { const o = Object.fromEntries(flat(DICT[l])); assert.deepEqual(Object.keys(o).sort(), Object.keys(r).sort()); for (const k in r) { const pr = s => [...new Set([...s.matchAll(/\{(\w+)/g)].map(m => m[1]))].sort().join(); assert.equal(pr(o[k]), pr(r[k]), l + ' ' + k); } }
});
test('языки не смешиваются', () => {
    for (const l of ['ru', 'he', 'en']) { for (const [k, v] of flat(DICT[l])) if (!/^(story|outro)\..*\.0$/.test(k)) assert.ok(!RX[l].test(clean(v)), `${l} ${k}: ${v}`); for (const r of RIDDLES) for (const s of [r.q[l], r.why[l], ...(r.a ? r.a[l] : [])]) assert.ok(!RX[l].test(s), s); for (const p of PLANETS) for (const w of bookExcerpts[p].vocab) assert.ok(!RX[l].test(w[l]), w[l]); }
});
test('загадки полны, верный ответ единственный', () => { for (const r of RIDDLES) for (const l of ['ru', 'he', 'en']) { assert.ok(r.q[l] && r.why[l]); if (r.a) { assert.equal(r.a[l].length, r.a.ru.length); assert.equal(new Set(r.a[l]).size, r.a[l].length); } } });
test('у каждого спрайта есть имя и кадр, у коллекции — картинка', () => {
    const fr = { ...JSON.parse(fs.readFileSync(new URL('../../assets/sprites/props.json', import.meta.url))).frames }; for (const s of Object.values(CATS).flat()) { assert.ok(fr[s], s); for (const l in DICT) assert.ok(DICT[l].names[s], s); } for (const i of ITEMS) { assert.ok(fr[i.sprite], i.sprite); assert.ok(DICT.ru.items_[i.id]); }
});
test('тексты есть для всех уровней, достижений и заданий', () => { for (const p of PLANETS) { assert.equal(DICT.ru.planet[p].levels.length, 5); assert.equal(Object.keys(LEVELS[p]).length, 6); assert.equal(bookExcerpts[p].vocab.length, 8); } for (const [id] of ACHIEVEMENTS) assert.ok(DICT.ru.ach[id], id); for (const [id] of QUESTS) assert.ok(DICT.ru.q[id], id); });
test('книга: страницы и абзацы трёх языков совпадают, все слова планеты есть в тексте', () => {
    const stem = { ru: w => w.toLowerCase().replace(/(ость|ать|[аеоияьй])$/, '').replace(/ер$/, '').slice(0, 5), en: w => w.toLowerCase(), he: w => w.replace(/^ל(?=ספור)/, '').slice(0, -1) };
    for (const [p, b] of Object.entries(bookExcerpts)) for (const l of ['ru', 'he', 'en']) {
        assert.deepEqual(b[l].pages.map(x => x.length), [3, 3, 3], `${p} ${l}`); const text = b[l].pages.flat().join(' ').toLowerCase(); assert.ok(!RX[l].test(text.replace(/b-612/g, l === 'he' ? '' : 'b-612')), `${p} ${l}: чужие буквы`);
        for (const w of b.vocab) assert.ok(text.includes(stem[l](w[l])), `${p} ${l}: нет слова ${w[l]}`);
    }
});
test('формы числа', () => { assert.equal(plural('ru', 21, ['a', 'b', 'c']), 'a'); assert.equal(plural('ru', 12, ['a', 'b', 'c']), 'c'); assert.equal(plural('ru', 3, ['a', 'b', 'c']), 'b'); assert.equal(format('{n} {n|x|y}', { n: 1 }, 'en'), '1 x'); });

const mem = o => k => (k in o ? o[k] : null), K = 'lp_rahel_progress_v3';
test('сохранение: туда и обратно, порча, резервная копия', () => {
    const d = S.blank(); d.levels.b612[1] = 3; d.words['fox.2'] = 2; const p = S.pack(d); assert.deepEqual(S.unpack(p), d);
    assert.equal(S.loadFrom(mem({ [K]: p.replace('music', 'musik'), [K + '_bak']: p })).source, 'backup'); for (const junk of ['', '{', 'null', '[]', '42', '{"sum":"x","body":"{}"}']) assert.equal(S.loadFrom(mem({ [K]: junk })).source, 'new');
});
test('сохранение: мусор в полях приводится к норме', () => { const d = S.sanitize({ levels: { b612: { 1: 99, 9: 3, 2: 'x' }, evil: {} }, stats: { pulled: -5, freed: NaN }, sky: { pts: [[0.5, 0.5], [9, 'a'], null], links: [[0, 0], [0, 7]] }, settings: { music: 7, difficulty: 'z' }, dust: Infinity, words: { 'fox.2': 3, bad: 1 } }); assert.deepEqual(d.levels.b612, { 1: 3 }); assert.equal(d.stats.pulled, 0); assert.equal(d.settings.music, 1); assert.equal(d.sky.pts.length, 1); assert.equal(d.sky.links.length, 1); assert.deepEqual(d.words, { 'fox.2': 3 }); assert.equal(d.dust, 5); });
test('миграция сохранения прошлой версии игры', () => {
    const r = S.loadFrom(mem({ lp_rahel_progress_v2: JSON.stringify({ bestB612: 14, foxTamed: true, foxBestTime: 9.5, lampBest: 6, kingBest: 2, bizBest: 20 }), lp_lang: 'he', lp_book_pair: 'he-en' })); assert.equal(r.source, 'v2'); assert.equal(r.data.best.b612, 14); assert.equal(r.data.foxBestTime, 9.5); assert.equal(r.data.lang, 'he'); assert.equal(r.data.settings.pair, 'he-en'); assert.equal(r.data.levels.fox[1], 1); assert.equal(S.loadFrom(mem({ lp_rahel_progress_v2: '{bad' })).source, 'new');
});
test('прогресс: открытие планет, предметы, достижения, задания', () => {
    S.store.data = S.blank(); const ev = []; P.onReward((k, id) => ev.push(k + ':' + id)); assert.ok(P.planetOpen('b612') && !P.planetOpen('king')); const r = P.finishLevel('b612', 1, { stars: 2, score: 3 }); assert.equal(r.planet, 'king'); assert.equal(r.items[0].id, 'can'); assert.ok(P.levelOpen('b612', 2) && !P.levelOpen('b612', 3) && P.planetOpen('king') && !P.planetOpen('businessman')); P.finishLevel('b612', 1, { stars: 1 }); assert.equal(S.store.data.levels.b612[1], 2);
    P.count('pulled', 10); assert.ok(ev.includes('ach:weeder')); const q = P.ensureQuests('2026-01-01'); assert.equal(q.length, 3); assert.equal(new Set(q.map(x => x.id)).size, 3); assert.equal(P.ensureQuests('2026-01-01'), S.store.data.quests.list); const dust = S.store.data.dust; for (const [, st, g] of QUESTS) P.count(st, g); assert.ok(q.every(x => x.done)); assert.equal(S.store.data.dust, dust + 15); assert.ok(P.findSecret('fox')); assert.ok(!P.findSecret('fox'));
    P.meetWord('fox.1'); assert.ok(!P.wordKnown('fox.1')); P.meetWord('fox.1'); assert.ok(P.wordKnown('fox.1')); clearTimeout();
});
