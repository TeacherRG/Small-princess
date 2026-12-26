import { cover, strip, clouds, Twinkles, glow, planet, spr, damp, lerp, clamp, label } from '../../render/backdrop.js';
import { drawChild, drawBiz } from '../../render/characters.js';
import { sfx } from '../../core/audio.js';
import { t, getLang, raw, dirOf } from '../../core/i18n.js';
import { secondLang } from '../session.js';
const { sin, min, max, abs, hypot } = Math;
const B = { gold: 'basket_gold', blue: 'basket_blue', pink: 'basket_pink', sky: 'basket_gold', bin: 'basket_junk' };

export class BizView {
    constructor(logic, s) { this.L = logic; this.s = s; this.tw = new Twinkles(80, 0.7); this.fly = []; this.caughtK = 0; this.mood = 'calm'; this.moodT = 0; this.rm = 'happy'; this.rmT = 0; this.drag = null; this.shakeB = {}; this.risen = []; this.focus = null; this.ui(); }
    ui() {
        const L = this.L; this.bar = this.s.hud.controls('plain'); if (!L.m || L.over) return; this.mission(L.m, true);
        if (L.m.type === 'rush') this.s.hud.score(L.freed); else if (L.m.type === 'sum') this.s.hud.formula(L.caught.map(c => c.value), L.m.target); else this.s.hud.goal('n', L.doneN);
    }
    begin() { this.s.word(4); }
    layout(v) { this.v = v; this.k = clamp(min(v.w / 420, v.ph / 520), 0.52, 1.25); this.by = v.top + v.ph - 4; this.f0 = v.top + 14; this.f1 = this.by - 118 * this.k; this.fw = min(v.w - 40, 900); }
    X(x) { return this.v.cx + (x - 0.5) * this.fw; } Y(y) { return lerp(this.f0, this.f1, y); }
    P(it) { return it.held ? [it.hx, it.hy] : [this.X(it.x) + sin(this.time * 0.9 + it.ph) * 9, this.Y(it.y)]; }
    secretPos() { return { x: this.v.cx + min(this.v.w * 0.4, 230 * this.k), y: this.by - 20 * this.k, s: this.k * 0.8 }; }
    basketAt(i) { const n = this.L.baskets.length, w = min(this.v.w / n, 150 * this.k * 1.25); return [this.v.cx + (i - (n - 1) / 2) * w, this.by - 46 * this.k, w / 2]; }
    drawerAt(i) { const s = this.ds(); const c = i % 3, r = Math.floor(i / 3), x = this.v.cx + (c - 1) * 82 * s, y0 = this.dy(); return [x, y0 + (r < 2 ? 0 : 91 * s) + (r % 2 ? 62 : 32) * s, 36 * s]; }
    ds() { return min(this.v.w / 310, this.v.ph / 330, 1.5); } dy() { return this.by - 186 * this.ds(); }
    feel(m, sec = 1.5) { this.mood = m; this.moodT = sec; } rfeel(m, sec = 1.3) { this.rm = m; this.rmT = sec; }
    mission(m, silent) {
        const { s } = this, h = s.hud, text = t('biz.' + (m.type === 'rush' ? 'free' : m.type), { n: m.n ?? m.target }); this.bar.replaceChildren(); this.risen = [];
        if (m.type === 'count') { h.button(this.bar, { cls: 'btn gold wideb', text: t('biz.done'), on: () => this.L.confirm() }); h.banner(text, m.n); }
        else if (m.type === 'sum') { h.banner(text, m.target); h.formula([], m.target); }
        else if (m.type === 'rush') { h.score(0); h.timer(t('biz.time', { n: m.time })); }
        else { h.banner(text); h.goals([{ id: 'n', icon: m.type === 'useful' ? 'bill' : 'star_blue', name: t('planet.businessman.tag'), have: 0, need: m.n, quiet: true }]); }
        if (m.type === 'count') h.goals([]); if (m.type !== 'rush' && !silent) s.say(text); h.measure();
    }
    num(n) { const w = raw('numbers')[n]; if (w) this.s.say(w); }
    event(type, d) {
        const { s, L } = this, h = s.hud, fx = s.fx, T = (k, p) => t('biz.' + k, p), p = d.it ? (d.at || this.P(d.it)) : null;
        switch (type) {
            case 'mission': this.mission(d.m); this.feel('think', 1.5); break;
            case 'catch': sfx('star'); fx.burst('spark', ...p, 10, '#ffe08a'); this.fly.push({ x: p[0], y: p[1], k: 0, c: 'gold', slot: L.m.type === 'count' ? d.n - 1 : null }); if (L.m.type === 'count') this.num(d.n); else h.score(d.n); this.rfeel('joy', 0.8); s.word(1); break;
            case 'junk': sfx('drop'); fx.burst('soil', ...p, 8, '#b8b0c8'); s.toast(T('junk'), 'bad'); this.rfeel('think'); break;
            case 'tooFew': sfx('bad'); s.toast(T('tooFew', d), 'bad'); s.say(T('tooFew', d)); this.rfeel('think'); break;
            case 'tooMany': sfx('bad'); s.toast(T('tooMany', d), 'bad'); s.say(T('tooMany', d)); break;
            case 'exact': { sfx('good'); fx.burst('star', this.v.cx, this.f0 + 30, 18); s.toast(T('exact', d), 'good'); s.say(T('exact', d)); const a = getLang(), b = secondLang(); h.word(raw('numbers', a)[d.n], a, raw('numbers', b)[d.n], b); this.feel('joy'); this.rfeel('joy', 2); break; }
            case 'select': sfx('tap'); break;
            case 'sorted': { sfx('star'); const i = L.baskets.indexOf(d.basket), q = this.basketAt(i); fx.burst('spark', q[0], q[1] - 20 * this.k, 12, { gold: '#ffe08a', blue: '#a0dcff', pink: '#ffb0d8', sky: '#ffe08a', bin: '#c8c0d8' }[d.basket]); this.shakeB[d.basket] = 1; h.goal('n', d.n); this.rfeel('joy', 0.7); if (d.basket === 'sky') this.risen.push({ x: q[0], y: q[1], k: 0, c: d.it.color }); s.word(5); break; }
            case 'wrongBasket': sfx('bad'); s.toast(T('wrongBasket'), 'bad'); this.shakeB[d.right] = 1.6; this.rfeel('think'); break;
            case 'add': sfx('star'); fx.burst('spark', ...p, 8, '#ffe08a'); h.formula(d.values, L.m.target); this.num(d.sum); break;
            case 'sumOk': { sfx('good'); const f = d.values.join(' + ') + ' = ' + d.target; h.formula(d.values, d.target, 'ok'); fx.burst('star', this.v.cx, this.f0 + 40, 18); s.toast(f, 'good'); this.feel('joy'); this.rfeel('joy', 2); break; }
            case 'over_': sfx('bad'); s.toast(T('over', { n: d.sum }), 'bad'); s.say(T('over', { n: d.sum })); break;
            case 'sumReset': h.formula([], L.m.target); break;
            case 'opened': { sfx('star'); const q = this.drawerAt(d.i); fx.burst('star', q[0], q[1], 8); this.risen.push({ x: q[0], y: q[1], k: 0, c: ['gold', 'blue', 'pink'][d.i % 3] }); h.goal('n', d.n); s.word(6); s.word(2); if (d.n === L.m.n) { sfx('win'); this.feel('joy', 9); this.rfeel('joy', 9); } break; }
            case 'combo': sfx('combo'); s.toast(T('combo', d), 'good'); if (!this.v.reduced) for (let i = 0; i < 6; i++) this.fly.push({ meteor: true, x: this.v.w * (0.3 + Math.random()), y: this.v.top - 30 - i * 26, k: 0 }); break;
            case 'over': this.bar.replaceChildren(); h.banner(null); if (this.mood !== 'joy') sfx('win'); this.feel('joy', 9); this.rfeel('joy', 9); fx.burst('star', this.v.cx, this.v.cy, 24); h.measure(); break;
        }
    }
    update() { if (this.L.m?.type === 'rush') { const n = Math.ceil(this.L.left); if (n !== this.lastN) { this.lastN = n; this.s.hud.timer(t('biz.time', { n })); } } }
    animate(dt, time) {
        this.time = time; this.moodT -= dt; this.rmT -= dt; for (const k in this.shakeB) this.shakeB[k] = max(0, this.shakeB[k] - dt * 2.5); for (const l of [this.fly, this.risen]) for (let i = l.length - 1; i >= 0; i--) { l[i].k += dt * (l[i].meteor ? 0.9 : l === this.risen ? 0.55 : 2.2); if (l[i].k >= 1) l.splice(i, 1); }
    }
    near(x, y, r = 34) { let b = null, bd = r + 8 * this.k; for (const it of this.L.items) { const [px, py] = this.P(it), d = hypot(px - x, py - y); if (d < bd) { bd = d; b = it; } } return b; }
    hitBasket(x, y) { const i = this.L.baskets.findIndex((_, q) => { const [bx, by, w] = this.basketAt(q); return abs(x - bx) < w && y > by - 62 * this.k; }); return i < 0 ? null : this.L.baskets[i]; }
    pointer(type, x, y) {
        const L = this.L; if (!L.m || L.over) return;
        if (type === 'down') {
            if (L.m.type === 'free') { for (let i = 0; i < L.m.n; i++) { const [dx, dy, w] = this.drawerAt(i); if (abs(x - dx) < w + 4 && abs(y - dy) < w * 0.42) return L.open(i); } return; }
            if (L.sorting) { const bk = this.hitBasket(x, y); if (bk) { if (L.sel) L.drop(L.sel, bk); else { sfx('tick'); this.s.toast(t('biz.pick')); } return; } const it = this.near(x, y, 40); if (it) { this.drag = { it, x0: x, y0: y, moved: false }; } return; }
            const it = this.near(x, y, L.m.type === 'rush' ? 40 : 34); if (it) L.tap(it.id);
        } else if (this.drag) {
            const d = this.drag, it = d.it;
            if (type === 'move') { if (!d.moved && hypot(x - d.x0, y - d.y0) > 9) { d.moved = true; it.held = true; } if (d.moved) { it.hx = x; it.hy = y; } return; }
            this.drag = null; if (!d.moved) { if (type === 'up') L.tap(it.id); return; }
            const bk = type === 'up' && this.hitBasket(x, y); it.x = clamp((it.hx - this.v.cx) / this.fw + 0.5, 0.04, 0.96); it.y = clamp((it.hy - this.f0) / (this.f1 - this.f0), 0, 0.9); if (!bk || !L.drop(it.id, bk)) it.held = false;
        }
    }
    key(c, down) {
        if (!down) return false; const L = this.L, i = ['Digit1', 'Digit2', 'Digit3'].indexOf(c); if (!L.m) return false;
        if (L.m.type === 'free' && (c === 'Space' || c === 'Enter')) { L.open(L.drawers.findIndex(d => !d.open)); return true; }
        const list = [...L.items].sort((a, b) => a.x - b.x), f = list.findIndex(q => q.id === this.focus);
        if (c === 'ArrowRight' || c === 'ArrowLeft') { const n = list[(f + (c === 'ArrowRight' ? 1 : -1) + list.length) % list.length]; if (n) this.focus = n.id; return true; }
        if (c === 'Space') { if (f >= 0) L.tap(list[f].id); return true; } if (c === 'Enter' && L.m.type === 'count') { L.confirm(); return true; }
        if (i >= 0 && L.sorting && L.baskets[i]) { const id = L.sel || (f >= 0 ? list[f].id : [...L.items].sort((a, b) => b.y - a.y)[0]?.id); if (id) L.drop(id, L.baskets[i]); return true; } return false;
    }
    stop() { if (this.drag) { this.drag.it.held = false; this.drag = null; } }
    render(g, v, time) {
        const { L, k, by } = this, m = L.m; this.time = time;
        cover(g, 'sky_biz', v, { ay: 0.4, ox: sin(time * 0.05) * 16 }); this.tw.render(g, v, time, 0.9); clouds(g, v, time, [[2, 0.4, 0.3, 0.5, 5, 0.22]]); strip(g, 'biz_towers', v, v.h - v.bottom + 30, { h: min(v.ph * 0.78, 520), ox: sin(time * 0.05) * 26 });
        const R = max(v.w * 0.7, 420 * k); glow(g, v.cx, by, R * 0.9, '150,240,200', 0.22); planet(g, 'planet_biz', v.cx, by + R - 26 * k, R, 0);
        const free = m?.type === 'free', s = this.ds();
        if (!free) { const ds = k * 0.78, dy = by - 92 * k; drawBiz(g, v.cx, dy + (L.baskets?.length && m && L.sorting ? -30 * k : 0), ds, { t: time, mood: this.moodT > 0 ? this.mood : 'calm', write: this.moodT > 0 && this.mood === 'joy' ? 0 : 1 }); }
        drawChild(g, 'rahel', v.cx - min(v.w * 0.42, 215 * k), by + 2, k * 0.74, { t: time, mood: this.rmT > 0 ? this.rm : 'happy', hop: this.rmT > 0 && this.rm === 'joy' ? abs(sin(time * 7)) * 9 : 0, wind: 0.3, ly: -0.6, armR: this.rmT > 0 && this.rm === 'joy' ? -2.5 : null });
        if (free) { drawBiz(g, v.cx, this.dy(), s, { t: time, mood: this.moodT > 0 ? this.mood : 'surprised', write: 0 }); spr(g, 'biz_desk', v.cx, this.dy() + 91 * s, 0, s);
            for (const d of L.drawers) { const [x, y, w] = this.drawerAt(d.i); if (d.open) { g.fillStyle = '#1a0d30'; g.fillRect(x - w, y - w * 0.33, w * 2, w * 0.66); glow(g, x, y, w * 1.1, '255,220,140', 0.28 + sin(time * 3 + d.i) * 0.06); } else if (sin(time * 2.4 + d.i * 1.9) > 0.8) glow(g, x, y, w * 0.8, '255,230,150', 0.4); } }
        if (m && L.sorting) L.baskets.forEach((b, i) => { const [x, y, w] = this.basketAt(i), q = this.shakeB[b] || 0, z = k * min(1.05, w / (54 * k)) * (1 + (q > 0 ? sin(q * 9) * 0.07 : 0)), hot = L.sel || this.drag?.moved; if (hot) glow(g, x, y, 80 * k, '255,235,170', 0.35 + sin(time * 6) * 0.1); spr(g, B[b], x, y, q ? sin(q * 14) * 0.06 : 0, z); if (m.type === 'useful') label(g, t('biz.' + b), x, y + 26 * k, 17 * k, { dir: dirOf(getLang()) }); });
        if (m?.type === 'count') { const n = L.caught.length, sp = min(34 * k, (v.w - 60) / max(1, m.n + 2)); g.strokeStyle = 'rgba(255,240,190,.55)'; g.lineWidth = 2; g.beginPath(); for (let i = 0; i < n; i++) { const [x, y] = this.slot(i, sp); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); const flying = this.fly.filter(f => f.slot !== null && !f.meteor).map(f => f.slot); for (let i = 0; i < n; i++) if (!flying.includes(i)) { const [x, y] = this.slot(i, sp); spr(g, 'star_gold', x, y, sin(time + i) * 0.12, 0.48 * k); } for (const f of this.fly) if (f.slot !== null && !f.meteor) { const [x, y] = this.slot(f.slot, sp), q = f.k * f.k * (3 - 2 * f.k); spr(g, 'star_gold', lerp(f.x, x, q), lerp(f.y, y, q) - sin(q * 3.14) * 30, q * 6, lerp(0.8, 0.48, q) * k); } }
        else for (const f of this.fly) if (!f.meteor) spr(g, 'star_gold', f.x, f.y - f.k * f.k * v.h * 0.7, f.k * 6, k * (0.85 - f.k * 0.3), undefined, 1 - f.k * f.k);
        if (!free) for (const it of [...L.items].sort((a, b) => (a.held ? 1 : 0) - (b.held ? 1 : 0))) { const [x, y] = this.P(it), sel = L.sel === it.id || it.held, z = k * (sel ? 1.18 : 0.98) * (it.kind === 'star' ? 1 : 0.92), a = clamp((it.y + 0.07) * 14); if (sel || this.focus === it.id) { g.strokeStyle = 'rgba(255,250,220,.95)'; g.lineWidth = 3; g.setLineDash([6, 6]); g.lineDashOffset = -time * 20; g.beginPath(); g.arc(x, y, 37 * z, 0, 7); g.stroke(); g.setLineDash([]); } spr(g, it.kind === 'star' ? 'star_' + it.color : it.kind, x, y, sin(time * 0.8 + it.ph) * 0.16, z, z, a); if (it.value) label(g, String(it.value), x, y + 2, 23 * z, { color: '#6a2408', stroke: 'rgba(255,248,210,.95)', a }); }
        for (const r of this.risen) { const q = r.k; spr(g, 'star_' + r.c, r.x + sin(q * 7 + r.x) * 34, r.y - q * q * v.h * 0.95, q * 5, k * (0.5 + q * 0.6), undefined, min(1, (1 - q) * 3)); }
        for (const f of this.fly) if (f.meteor) { const x = f.x - f.k * v.w * 0.7, y = f.y + f.k * v.h * 0.6, a = 1 - f.k; g.strokeStyle = `rgba(255,240,190,${a * 0.8})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 60, y - 48); g.stroke(); glow(g, x, y, 22, '255,240,190', a); }
    }
    slot(i, sp) { const n = this.L.m.n + 2; return [this.v.cx + (i - (n - 1) / 2) * sp, this.f0 + 6 + (i % 2) * 15 * this.k]; }
}
