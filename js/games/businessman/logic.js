// Деловой человек: счёт, сортировка, суммы и освобождение звёзд. Координаты поля 0..1.
import { GameLogic } from '../base.js';
export const JUNK = ['coin', 'bill', 'button'], COLORS = ['gold', 'blue', 'pink'];

export class BizLogic extends GameLogic {
    constructor(cfg, o) { super(cfg, o); this.idx = -1; this.items = []; this.nid = 1; this.combo = 0; this.bestCombo = 0; this.freed = 0; this.caught = []; this.sum = 0; this.doneN = 0; this.lock = 0; this.sel = null;
        // Быстрый темп — ещё и числа побольше
        const up = { count: 2, sort: 3, useful: 3, sum: 3 }; this.missions = cfg.missions.map(m => { const k = (up[m.type] || 0) * this.hard; return m.type === 'sum' ? { ...m, target: m.target + k } : m.n ? { ...m, n: m.n + k } : m; });
    }
    start() { this.nextMission(); }
    get m() { return this.missions[this.idx]; }
    after(sec, fn) { this.lock = sec / this.brisk; this.then = fn; }
    nextMission() {
        this.idx++; this.items = []; this.caught = []; this.sum = 0; this.doneN = 0; this.sel = null; this.spawnT = 0; if (!this.m) return this.finish(this.mistakes <= 1 ? 3 : this.mistakes <= 4 ? 2 : 1, this.freed);
        if (this.m.type === 'rush') this.left = this.m.time;
        if (this.m.type === 'free') this.drawers = Array.from({ length: this.m.n }, (_, i) => ({ i, open: false }));
        this.fill(true); this.emit('mission', { m: this.m });
    }
    want() { return { count: 9, sort: 5, useful: 6, sum: 7, rush: 8, free: 0 }[this.m.type]; }
    fill(first) { if (first) for (let k = 0; k < this.want(); k++) this.spawn(0.08 + 0.72 * ((k + 0.5) / this.want())); }
    spawn(y = -0.06) {
        const m = this.m, junk = (m.type === 'count' || m.type === 'useful' || m.type === 'rush') && this.rnd() < (this.cfg.junk || 0);
        const it = { id: this.nid++, x: this.freeX(y), y, kind: junk ? this.pick(JUNK) : 'star', color: 'gold', v: (m.type === 'rush' ? 0.13 + (m.time - this.left) * 0.0022 : 0.026) * (0.8 + this.rnd() * 0.5), ph: this.rnd() * 6 };
        if (m.type === 'sort' && it.kind === 'star') it.color = this.pick(m.colors); else if (m.type === 'useful') it.color = this.pick(COLORS);
        if (m.type === 'sum') it.value = this.sumValue();
        this.items.push(it); return it;
    }
    // Среди чисел всегда есть такое, что завершает сумму
    sumValue() { const left = this.m.target - this.sum, vals = this.items.map(i => i.value); if (left > 0 && left <= 9 && !vals.includes(left)) return left; const small = [1, 2, 3].find(v => !vals.includes(v)); return small && this.rnd() < 0.6 ? small : 1 + Math.floor(this.rnd() * Math.min(7, this.m.target - 1)); }
    freeX(y) { let best = 0.5, bd = -1; for (let k = 0; k < 9; k++) { const x = 0.08 + this.rnd() * 0.84, d = Math.min(1, ...this.items.map(i => Math.hypot(i.x - x, (i.y - y) * 1.3))); if (d > bd) { bd = d; best = x; } } return best; }
    get(id) { return this.items.find(i => i.id === id); }
    good(it) { this.combo++; this.bestCombo = Math.max(this.bestCombo, this.combo); if (this.combo % 5 === 0) this.emit('combo', { n: this.combo }); void it; }
    bad() { this.combo = 0; this.mistakes++; }
    remove(it) { this.items.splice(this.items.indexOf(it), 1); if (this.sel === it.id) this.sel = null; }
    get sorting() { return this.m && (this.m.type === 'sort' || this.m.type === 'useful'); }
    get baskets() { if (!this.m) return []; return this.m.type === 'sort' ? this.m.colors : this.m.type === 'useful' ? ['sky', 'bin'] : []; }

