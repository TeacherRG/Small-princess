// Экраны и окна. Каждый строится заново функцией make(), поэтому смена языка ничего не теряет.
import { el, icon, btn, stars, bar, sayBtn, txt } from './dom.js';
import { t, raw, getLang, LANGS, LANG_NAMES, dirOf } from '../core/i18n.js';
import { store, save, flush } from '../core/store.js';
import { PLANETS, LEVELS_PER_PLANET, ENDLESS, MAX_STARS, ITEMS, ACHIEVEMENTS, QUEST_DUST, AGES, paceForAge } from '../data/levels.js';
import { planetOpen, levelOpen, planetStars, nextLevel, summary, achProgress, ensureQuests, questProgress, count, meetWord, wordKnown, readPage } from '../core/progress.js';
import { bookExcerpts } from '../data/books.js';
import { spriteCanvas } from '../core/assets.js';
import { sfx } from '../core/audio.js';
import { stopSpeaking, speak } from '../core/speech.js';
import { drawPortrait } from '../render/characters.js';
import { secondLang } from '../games/session.js';

const FRIEND = { b612: 'rose', king: 'king', businessman: 'businessman', lamplighter: 'lamplighter', fox: 'fox' };
const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i]));
export const itemSprite = id => ITEM[id].sprite;

// Живой портрет: рисует общий цикл движка
export function portrait(app, who, size, mood = () => 'happy') {
    const c = el('canvas', { class: 'portrait', 'aria-hidden': true }); c.width = c.height = size * 2; c.style.setProperty('--s', size + 'px'); const g = c.getContext('2d');
    app.live.add({ c, draw(time) { g.setTransform(2, 0, 0, 2, 0, 0); g.clearRect(0, 0, size, size); drawPortrait(g, who, size, time, mood()); } }); return c;
}
export function langSwitch(app, cls = '') { return el('div', { class: 'seg langs ' + cls, role: 'group', 'aria-label': t('language') }, LANGS.map(l => btn(l === getLang() ? 'on' : '', LANG_NAMES[l], () => app.setLang(l), { lang: l, 'aria-pressed': String(l === getLang()) }))); }

// --- Заставка ---
export function titleScreen(app) {
    const seen = store.data.seen.start;
    return el('div', { class: 'title-screen' }, [
        el('div', { class: 'title-top' }, [langSwitch(app), btn('round sound', icon(store.data.settings.mute ? 'soundOff' : 'soundOn'), () => app.toggleSound(), { 'aria-label': t(store.data.settings.mute ? 'soundOn' : 'soundOff') })]),
        el('div', { class: 'title-text' }, [el('h1', {}, t('gameTitle')), el('p', { class: 'sub' }, t('subtitle'))]),
        el('div', { class: 'title-foot' }, [el('p', {}, t('startDesc')), btn('btn gold big', [icon('play'), t(seen ? 'continueBtn' : 'startBtn')], () => app.begin(), { id: 'start-btn' })])
    ]);
}

// --- Карта ---
export function mapScreen(app) {
    const s = summary(), nav = [['diary', 'diary'], ['items', 'items'], ['quests', 'quests'], ['words', 'words'], ['sky', 'sky'], ['settings', 'settings']], open = ensureQuests().filter(q => !q.done).length;
    return el('div', { class: 'map-screen' }, [
        el('div', { class: 'map-top' }, [el('div', { class: 'plate' }, [el('h1', {}, t('mapTitle')), el('p', {}, t('mapHint'))]), el('div', { class: 'purse' }, [el('div', { class: 'score', 'aria-label': `${t('starsTotal')}: ${s.stars}` }, [icon('star', 'on'), el('b', { dir: 'ltr' }, `${s.stars}/${MAX_STARS}`)]), el('div', { class: 'score', 'aria-label': `${t('dust')}: ${store.data.dust}` }, [icon('dust', 'dust'), el('b', {}, String(store.data.dust))])])]),
        PLANETS.map((id, i) => { const o = planetOpen(id), n = planetStars(id); return btn('planet-btn' + (o ? '' : ' locked'), [el('span', { class: 'orb' }, o ? null : icon('lock')), el('span', { class: 'plabel' }, [el('b', {}, t(`planet.${id}.name`)), el('small', {}, o ? [icon('star', 'on'), el('span', { dir: 'ltr' }, `${n}/15`)] : t('locked'))])], () => app.planet(id), { 'data-planet': id, 'data-i': i }); }),
        el('nav', { class: 'map-nav' }, nav.map(([id, ic]) => btn('nav-btn', [icon(ic), el('span', {}, t('nav.' + id)), id === 'quests' && open ? el('i', { class: 'badge' }, String(open)) : null], () => app.panel(id), { 'data-nav': id })))
    ]);
}

