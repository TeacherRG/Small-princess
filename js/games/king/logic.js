// Король: загадки с объяснениями, правом на вторую попытку и подстройкой сложности
import { GameLogic } from '../base.js';
import { RIDDLES, CATS, PATTERNS } from '../../data/riddles.js';

export class KingLogic extends GameLogic {
    constructor(cfg, o) { super(cfg, o); this.skill = Math.min(3, cfg.skill + this.hard); this.solved = 0; this.firstTry = 0; this.asked = 0; this.streak = 0; this.best = 0; this.lives = cfg.lives || Infinity; this.used = new Set(); this.hints = 0; this.lastType = null; this.state = 'idle'; }
    start() { this.next(); }
    get total() { return this.cfg.n; }
    next() {
        if (this.over) return;
        if (this.solved >= this.cfg.n) return this.finish(this.firstTry >= this.cfg.n - 1 && this.hints <= 1 ? 3 : this.firstTry >= this.cfg.n * 0.5 ? 2 : 1, this.solved);
        this.q = this.make(); this.asked++; this.state = 'ask'; this.tries = 0; this.out = new Set(); this.done = []; this.emit('question', { q: this.q });
    }
    make() {
        let types = this.cfg.types; if (types.length > 1) types = types.filter(x => x !== this.lastType);
        const type = this.pick(types), d = Math.max(1, Math.min(3, Math.round(this.skill))); this.lastType = type;
        if (type === 'pattern') return this.pattern(d); if (type === 'odd') return this.odd(d);
        const all = RIDDLES.map((r, i) => ({ r, i })).filter(x => x.r.type === type); let pool = all.filter(x => !this.used.has(x.i));
        if (!pool.length) { all.forEach(x => this.used.delete(x.i)); pool = all; }
        const best = Math.min(...pool.map(x => Math.abs(x.r.d - d))), { r, i } = this.pick(pool.filter(x => Math.abs(x.r.d - d) === best)); this.used.add(i);
        if (type === 'decree') return { type, text: r.q, why: r.why, options: ['reasonable', 'impossible'].map(k => ({ key: k })), answer: r.ok ? 0 : 1 };
        const n = r.a.ru.length, order = this.shuffle(Array.from({ length: n }, (_, k) => k)); if (type === 'order' && order.every((v, k) => v === k)) order.reverse();
        const options = order.map(k => ({ text: { ru: r.a.ru[k], he: r.a.he[k], en: r.a.en[k] }, k }));
        return { type, text: r.q, why: r.why, options, answer: order.indexOf(0), n };
    }
    pattern(d) {
        const p = this.pick(PATTERNS[d]), letters = [...new Set(p)], pool = this.shuffle(Object.values(CATS).flat().filter(x => x !== 'scroll')), map = Object.fromEntries(letters.map((l, i) => [l, pool[i]]));
        const len = p.length < 3 ? 5 : p.length * 2 - (p.length > 3 ? 1 : 0) + (p.length === 3 ? 1 : 0), row = Array.from({ length: len }, (_, i) => map[p[i % p.length]]), hole = len - 1, right = row[hole];
        const wrong = this.shuffle([...new Set([...letters.map(l => map[l]), ...pool.slice(letters.length, letters.length + 2)])].filter(x => x !== right)).slice(0, 2), options = this.shuffle([right, ...wrong]).map(s => ({ sprite: s }));
        return { type: 'pattern', row, hole, options, answer: options.findIndex(o => o.sprite === right), group: p.length };
    }
    odd() {
        const [cat, other] = this.shuffle(Object.keys(CATS)), same = this.shuffle(CATS[cat]).slice(0, 3), bad = this.pick(CATS[other]), options = this.shuffle([...same, bad]).map(s => ({ sprite: s }));
        return { type: 'odd', options, answer: options.findIndex(o => o.sprite === bad), cat, bad };
    }
    answer(i) {
        if (this.state !== 'ask' || this.out.has(i) || !this.q.options[i]) return null;
        if (this.q.type === 'order') {
            if (this.done.includes(i)) return null;
            if (this.q.options[i].k === this.done.length) { this.done.push(i); this.emit('part', { i, n: this.done.length }); if (this.done.length === this.q.n) this.right(i); return true; }
            return this.wrong(i, false);
        }
        return i === this.q.answer ? this.right(i) : this.wrong(i, true);
    }
    right(i) {
        const first = this.tries === 0; this.solved++; if (first) { this.firstTry++; this.streak++; this.best = Math.max(this.best, this.streak); this.skill = Math.min(3, this.skill + 0.34); }
        this.state = 'explain'; this.emit('right', { i, first, streak: this.streak }); return true;
    }
    wrong(i, remove) {
        this.tries++; this.mistakes++; this.streak = 0; if (this.tries === 1) this.skill = Math.max(1, this.skill - 0.4); if (remove) this.out.add(i); this.lives--; this.emit('wrong', { i });
        if (this.lives <= 0) { this.state = 'over'; this.finish(1, this.solved); } return false;
    }
    hint() {
        if (this.state !== 'ask') return false; const o = this.q.options.map((_, i) => i);
        if (this.q.type === 'order') { this.hints++; this.tries++; this.emit('hint', { show: o.find(i => this.q.options[i].k === this.done.length) }); return true; }
        const w = o.filter(i => i !== this.q.answer && !this.out.has(i)); if (w.length < 2) return false; const i = this.pick(w); this.out.add(i); this.hints++; this.emit('hint', { hide: i }); return true;
    }
    get canHint() { return this.state === 'ask' && (this.q.type === 'order' || this.q.options.length - this.out.size > 2); }
}