    tap(id) {
        const it = this.get(id); if (!it || this.over || this.lock > 0) return;
        const t = this.m.type;
        if (this.sorting) { this.sel = this.sel === id ? null : id; this.emit('select', { it, on: this.sel === id }); return; }
        if (it.kind !== 'star') { this.bad(); this.remove(it); this.emit('junk', { it }); return; }
        this.remove(it); this.good(it);
        if (t === 'count') { this.caught.push(it); this.freed++; this.emit('catch', { it, n: this.caught.length }); }
        else if (t === 'rush') { this.freed++; this.emit('catch', { it, n: this.freed }); }
        else if (t === 'sum') {
            this.caught.push(it); this.sum += it.value; this.emit('add', { it, sum: this.sum, values: this.caught.map(c => c.value) });
            if (this.sum === this.m.target) { this.freed += this.caught.length; this.emit('sumOk', { values: this.caught.map(c => c.value), target: this.m.target, n: this.caught.length }); this.after(2.6, () => this.nextMission()); }
            else if (this.sum > this.m.target) { this.bad(); this.emit('over_', { sum: this.sum }); this.after(1.8, () => { this.sum = 0; this.caught = []; this.emit('sumReset'); }); }
        }
    }
    // «Готово» в задании на счёт
    confirm() {
        if (this.over || this.lock > 0 || this.m.type !== 'count') return; const n = this.caught.length, need = this.m.n;
        if (n === need) { this.emit('exact', { n }); this.after(1.9, () => this.nextMission()); }
        else if (n < need) { this.bad(); this.emit('tooFew', { n }); } else { this.bad(); this.caught.pop(); this.freed--; const it = this.spawn(0.2); this.emit('tooMany', { n, it }); }
    }
    drop(id, basket) {
        const it = this.get(id); if (!it || !this.sorting || this.over || this.lock > 0) return null;
        const right = this.m.type === 'sort' ? it.color : it.kind === 'star' ? 'sky' : 'bin';
        if (basket !== right) { this.bad(); this.sel = null; this.emit('wrongBasket', { it, basket, right }); return false; }
        this.remove(it); this.good(it); this.doneN++; if (it.kind === 'star') this.freed++; this.emit('sorted', { it, basket, n: this.doneN });
        if (this.doneN >= this.m.n) this.after(1.4, () => this.nextMission()); return true;
    }
    open(i) {
        if (this.over || this.lock > 0 || this.m.type !== 'free') return; const d = this.drawers[i]; if (!d || d.open) return; d.open = true; this.doneN++; this.freed++; this.emit('opened', { i, n: this.doneN }); if (this.doneN >= this.m.n) this.after(2.6, () => this.nextMission());
    }
    update(dt) {
        if (this.over || !this.m) return; this.time += dt;
        if (this.lock > 0) { this.lock -= dt; if (this.lock <= 0 && this.then) { const f = this.then; this.then = null; f(); } if (!this.m || this.over) return; }
        const d = dt * this.pace;
        for (let i = this.items.length - 1; i >= 0; i--) { const it = this.items[i]; if (it.id === this.sel || it.held) continue; it.y += it.v * d; if (it.y > 1.02) { if (this.m.type === 'rush') this.items.splice(i, 1); else { it.y = -0.06; it.x = this.freeX(-0.06); if (this.m.type === 'sum') it.value = this.sumValue(); } } }
        if (this.m.type === 'rush') { this.left -= dt; if (this.left <= 0) { this.left = 0; return this.finish(1, this.freed); } }
        this.spawnT -= d; if (this.items.length < this.want() && this.spawnT <= 0 && this.lock <= 0) { this.spawn(); this.spawnT = this.m.type === 'rush' ? 0.32 : 0.7; }
        // Нужные вещи не должны закончиться
        if (this.m.type === 'count' && this.items.filter(i => i.kind === 'star').length < 3) this.spawn();
    }
}