// --- Планета: выбор уровня ---
export function planetSheet(app, id) {
    let sel = nextLevel(id);
    app.ov.open({ id: 'planet', cls: 'sheet', title: () => t(`planet.${id}.name`), make(o) {
        const p = raw(`planet.${id}`), end = sel === ENDLESS, L = store.data.levels[id];
        return [
            el('div', { class: 'planet-head' }, [portrait(app, FRIEND[id], 96), el('div', {}, [el('p', { class: 'tag' }, p.tag), el('p', { class: 'muted' }, t('starRule'))])]),
            el('div', { class: 'levels' }, [...Array(LEVELS_PER_PLANET).keys()].map(i => { const n = i + 1, ok = levelOpen(id, n); return btn('lvl' + (sel === n ? ' sel' : ''), [el('b', {}, ok ? String(n) : icon('lock')), stars(L[n] || 0)], () => { sel = n; o.refresh(); }, { disabled: !ok, 'aria-label': t('level', { n }), 'aria-pressed': String(sel === n), 'data-level': n }); }).concat(btn('lvl free' + (end ? ' sel' : ''), [el('b', {}, icon(levelOpen(id, ENDLESS) ? 'infinity' : 'lock')), el('small', {}, t('endless'))], () => { sel = ENDLESS; o.refresh(); }, { disabled: !levelOpen(id, ENDLESS), 'aria-pressed': String(end), 'data-level': ENDLESS, title: t('endlessLock') }))),
            el('div', { class: 'lvl-info' }, end ? [el('h3', {}, t('endless')), el('p', {}, p.end), store.data.best[id] ? el('p', { class: 'muted' }, t('best', { n: store.data.best[id] })) : null] : [el('h3', {}, p.levels[sel - 1][0]), el('p', {}, p.levels[sel - 1][1])]),
            el('div', { class: 'row' }, [btn('btn', [icon('book'), t('book.title')], () => bookPanel(app, id)), btn('btn gold', [icon('play'), t('play')], () => { o.close(); app.play(id, sel); }, { 'data-play': true, autofocus: true })])
        ];
    } });
}

