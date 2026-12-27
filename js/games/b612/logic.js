// Б-612: экосистема планеты. Единое правило: всё происходит только по решению игрока —
// коснулся ростка или вулкана → Рахель подошла → сделала дело.
import { GameLogic } from '../base.js';
export const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const WALK = 1.7, REACH = 0.09, TUG = 0.42, VOLCANOES = [1.75, 3.05, -1.95];

export class B612Logic extends GameLogic {
    constructor(cfg, o) {
        super(cfg, o);
        this.goals = Object.fromEntries(Object.entries(cfg.goals).map(([k, n]) => [k, { have: 0, need: n + (k === 'pull' ? this.hard * 2 : 0) }]));
        this.hearts = this.maxHearts = 5; this.lost = 0; this.pulled = 0;
        this.pos = 0.55; this.dir = 1; this.walk = 0; this.moving = false; this.task = null; this.act = null;
        this.water = 0.42; this.thirstTold = false; this.dry = 0; this.dome = false; this.talkT = 9; this.lonely = false;
        this.plants = []; this.nextId = 1; this.spawnT = 1.6;
        this.wind = cfg.wind ? { t: cfg.wind * 0.6, phase: 'calm' } : null;
        this.volcanoes = cfg.volcano ? VOLCANOES.map((a, i) => ({ a, soot: i === 0 ? 1 : 0.35 - i * 0.1, i })) : [];
    }
    count(k) { const g = this.goals[k]; if (g && g.have < g.need) { g.have++; this.emit('goal', { k }); } this.check(); }
    check() {
        if (this.cfg.endless || this.over) return;
        if (Object.values(this.goals).every(g => g.have >= g.need)) this.finish(this.lost === 0 && this.mistakes <= 1 ? 3 : this.lost <= 2 && this.mistakes <= 4 ? 2 : 1, this.pulled);
    }
    get care() { const g = Object.values(this.goals); return g.length ? g.reduce((a, x) => a + x.have / x.need, 0) / g.length : Math.min(1, this.pulled / 20); }
    get thirsty() { return this.water < 0.4; }
    near(a) { return Math.abs(wrap(a - this.pos)) < REACH; }

    // --- Действия игрока ---
    setWalk(d) { this.walk = d; if (d) { this.task = null; this.act = null; } }
    goTo(kind, id) { if (this.over) return; this.walk = 0; this.act = null; this.task = { kind, id }; }
    tool(kind) { this.goTo(kind); }
    interact() { // пробел: ближайшее дело рядом
        const c = [...this.plants.filter(p => p.kind === 'bao').map(p => ({ k: 'plant', id: p.id, a: p.a })), ...this.volcanoes.filter(v => v.soot >= 1).map(v => ({ k: 'volcano', id: v.i, a: v.a })), { k: 'water', a: 0 }].sort((x, y) => Math.abs(wrap(x.a - this.pos)) - Math.abs(wrap(y.a - this.pos)))[0];
        this.goTo(c.k, c.id);
    }
    target(t) { return t.kind === 'plant' ? this.plants.find(p => p.id === t.id)?.a : t.kind === 'volcano' ? this.volcanoes[t.id]?.a : t.kind === 'spot' ? t.id : 0.2; }

