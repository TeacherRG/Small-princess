// Фонарщик: ноты дня и ночи летят к фонарю. Время ведёт сама логика, поэтому пауза ничего не ломает.
import { GameLogic } from '../base.js';
export const LEAD = 2.5;

export class LampLogic extends GameLogic {
    constructor(cfg, o) {
        super(cfg, o); this.notes = []; this.i = 0; this.lampOn = false; this.combo = 0; this.maxCombo = 0; this.score = 0; this.hits = 0; this.judged = 0; this.lives = cfg.lives || Infinity; this.beatN = -1; this.beats = [];
        this.easy = this.pace < 1 ? 1.35 : this.pace > 1 ? 0.85 : 1; this.win = { good: 0.3 * this.easy, perfect: 0.13 * this.easy }; this.build();
    }
    bpmAt(k) { const { bpm, bpmEnd } = this.cfg; return (bpmEnd ? bpm + (bpmEnd - bpm) * Math.min(1, k) : bpm) * (0.85 + this.pace * 0.15); }
    build() {
        const c = this.cfg; let t = LEAD + 0.8, night = false; const add = (kind, at, x = {}) => this.notes.push({ kind, t: at, id: this.notes.length, ...x });
        if (c.echo) {
            const q = 60 / this.bpmAt(0); let bt = 0.8; const mark = to => { while (bt < to) { this.beats.push(bt); bt += q; } };
            for (const n of c.echo) {
                const kinds = Array.from({ length: n }, () => (this.rnd() < 0.34 ? 'bell' : (night = !night, night ? 'moon' : 'sun'))), steps = Array.from({ length: n }, () => (this.rnd() < 0.3 ? 1 : 2));
                // После показа лампа возвращается в исходное состояние, поэтому рисунок повторим точно
                const before = kinds.filter(k => k !== 'bell').length % 2 === 1 ? !night : night;
                for (const demo of [true, false]) { let p = t; kinds.forEach((k, i) => { add(k, p, demo ? { demo } : { hidden: true, phrase: n }); p += steps[i] * q; }); if (demo) { t = p + q * 2; this.notes.at(-1).reset = before; } else t = p + q * 3; }
            }
            mark(t);
        } else {
            for (let i = 0; i < c.bars; i++) {
                const q = 60 / this.bpmAt(i / (c.endless ? 70 : c.bars)), gap = c.gap * q; this.beats.push(t, t + q);
                const bell = c.bells && i > 2 && this.rnd() < c.bells;
                if (bell) add('bell', t); else { night = !night; add(night ? 'moon' : 'sun', t); }
                if (c.doubles && i > 3 && this.rnd() < c.doubles) { if (this.rnd() < 0.5) add('bell', t + q); else { night = !night; add(night ? 'moon' : 'sun', t + q); } }
                t += gap;
            }
        }
        this.end = this.notes.at(-1).t + 1.4;
    }
    get playable() { return this.notes.filter(n => !n.demo).length; }
    get accuracy() { return this.judged ? this.score / this.judged : 0; }
    get listening() { const n = this.notes.find(x => !x.done); return !!(n && n.demo); }
    press(kind) {
        if (this.over) return null;
        if (kind === 'toggle') kind = this.lampOn ? 'sun' : 'moon';
        const n = this.notes.find(x => !x.done && !x.demo && Math.abs(x.t - this.time) <= this.win.good);
        if (!n) { this.emit('empty', { kind }); return null; }
        const off = Math.abs(n.t - this.time);
        if (n.kind !== kind) { n.done = 'bad'; this.judged++; this.emit('hit', { q: 'wrong', n, kind }); this.fail(); this.setLamp(n); return 'wrong'; }
        const q = off <= this.win.perfect ? 'perfect' : 'good'; n.done = q; this.judged++; this.hits++; this.score += q === 'perfect' ? 1 : 0.8; this.combo++; this.maxCombo = Math.max(this.maxCombo, this.combo); this.setLamp(n); this.emit('hit', { q, n, kind }); return q;
    }
    setLamp(n) { if (n.kind === 'moon') this.lampOn = true; if (n.kind === 'sun') this.lampOn = false; }
    fail() { this.combo = 0; this.mistakes++; this.lives--; if (this.lives <= 0) this.finish(1, this.maxCombo); }
    update(dt) {
        if (this.over) return; this.time += dt;
        while (this.beats.length && this.beats[0] <= this.time) { this.beats.shift(); this.beatN++; this.emit('beat', { i: this.beatN }); }
        for (const n of this.notes) {
            if (n.t - this.time > 1) break; if (n.done) continue;
            if (n.demo) { if (this.time >= n.t) { n.done = 'demo'; this.setLamp(n); this.emit('demo', { n }); if (n.reset !== undefined) { this.lampOn = n.reset; } } }
            else if (this.time - n.t > this.win.good) { n.done = 'miss'; this.judged++; this.setLamp(n); this.emit('hit', { q: 'miss', n }); this.fail(); }
        }
        if (!this.over && this.time >= this.end) { const a = this.accuracy; this.finish(a >= 0.88 ? 3 : a >= 0.68 ? 2 : a >= 0.4 ? 1 : 0, this.maxCombo); }
    }
    // Небо: 0 — день, 1 — ночь; плавно между луной и солнцем
    get night() { let a = null, b = null; for (const n of this.notes) { if (n.kind === 'bell') continue; if (n.t <= this.time) a = n; else { b = n; break; } } const k = a && a.kind === 'moon' ? 1 : 0; if (!b) return k; const q = Math.max(0, 1 - (b.t - this.time) / 0.9), to = b.kind === 'moon' ? 1 : 0; return k + (to - k) * q * q * 0.6; }
}