// --- Диалоги ---
export function story(app, key) {
    return new Promise(done => {
        const lines = () => raw(key); let i = 0;
        const o = app.ov.open({ id: 'story', cls: 'story', closable: false, label: () => t('who.' + lines()[i][0]), onClose: () => { stopSpeaking(); done(); }, make(o) {
            const [who, text] = lines()[i], last = i === lines().length - 1, go = () => { if (last) o.close(); else { i++; o.refresh(); o.node.querySelector('.gold')?.focus({ preventScroll: true }); read(); } };
            const text2 = el('p', { class: 'line', 'aria-live': 'polite' }, text);
            return el('div', { class: 'talk paper' + (who === 'rahel' ? ' me' : '') }, [portrait(app, who, 128, () => 'talk'), el('div', { class: 'talk-body' }, [el('b', { class: 'who' }, t('who.' + who)), text2, el('div', { class: 'row' }, [last ? null : btn('btn quiet', t('skip'), () => o.close(), { 'data-skip': true }), sayBtn(text, getLang(), 'story'), btn('btn gold', t(last ? 'ok' : 'next'), go, { 'data-next': true, autofocus: true })])])]);
        } });
        const read = () => { if (store.data.settings.prompts) speak(lines()[i][1], getLang(), { id: 'story', quiet: true }); }; read(); void o;
    });
}
// --- Возраст: от него зависит темп. Ответ остаётся в сохранении на устройстве ---
export function askAge(app, closable = false) {
    return new Promise(done => {
        const S = store.data.settings; let age = S.age;
        app.ov.open({ id: 'age', cls: 'center', closable, label: () => t('age.ask'), onClose: () => { stopSpeaking(); done(); }, make: o => el('section', { class: 'card paper' }, [
            portrait(app, 'prince', 104, () => (age ? 'joy' : 'happy')), el('h2', {}, t('age.ask')),
            el('div', { class: 'ages', role: 'group', 'aria-label': t('age.ask') }, AGES.map(a => btn('age' + (a === age ? ' on' : ''), el('span', { dir: 'ltr' }, a === AGES.at(-1) ? a + '+' : String(a)), () => { age = a; o.refresh(); }, { 'aria-pressed': String(a === age), 'data-age': a }))),
            el('p', { class: 'lead age-note', role: 'status' }, age ? t('age.pace', { p: t('settings.diff')[paceForAge(age)] }) : t('age.why')),
            el('div', { class: 'row' }, btn('btn gold big', t('next'), () => { S.age = age; S.difficulty = paceForAge(age); save(); app.setPace(); o.close(); }, { disabled: !age, 'data-ageok': true }))])
        });
        if (S.prompts && !closable) speak(t('age.ask'), getLang(), { id: 'age', quiet: true });
    });
}
export function levelCard(app, id, n, help = false) {
    return new Promise(done => {
        const first = !store.data.levels[id][1] || help, end = n === ENDLESS, info = () => { const p = raw(`planet.${id}`); return end ? [t('endless'), p.end, p.how] : [...p.levels[n - 1], p.how]; };
        app.ov.open({ id: 'card', cls: 'center', closable: help, label: () => info()[0], onClose: () => { stopSpeaking(); done(); }, make(o) {
            const [a, b, how] = info();
            return el('section', { class: 'card paper' }, [portrait(app, FRIEND[id], 104), el('small', { class: 'tag' }, end ? t(`planet.${id}.name`) : t('level', { n })), el('h2', {}, a), el('p', { class: 'lead' }, b), first || end ? el('p', { class: 'how' }, how) : null, el('div', { class: 'row' }, [sayBtn([b, first ? how : ''].join(' '), getLang(), 'card', { cls: 'say big' }), btn('btn gold big', t(help ? 'resume' : 'start'), () => o.close(), { 'data-start': true, autofocus: true })])]);
        } });
        if (store.data.settings.prompts && !help) speak(info()[1], getLang(), { id: 'card', quiet: true });
    });
}
export function pauseMenu(app, id, n) {
    app.ov.open({ id: 'pause', cls: 'center', label: () => t('pause'), onClose: () => app.resumed(), make: o => el('section', { class: 'card paper menu' }, [
        el('h2', {}, t('pause')), el('p', { class: 'muted' }, n === ENDLESS ? t('endless') : t('level', { n })), btn('btn gold big', [icon('play'), t('resume')], () => o.close(), { 'data-resume': true, autofocus: true }),
        btn('btn', [icon('restart'), t('restart')], () => { app.ov.closeAll(); app.play(id, n, { quick: true }); }, { 'data-restart': true }), btn('btn', [icon('help'), t('help')], () => levelCard(app, id, n, true)), btn('btn', [icon('settings'), t('nav.settings')], () => settingsPanel(app), { 'data-settings': true }), btn('btn', [icon('map'), t('exit')], () => { app.ov.closeAll(); app.toMap(); }, { 'data-exit': true })]) });
}

