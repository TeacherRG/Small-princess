// Пул частиц: один массив, жёсткий предел, без аллокаций спрайтов
import { spr } from '../core/assets.js';
const MAX = 170, { random, cos, sin, PI } = Math, rnd = (a, b) => a + random() * (b - a);
const KIND = {
    spark: { life: [0.5, 1], v: [30, 130], g: 60, size: [1.6, 4], add: true }, dust: { life: [2.5, 5], v: [2, 12], g: -4, size: [1, 2.6], add: true },
    soil: { life: [0.4, 0.8], v: [50, 150], g: 420, size: [2, 5] }, drop: { life: [0.5, 0.9], v: [20, 70], g: 380, spr: 'drop', size: [0.18, 0.34] }, heart: { life: [1.1, 1.9], v: [15, 45], g: -46, spr: 'heart', size: [0.3, 0.65] },
    note: { life: [1, 1.7], v: [15, 40], g: -50, spr: 'note', size: [0.35, 0.6] }, star: { life: [0.8, 1.5], v: [60, 190], g: 110, spr: 'star_gold', size: [0.14, 0.32] }, leaf: { life: [2, 4], v: [10, 40], g: 22, spr: 'rose_leaf', size: [0.18, 0.32] }, smoke: { life: [1.2, 2.4], v: [6, 18], g: -34, size: [5, 13] }
};
export class Particles {
    constructor() { this.a = []; this.reduced = false; }
    burst(kind, x, y, n = 10, color = '#ffe9a8', o = {}) {
        const K = KIND[kind]; if (this.reduced) n = Math.ceil(n * 0.35);
        for (let i = 0; i < n; i++) {
            if (this.a.length >= MAX) this.a.shift();
            const an = o.dir !== undefined ? o.dir + rnd(-0.5, 0.5) : random() * PI * 2, v = rnd(...K.v) * (o.v || 1), l = rnd(...K.life);
            this.a.push({ k: K, x: x + rnd(-1, 1) * (o.r || 4), y: y + rnd(-1, 1) * (o.r || 4), vx: cos(an) * v, vy: sin(an) * v, l, L: l, s: rnd(...K.size) * (o.s || 1), c: color, rot: rnd(0, 6), vr: rnd(-3, 3) });
        }
    }
    update(dt) {
        for (let i = this.a.length - 1; i >= 0; i--) { const p = this.a[i]; p.l -= dt; if (p.l <= 0) { this.a.splice(i, 1); continue; } p.vy += p.k.g * dt; p.vx *= 1 - dt * 1.2; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; }
    }
    render(g) {
        for (const p of this.a) {
            const q = p.l / p.L, al = Math.min(1, q * 2) * Math.min(1, (1 - q) * 8 + 0.2);
            if (p.k.spr) { spr(g, p.k.spr, p.x, p.y, p.k.spr === 'heart' || p.k.spr === 'drop' ? 0 : p.rot, p.s, p.s, al); continue; }
            g.globalAlpha = p.k === KIND.smoke ? al * 0.35 : al; g.globalCompositeOperation = p.k.add ? 'lighter' : 'source-over'; g.fillStyle = p.c;
            const r = p.k === KIND.smoke ? p.s * (2 - q) : p.s; g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill();
            if (p.k.add) { g.globalAlpha = al * 0.25; g.beginPath(); g.arc(p.x, p.y, r * 3, 0, 7); g.fill(); }
        }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    clear() { this.a.length = 0; }
}
