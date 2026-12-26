// Сессия уровня: связывает логику, рендер и интерфейс. Одна и та же для всех планет.
import { LEVELS, PACE, ENDLESS, SECRET } from '../data/levels.js';
import { bookExcerpts } from '../data/books.js';
import { store } from '../core/store.js';
import { count, peak, meetWord, findSecret, secretFound } from '../core/progress.js';
import { t, getLang } from '../core/i18n.js';
import { sfx } from '../core/audio.js';
import { speak } from '../core/speech.js';
import { Particles } from '../render/particles.js';
import { spr, vignette } from '../render/backdrop.js';
import { B612Logic } from './b612/logic.js'; import { B612View } from './b612/view.js';
import { FoxLogic } from './fox/logic.js'; import { FoxView } from './fox/view.js';
import { LampLogic } from './lamplighter/logic.js'; import { LampView } from './lamplighter/view.js';
import { KingLogic } from './king/logic.js'; import { KingView } from './king/view.js';
import { BizLogic } from './businessman/logic.js'; import { BizView } from './businessman/view.js';

const GAMES = { b612: [B612Logic, B612View], fox: [FoxLogic, FoxView], lamplighter: [LampLogic, LampView], king: [KingLogic, KingView], businessman: [BizLogic, BizView] };
export const ASSETS = { b612: ['sky_b612', 'planet_b612', 'clouds'], fox: ['sky_fox', 'fox_hills', 'fox_ground', 'clouds'], lamplighter: ['sky_day', 'sky_night', 'planet_lamp', 'clouds'], king: ['sky_king', 'king_columns', 'planet_king', 'clouds'], businessman: ['sky_biz', 'biz_towers', 'planet_biz', 'clouds'] };
export const THEME = { b612: ['b612', 'space'], fox: ['fox', 'leaves'], lamplighter: ['lamplighter', 'wind'], king: ['king', 'hall'], businessman: ['businessman', 'space'] };
const STAT = { watered: 'watered', pulled: 'pulled', bloom: 'bloomed', cleaned: 'cleaned', sheltered: 'sheltered', talked: 'talked', closer: 'trust', opened: 'freed' };

// Второй язык для слов: из выбранной пары чтения
export function secondLang() { const l = getLang(), p = store.data.settings.pair.split('-'); return p.length === 2 && p.includes(l) ? p.find(x => x !== l) : l === 'he' ? 'ru' : 'he'; }

export class Session {
    constructor({ planet, level, hud, onOver, reduced }) {
        this.planet = planet; this.level = level; this.hud = hud; this.reduced = reduced; this.endless = level === ENDLESS; this.begun = false; this.closed = false; this.t = 0; this.met = new Set();
        const [Logic, View] = GAMES[planet];
        this.logic = new Logic(LEVELS[planet][level], { pace: PACE[store.data.settings.difficulty] });
        this.fx = new Particles(); this.fx.reduced = reduced; this.done = Object.keys(store.data.levels[planet]).length;
        this.view = new View(this.logic, this); this.secretT = 7 + Math.random() * 8; this.secretPop = 0;
        this.logic.on((type, d) => {
            if (this.closed) return; this.track(type, d); this.view.event?.(type, d);
            if (type === 'over') { this.view.stop?.(); setTimeout(() => { if (!this.closed) onOver(d); }, d.win ? 900 : 600); }
        });
    }
    track(type, d) {
        if (STAT[type]) count(STAT[type]);
        if (type === 'closer' && d.act === 'still') count('still');
        if (type === 'ritualOk') { count('trust'); peak('ritual', d.len); }
        if (type === 'tamed') count('tamed');
        if (type === 'hit' && (d.q === 'perfect' || d.q === 'good')) { count('lamps'); peak('lampStreak', this.logic.combo); }
        if (type === 'right') { count('riddles'); peak('kingStreak', d.streak); }
        if (type === 'catch' || (type === 'sorted' && d.it.kind === 'star')) count('freed');
        if (type === 'sumOk') count('freed', d.n);
    }
    begin() { if (this.begun) return; this.begun = true; this.logic.start?.(); this.view.begin?.(); }
    update(dt) { if (!this.begun || this.closed) return; this.logic.update(dt); this.view.update?.(dt); this.fx.update(dt); if (this.secretT > 0) this.secretT -= dt; }
    animate(dt) { this.t += dt; this.view.animate?.(dt, this.t); }
    layout(v) { this.v = v; this.view.layout(v); }
    render(g) {
        if (!this.v) return; this.view.render(g, this.v, this.t);
        const s = this.secret(); if (s) { const k = 1 + Math.sin(this.t * 3) * 0.05; spr(g, SECRET[this.planet], s.x, s.y, (s.rot || 0) + Math.sin(this.t * 2.2) * 0.07, s.s * k); if (Math.random() < 0.05) this.fx.burst('dust', s.x, s.y - 10, 1, '#fff0b0', { r: 18, v: 2, s: 1.2 }); }
        this.fx.render(g); this.view.overlay?.(g, this.v, this.t); vignette(g, this.v, 0.34);
    }
    secret() { return this.begun && this.level >= 2 && this.secretT <= 0 && !secretFound(this.planet) ? this.view.secretPos?.() : null; }
    pointer(type, x, y) {
        if (!this.begun || this.closed) return;
        if (type === 'down') { const s = this.secret(); if (s && Math.hypot(x - s.x, y - s.y) < 34) { if (findSecret(this.planet)) { sfx('secret'); this.fx.burst('star', s.x, s.y, 16); this.hud.reward('item', SECRET[this.planet], t('gotSecret')); } return; } }
        this.view.pointer?.(type, x, y);
    }
    key(code, down) { return this.begun && !this.closed ? this.view.key?.(code, down) : false; }
    destroy() { this.closed = true; this.view.stop?.(); this.view.destroy?.(); this.fx.clear(); }
    // Смена языка на ходу: подписи новые, состояние игры прежнее
    relang() { this.hud.clear(); this.view.ui(); }
    toast(text, tone) { this.hud.toast(text, tone); }
    say(text) { if (store.data.settings.prompts) speak(text, getLang(), { quiet: true }); }
    // Слово в контексте игры: появляется на двух языках, один раз за уровень
    word(i) {
        const key = `${this.planet}.${i}`; if (this.met.has(key)) return; this.met.add(key); const w = bookExcerpts[this.planet].vocab[i], a = getLang(), b = secondLang();
        meetWord(key); this.hud.word(w[a], a, w[b], b);
    }
}