// --- Вопрос о слове: перевод среди трёх ---
function question(k, dir) {
    const [p, i] = k.split('.'), w = bookExcerpts[p].vocab[+i], a = getLang(), b = secondLang(), [from, to] = dir ? [a, b] : [b, a], pool = Object.values(bookExcerpts).flatMap(x => x.vocab).filter(x => x[to] !== w[to] && x[from] !== w[from]), opts = [w];
    while (opts.length < 3) { const x = pool[(Math.random() * pool.length) | 0]; if (!opts.some(o => o[to] === x[to])) opts.push(x); }
    return { k, w, from, to, opts: opts.sort(() => Math.random() - 0.5), pick: null };
}
function questionBox(q, ask, onAnswer) {
    return el('div', { class: 'quiz' }, [el('p', { class: 'q' }, [t(ask, { w: '\u2068' + q.w[q.from] + '\u2069' }), ' ', sayBtn(q.w[q.from], q.from, 'q' + q.k)]), el('div', { class: 'quiz-opts' }, q.opts.map(o => btn('opt' + (q.pick ? (o === q.w ? ' right' : o === q.pick ? ' gone' : '') : ''), txt('span', '', o[q.to], q.to), () => { q.pick = o; const ok = o === q.w; sfx(ok ? 'good' : 'soft'); speak(q.w[q.to], q.to, { quiet: true }); meetWord(q.k, ok ? 2 : 1); if (ok) count('quiz'); onAnswer(ok); }, { disabled: !!q.pick, 'data-right': o === q.w ? 1 : null }))), q.pick ? el('p', { class: 'verdict', role: 'status' }, q.pick === q.w ? t('wordRight') : t('wordWrong', { w: q.w[q.to] })) : null]);
}

// --- Итог уровня ---
export function resultScreen(app, id, n, over, r) {
    const end = n === ENDLESS, win = over.win, phrase = Math.floor(Math.random() * 3), seen = [...app.session.met]; let q = win && seen.length ? question(seen[(Math.random() * seen.length) | 0], true) : null, shown = false;
    app.ov.open({ id: 'result', cls: 'center result' + (win ? ' win' : ''), closable: false, label: () => t(win ? 'starsTotal' : 'tryAgain'), make(o) {
        if (q && ![q.from, q.to].includes(getLang())) q = question(q.k, true);
        const has = !end && win && n < LEVELS_PER_PLANET, go = (f) => { app.ov.closeAll(); f(); };
        const node = el('section', { class: 'card paper' }, [
            portrait(app, win ? FRIEND[id] : 'rahel', 116, () => (win ? 'joy' : 'happy')), end ? el('div', { class: 'big-score' }, [icon('star', 'on'), el('b', {}, String(over.score))]) : win ? stars(over.stars, 'big' + (shown ? ' still' : '')) : null,
            el('h2', {}, win ? t('win')[phrase] : t('tryAgain')), win ? (end ? el('p', { class: 'lead' }, r.record ? t('newBest') : t('best', { n: store.data.best[id] })) : over.stars < 3 ? el('p', { class: 'muted' }, t('starRule')) : null) : el('p', { class: 'lead' }, t('tryAgainDesc')),
            r.dust ? el('p', { class: 'gain' }, [icon('dust', 'dust'), ` ${t('dust')} +${r.dust}`]) : null,
            r.items.map(it => el('div', { class: 'gift-card' }, [spriteCanvas(it.sprite, 62), el('div', {}, [el('small', {}, t('gotItem')), el('b', {}, t('items_.' + it.id)[0]), el('span', {}, t('items_.' + it.id)[1])])])),
            r.planet ? el('p', { class: 'unlock' }, [icon('sky'), el('span', {}, [t('gotPlanet'), ': ', el('b', {}, t(`planet.${r.planet}.name`))])]) : null,
            q ? questionBox(q, 'wordOfLevel', () => o.refresh()) : null,
            el('div', { class: 'row wrap' }, [btn('btn', [icon('map'), t('toMap')], () => go(() => app.toMap()), { 'data-map': true }), btn('btn' + (has ? '' : ' gold'), [icon('restart'), t('again')], () => go(() => app.play(id, n, { quick: true })), { 'data-again': true }), has ? btn('btn gold', [t('nextLevel')], () => go(() => app.play(id, n + 1)), { 'data-nextlevel': true, autofocus: true }) : null])]);
        shown = true; return node;
    } });
}