    update(dt) {
        if (this.over) return;
        this.time += dt; const d = dt * this.pace, go = dt * this.brisk; this.moving = false;
        // Движение
        if (this.walk) { this.pos = wrap(this.pos + this.walk * WALK * go); this.dir = this.walk; this.moving = true; }
        else if (this.task) {
            const a = this.target(this.task);
            if (a === undefined) this.task = null;
            else { const q = wrap(a - this.pos), st = WALK * go; if (Math.abs(q) > 0.02) this.dir = Math.sign(q); if (Math.abs(q) <= Math.max(st, REACH * 0.8)) this.arrive(); else { this.pos = wrap(this.pos + Math.sign(q) * st); this.moving = true; } }
        } else if (this.act) { this.act.t -= go; if (this.act.t <= 0) this.act.fn(); }
        // Роза
        if (!this.dome) this.water = Math.max(0, this.water - d / 30);
        if (this.thirsty && !this.thirstTold) { this.thirstTold = true; this.emit('thirsty'); }
        if (this.water <= 0) { this.dry += d; if (this.dry > 9) { this.dry = 0; this.water = 0.35; this.hurt('wilt'); } } else this.dry = 0;
        if (this.cfg.talk && !this.lonely) { this.talkT -= d; if (this.talkT <= 0) { this.lonely = true; this.emit('lonely'); } }
        this.updateWind(d); this.updatePlants(d);
        for (const v of this.volcanoes) { const b = v.soot; v.soot = Math.min(1, v.soot + d / 24); if (b < 1 && v.soot >= 1) this.emit('sooty', { i: v.i }); }
    }
    arrive() {
        const { kind, id } = this.task; this.task = null;
        if (kind === 'plant') this.tug(id);
        else if (kind === 'volcano') { const v = this.volcanoes[id]; if (v.soot < 0.5) return; this.act = { kind: 'sweep', id, t: 1.1, fn: () => { v.soot = 0; this.act = null; this.emit('cleaned', { i: id }); this.count('clean'); } }; this.emit('sweep', { i: id }); }
        else if (kind === 'water') {
            if (this.dome) return this.emit('domeFirst');
            if (this.water > 0.72) return this.emit('notThirsty');
            this.act = { kind: 'water', t: 0.9, fn: () => { this.act = null; } }; this.water = 1; this.thirstTold = false; this.emit('watered'); this.count('water');
        } else if (kind === 'dome') { this.dome = !this.dome; this.emit('dome', { on: this.dome }); }
        else if (kind === 'talk') { if (this.lonely) { this.lonely = false; this.talkT = 14; this.emit('talked'); this.count('talk'); } else this.emit('notLonely'); }
    }
    // Чем больше баобаб, тем больше рывков: полоть лучше вовремя
    tug(id) {
        const p = this.plants.find(x => x.id === id); if (!p) return;
        if (p.kind === 'flower') { if (p.grow >= 1) return this.emit('smell', { a: p.a }); this.plants.splice(this.plants.indexOf(p), 1); this.mistakes++; return this.emit('flowerLost', { a: p.a }); }
        const need = p.grow < 0.4 ? 1 : p.grow < 0.75 ? 2 : 3; p.tugs = (p.tugs || 0) + 1; p.shake = 1; this.emit('tug', { a: p.a });
        if (p.tugs >= need) { this.act = { kind: 'pull', id, t: 0.25, fn: () => { this.act = null; } }; this.plants.splice(this.plants.indexOf(p), 1); this.pulled++; this.emit('pulled', { a: p.a, size: need }); this.count('pull'); } else this.act = { kind: 'pull', id, t: TUG, fn: () => { this.act = null; this.tug(id); } };
    }
    updateWind(d) {
        const w = this.wind; if (!w) return; w.t -= d; if (w.t > 0) return;
        if (w.phase === 'calm') { w.phase = 'warn'; w.t = 5; this.emit('windSoon'); }
        else if (w.phase === 'warn') { w.phase = 'gust'; w.t = 4; w.safe = this.dome; this.emit('gust'); }
        else { w.phase = 'calm'; w.t = this.cfg.wind; if (w.safe && this.dome) { this.emit('sheltered'); this.count('shelter'); } else { this.mistakes++; this.water = Math.min(this.water, 0.35); this.emit('windHit'); } }
    }
    updatePlants(d) {
        this.spawnT -= d;
        const bao = this.plants.filter(p => p.kind === 'bao').length, growing = this.plants.filter(p => p.kind === 'flower' && p.grow < 1).length;
        if (this.spawnT <= 0) {
            // На уровнях ростки не чаще, чем раз в 2,8 с: иначе на быстром темпе за ними не успеть
            this.spawnT = (this.cfg.endless ? this.cfg.spawn * Math.max(0.42, 1 - this.pulled * 0.016) : Math.max(this.cfg.spawn, 2.8 * this.pace)) * (0.8 + this.rnd() * 0.4);
            const fl = this.cfg.flowers && growing < 2 && (this.rnd() < this.cfg.flowers || (bao >= 2 && !growing)); const a = this.freeSpot();
            if (a !== null && (fl || bao < 4 + (this.hard > 1 ? 1 : 0) + (this.cfg.endless ? Math.floor(this.pulled / 12) : 0))) { this.plants.push({ id: this.nextId++, kind: fl ? 'flower' : 'bao', a, grow: 0, look: Math.floor(this.rnd() * 3) + 1, born: this.time }); this.emit('sprout', { a }); }
        }
        for (let i = this.plants.length - 1; i >= 0; i--) {
            const p = this.plants[i], b = p.grow; if (p.shake) p.shake = Math.max(0, p.shake - d * 3);
            if (p.kind === 'flower') { p.grow = Math.min(1, p.grow + d / 11); if (b < 1 && p.grow >= 1) { this.emit('bloom', { a: p.a }); this.count('bloom'); } if (p.grow >= 1) { p.age = (p.age || 0) + d; if (p.age > 45) this.plants.splice(i, 1); } continue; }
            p.grow += d / this.cfg.grow;
            if (p.grow >= 1) { this.plants.splice(i, 1); this.emit('grown', { a: p.a }); this.hurt('grown'); }
        }
    }
    hurt(why) { this.lost++; this.hearts--; this.emit('hurt', { why }); if (this.hearts <= 0) this.finish(this.cfg.endless ? 1 : 0, this.pulled); }
    freeSpot() {
        for (let k = 0; k < 40; k++) { const a = wrap(0.5 + this.rnd() * (Math.PI * 2 - 1)); if (this.plants.every(p => Math.abs(wrap(p.a - a)) > 0.34) && this.volcanoes.every(v => Math.abs(wrap(v.a - a)) > 0.4) && Math.abs(wrap(a - this.pos)) > 0.22) return a; }
        return null;
    }
}