// --- Книга и словарь ---
const PAIRS = ['single', 'ru-he', 'ru-en', 'he-en'];
export function bookPanel(app, planet = 'b612', words = false) {
    let id = planet, pg = 0, quiz = null, timer = null; const read = new Set();
    const arm = () => { clearTimeout(timer); if (!words && !read.has(id) && pg === last()) timer = setTimeout(mark, 7000); }, mark = () => { if (!read.has(id)) { read.add(id); readPage(id); } };
    // Отрывок прочитан, когда ребёнок дошёл до последней страницы
    const last = () => bookExcerpts[id].ru.pages.length - 1, heardPage = () => { if (pg === last()) mark(); };
    const heard = k => { meetWord(k); count('heard'); };
    app.ov.open({ id: 'book', cls: 'wide', title: () => t(words ? 'book.allWords' : 'book.title'), onClose: () => { clearTimeout(timer); stopSpeaking(); app.refreshMap(); }, make(o) {
        const cur = getLang(), P = store.data.settings, pair = P.pair, langs = pair === 'single' ? [cur] : pair.split('-').sort((a, b) => (b === cur) - (a === cur)), B = bookExcerpts[id], idea = raw('ideas.' + id);
        if (quiz) return quizView(o);
        const chip = (p, i) => { const w = bookExcerpts[p].vocab[i], k = `${p}.${i}`, ls = langs.length > 1 ? langs : [cur, cur === 'he' ? 'ru' : 'he']; return el('div', { class: 'vocab' + (wordKnown(k) ? ' known' : '') }, [ls.map(l => btn('w', txt('span', '', w[l], l), () => { if (speak(w[l], l, { id: 'w' + k + l }) !== false) heard(k); o.refresh(); }, { 'data-speak': 'w' + k + l, 'data-word': k })), wordKnown(k) ? icon('check', 'known-ico') : null]); };
        const list = p => el('div', { class: 'vocab-list' }, bookExcerpts[p].vocab.map((_, i) => chip(p, i))), quizBtn = pool => btn('btn gold', [icon('words'), t('book.quiz')], () => { quiz = { pool, n: 0, ok: 0, q: question(pool[0], true) }; o.refresh(); }, { 'data-quiz': true });
        const mix = a => [...a].sort(() => Math.random() - 0.5).slice(0, 6), keys = p => bookExcerpts[p].vocab.map((_, i) => `${p}.${i}`), seg = el('div', { class: 'seg pairs', role: 'group', 'aria-label': t('language') }, PAIRS.map(p => btn(p === pair ? 'on' : '', p === 'single' ? t('book.single') : p.split('-').map(l => t('short.' + l)).join(' + '), () => { P.pair = p; save(); stopSpeaking(); o.refresh(); }, { 'aria-pressed': String(p === pair), 'data-pair': p })));
        if (words) return [seg, el('p', { class: 'muted' }, t('book.tip')), PLANETS.map(p => [el('h3', { class: 'vh' }, [t(`planet.${p}.name`), el('small', { dir: 'ltr' }, ` ${keys(p).filter(wordKnown).length}/8`)]), list(p)]), el('div', { class: 'row' }, quizBtn(mix(PLANETS.flatMap(keys))))];
        const turn = (d, ic, name) => btn('round', icon(ic), () => { pg += d; sfx('page'); stopSpeaking(); o.refresh(); const s = o.node.querySelector('.scroll'); s.scrollTop = Math.min(s.scrollTop, o.node.querySelector('.pages').offsetTop - s.offsetTop - 8); }, { disabled: d < 0 ? pg === 0 : pg === last(), 'aria-label': t(name), 'data-turn': d });
        arm();
        return [
            el('div', { class: 'tabs', role: 'tablist' }, PLANETS.map(p => btn('tab' + (p === id ? ' on' : ''), [spriteCanvas({ b612: 'rose_bloom', king: 'crownitem', businessman: 'star_gold', lamplighter: 'lantern', fox: 'wheat' }[p], 34)], () => { id = p; pg = 0; stopSpeaking(); o.refresh(); }, { role: 'tab', 'aria-selected': String(p === id), 'aria-label': t(`planet.${p}.name`), 'data-tab': p }))), seg,
            el('div', { class: 'pages n' + langs.length }, langs.map(l => { const ps = B[l].pages[pg], pid = 'page' + id + l + pg; return el('article', { class: 'page', lang: l, dir: dirOf(l) }, [el('small', { class: 'chapter' }, B[l].chapter), el('h3', {}, B[l].title), sayBtn([pg ? '' : B[l].title + '.', ...ps].join(' '), l, pid, { cls: 'say big', onplay: heardPage, label: `${t('listen')} (${LANG_NAMES[l]})` }), ps.map((x, i) => btn('para', x, () => { speak(x, l, { id: 'para' + pid + i }); heardPage(); }, { 'data-speak': 'para' + pid + i }))]); })),
            el('nav', { class: 'pager', 'aria-label': t('book.title') }, [turn(-1, 'left', 'back'), el('span', { class: 'leafs', role: 'status', 'aria-label': `${pg + 1} / ${last() + 1}` }, B.ru.pages.map((_, i) => el('i', { class: i === pg ? 'on' : '' }))), turn(1, 'right', 'next')]),
            el('aside', { class: 'idea' }, [icon('bulb'), el('div', {}, [el('small', {}, t('ideaTitle')), el('h3', {}, idea[0]), el('p', {}, idea[1])]), sayBtn(idea.join(' '), cur, 'idea' + id)]),
            el('h3', { class: 'vh' }, t('book.vocab')), el('p', { class: 'muted' }, t('book.tip')), list(id), el('div', { class: 'row' }, quizBtn(mix(keys(id))))
        ];
    } });
    function quizView(o) {
        const z = quiz, done = z.n >= z.pool.length; if (!done && ![z.q.from, z.q.to].includes(getLang())) z.q = question(z.pool[z.n], z.n % 2 === 0);
        if (done) return el('div', { class: 'quiz done' }, [portrait(app, 'prince', 120, () => 'joy'), stars(Math.max(1, Math.round(z.ok / z.pool.length * 3)), 'big'), el('h3', {}, t('book.quizDone', { n: z.ok, m: z.pool.length })), btn('btn gold', t('ok'), () => { quiz = null; o.refresh(); }, { 'data-quizdone': true })]);
        return [el('p', { class: 'muted center-t', dir: 'ltr' }, `${z.n + 1} / ${z.pool.length}`), questionBox(z.q, 'book.quizAsk', ok => { if (ok) z.ok++; o.refresh(); }), el('div', { class: 'row' }, [btn('btn quiet', t('back'), () => { quiz = null; o.refresh(); }), z.q.pick ? btn('btn gold', t('next'), () => { z.n++; if (z.n < z.pool.length) z.q = question(z.pool[z.n], z.n % 2 === 0); o.refresh(); }, { 'data-quiznext': true }) : null])];
    }
}

// --- Дневник ---
export function diaryPanel(app) {
    app.ov.open({ id: 'diary', cls: 'wide', title: () => t('diary.title'), make() {
        const p = store.data, s = summary(), st = p.stats, row = (k, a, b) => el('div', { class: 'stat-bar' }, [el('span', {}, t('diary.stats.' + k)), el('b', { dir: 'ltr' }, `${a}/${b}`), bar(a, b)]), cell = (sp, k, v) => el('div', { class: 'cell' }, [spriteCanvas(sp, 34), el('b', {}, String(v)), el('span', {}, t('diary.stats.' + k))]);
        const best = PLANETS.filter(id => p.best[id]), quote = t('diary.quotes')[s.finished >= 5 ? 2 : s.stars > 20 ? 1 : 0];
        return [
            el('div', { class: 'planet-head' }, [portrait(app, 'rahel', 104, () => 'happy'), el('blockquote', {}, quote)]), el('h3', {}, t('diary.progress')), row('stars', s.stars, MAX_STARS), row('words', s.words, 40), row('items', s.items, ITEMS.length),
            el('div', { class: 'cells' }, [cell('bao_1', 'pulled', st.pulled), cell('can', 'watered', st.watered), cell('flower_2', 'bloomed', st.bloomed), cell('scroll', 'riddles', st.riddles), cell('star_gold', 'freed', st.freed), cell('lantern', 'lamps', st.lamps), cell('heart', 'trust', st.trust), cell('ledger', 'pages', st.pagesRead)]),
            el('p', { class: 'muted' }, `${t('diary.stats.time')}: ${t('diary.stats.minutes', { n: Math.round(p.playSec / 60) })}`),
            best.length || p.foxBestTime ? [el('h3', {}, t('diary.records')), el('ul', { class: 'recs' }, [best.map(id => el('li', {}, [el('span', {}, t(`planet.${id}.name`)), el('b', {}, String(p.best[id]))])), p.foxBestTime ? el('li', {}, t('diary.foxTime', { n: p.foxBestTime })) : null])] : null,
            el('h3', {}, [t('diary.ach'), el('small', { dir: 'ltr' }, ` ${Object.keys(p.ach).length}/${ACHIEVEMENTS.length}`)]),
            el('div', { class: 'ach-list' }, [...ACHIEVEMENTS].sort((a, b) => (p.ach[b[0]] || 0) - (p.ach[a[0]] || 0)).map(([id]) => { const [a, b] = achProgress(id), [n, d] = t('ach.' + id), ok = p.ach[id]; return el('div', { class: 'ach' + (ok ? ' ok' : '') }, [icon(ok ? 'star' : 'lock'), el('div', {}, [el('b', {}, n), el('span', {}, d), ok ? null : bar(a, b)])]); })),
            el('div', { class: 'row' }, btn('btn gold', [icon('share'), t('diary.share')], () => share(app), { 'data-share': true }))
        ];
    } });
}
async function share(app) {
    const s = summary(), text = t('diary.shareText', { s: s.stars, S: MAX_STARS, i: s.items, I: ITEMS.length, w: s.words }), url = location.href.split(/[?#]/)[0];
    if (navigator.share) { try { await navigator.share({ title: t('gameTitle'), text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); app.hud.toast(t('diary.copied'), 'good'); } catch { app.hud.toast(t('diary.shareFail'), 'bad'); }
}

// --- Коллекция, задания, настройки ---
export function itemsPanel(app) {
    let sel = null;
    app.ov.open({ id: 'items', cls: 'wide', title: () => t('items.title'), make: o => [el('p', { class: 'muted' }, t('items.hint')), PLANETS.map(p => el('div', { class: 'shelf' }, [el('h3', {}, t(`planet.${p}.name`)), el('div', { class: 'shelf-row' }, ITEMS.filter(i => i.planet === p).map(i => { const ok = store.data.items[i.id]; return btn('item' + (ok ? ' ok' : '') + (sel === i.id ? ' sel' : ''), [spriteCanvas(i.sprite, 60)], () => { sel = sel === i.id ? null : i.id; o.refresh(); }, { 'aria-label': ok ? t('items_.' + i.id)[0] : t('items.unknown'), 'aria-expanded': String(sel === i.id), 'data-item': i.id }); })), ITEMS.filter(i => i.planet === p && i.id === sel).map(i => { const ok = store.data.items[i.id]; return el('div', { class: 'item-info', role: 'status' }, [el('b', {}, ok ? t('items_.' + i.id)[0] : t('items.unknown')), el('span', {}, ok ? t('items_.' + i.id)[1] : i.how === 'secret' ? t('items.howSecret') : t('items.howLevel', { n: i.how }))]); })]))] });
}
export function questsPanel(app) {
    const S = { water: 'can', pull: 'bao_1', riddles: 'scroll', freed: 'star_blue', lamps: 'lantern', trust: 'heart', heard: 'note', pages: 'ledger', skystars: 'star_gold', quiz: 'owl' };
    app.ov.open({ id: 'quests', title: () => t('quests.title'), make: () => [el('p', { class: 'muted' }, t('quests.hint')), ensureQuests().map(q => { const [a, b] = questProgress(q); return el('div', { class: 'quest' + (q.done ? ' ok' : '') }, [spriteCanvas(S[q.id], 48), el('div', {}, [el('b', {}, t('q.' + q.id, { n: b })), bar(a, b), el('small', {}, [q.done ? t('quests.done') : el('span', { dir: 'ltr' }, `${a}/${b}`), ' · ', t('quests.reward', { n: QUEST_DUST })])]), q.done ? icon('check', 'known-ico') : null]); })] });
}
export function confirmBox(app, text, yes, onYes) {
    app.ov.open({ id: 'confirm', cls: 'center', label: () => text(), make: o => el('section', { class: 'card paper' }, [el('p', { class: 'lead' }, text()), el('div', { class: 'row' }, [btn('btn gold', t('no'), () => o.close(), { autofocus: true, 'data-no': true }), btn('btn danger', yes(), () => { o.close(); onYes(); }, { 'data-yes': true })])]) });
}
export function settingsPanel(app) {
    app.ov.open({ id: 'settings', title: () => t('settings.title'), make(o) {
        const S = store.data.settings, set = (k, v) => { S[k] = v; save(); app.applySettings(); };
        const slide = k => { const id = 'set-' + k; return el('div', { class: 'set' }, [el('label', { for: id }, t('settings.' + k)), el('input', { id, type: 'range', min: 0, max: 100, step: 5, value: Math.round(S[k] * 100), oninput: e => set(k, e.target.value / 100), onchange: () => { if (k === 'sfx') sfx('good'); if (k === 'voice') speak(t('win')[0], getLang(), { quiet: true }); } })]); };
        const toggle = (k, on, f) => el('div', { class: 'set' }, [el('span', { id: 'l-' + k }, t('settings.' + k)), btn('switch' + (on ? ' on' : ''), el('i'), () => { f(!on); o.refresh(); }, { role: 'switch', 'aria-checked': String(on), 'aria-labelledby': 'l-' + k, 'data-set': k })]);
        return [
            el('div', { class: 'set' }, [el('span', {}, t('language')), langSwitch(app)]), slide('music'), slide('sfx'), slide('voice'), toggle('prompts', S.prompts, v => { set('prompts', v); if (!v) stopSpeaking(); }), toggle('motion', app.reduced, v => set('motion', v)),
            el('div', { class: 'set' }, [el('span', {}, t('settings.difficulty')), el('div', { class: 'seg paces', role: 'group', 'aria-label': t('settings.difficulty') }, t('settings.diff').map((n, i) => btn(i === S.difficulty ? 'on' : '', n, () => { set('difficulty', i); app.setPace(); o.refresh(); }, { 'aria-pressed': String(i === S.difficulty), 'data-diff': i })))]),
            el('div', { class: 'set' }, [el('span', {}, t('age.mine')), btn('btn', el('span', { dir: 'ltr' }, S.age ? S.age + (S.age === AGES.at(-1) ? '+' : '') : '?'), () => askAge(app, true).then(() => o.refresh()), { 'data-setage': true })]),
            app.session ? null : toggle('openAll', S.openAll, v => { set('openAll', v); app.refreshMap(); }),
            app.session ? null : el('div', { class: 'row' }, btn('btn danger', [icon('trash'), t('settings.reset')], () => confirmBox(app, () => t('settings.resetAsk'), () => t('settings.resetYes'), () => app.reset()), { 'data-reset': true }))
        ];
    }, onClose: flush });
}
export function skyScreen(app, scene) {
    const n = store.data.dust; return el('div', { class: 'sky-screen' }, [el('div', { class: 'map-top' }, [btn('round', icon(document.documentElement.dir === 'rtl' ? 'right' : 'left'), () => app.toMap(), { 'aria-label': t('back'), 'data-back': true }), el('div', { class: 'plate' }, [el('h1', {}, t('sky.title')), el('p', {}, t(n ? 'sky.hint' : 'sky.empty'))])]),
        el('div', { class: 'sky-bar' }, [el('div', { class: 'score' }, [icon('dust', 'dust'), el('b', {}, String(n))]), btn('btn', [icon('undo'), t('sky.undo')], () => scene.undo(), { disabled: !store.data.sky.pts.length, 'data-undo': true }), btn('btn', [icon('trash'), t('sky.clear')], () => confirmBox(app, () => t('sky.clearAsk'), () => t('yes'), () => scene.clear()), { disabled: !store.data.sky.pts.length, 'data-clear': true })])]);
}
