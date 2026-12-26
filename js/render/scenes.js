// Сцены вне уровней: заставка, карта путешествия и «Моё небо»
import { cover, clouds, Twinkles, glow, planet, planetShade, spr, rays, vignette, lerp, ease, clamp } from './backdrop.js';
import { drawChild, drawRose, drawBird, drawButterfly, drawFox, drawKing, drawLamper, drawBiz } from './characters.js';
import { Particles } from './particles.js';
import { PLANETS, LEVELS_PER_PLANET } from '../data/levels.js';
import { store } from '../core/store.js';
import { planetOpen, planetStars } from '../core/progress.js';
const { sin, cos, min, max, hypot, PI, abs } = Math;
export const PLANET_IMG = { b612: 'planet_b612', king: 'planet_king', businessman: 'planet_biz', lamplighter: 'planet_lamp', fox: 'planet_fox' };
const RGB = { b612: '255,170,140', king: '230,150,255', businessman: '140,240,200', lamplighter: '255,215,130', fox: '255,190,100' };

function drawSky(g, sky, v, t, a = 1, big = 1) {
    g.save(); g.globalAlpha = a; g.strokeStyle = 'rgba(255,236,180,.7)'; g.lineWidth = 1.6 * big; g.lineCap = 'round'; g.beginPath(); for (const [i, j] of sky.links) { const p = sky.pts[i], q = sky.pts[j]; if (p && q) { g.moveTo(p[0] * v.w, p[1] * v.h); g.lineTo(q[0] * v.w, q[1] * v.h); } } g.stroke(); g.restore();
    sky.pts.forEach((p, i) => { const x = p[0] * v.w, y = p[1] * v.h, k = 0.85 + sin(t * 1.8 + i * 1.7) * 0.15; glow(g, x, y, 24 * big * k, '255,226,150', 0.5 * a); spr(g, 'star_gold', x, y, sin(t * 0.6 + i) * 0.15, 0.26 * big * k, undefined, a); });
}

export class TitleScene {
    constructor() { this.tw = new Twinkles(90, 0.8); this.fx = new Particles(); this.shoot = 2; }
    layout(v) { this.v = v; this.land = v.w > v.h; }
    animate(dt) { this.fx.reduced = this.v?.reduced; this.fx.update(dt); this.shoot -= dt; if (this.shoot < -1.2) this.shoot = 4 + Math.random() * 5; if (Math.random() < dt * 2 && this.v) this.fx.burst('dust', Math.random() * this.v.w, this.v.h * (0.3 + Math.random() * 0.5), 1, '#ffe9b0'); }
    render(g, t) {
        const v = this.v, L = this.land, rtl = document.documentElement.dir === 'rtl', R = L ? min(v.h * 0.62, v.w * 0.3) : min(v.w * 0.74, v.h * 0.42), x = L ? v.w * (rtl ? 0.29 : 0.71) : v.w / 2, y = L ? v.h * 0.66 + R : v.h * 0.655 + R, k = (L ? v.h * 0.4 : min(v.h * 0.255, v.w * 0.56)) / 172, rot = v.reduced ? 0 : t * 0.012;
        cover(g, 'sky_b612', v, { ox: sin(t * 0.06) * 12, ay: 0.6 }); this.tw.render(g, v, t); rays(g, x, y - R - 60 * k, max(v.w, v.h) * 0.7, v.reduced ? 0 : t, '255,226,160', 0.09); clouds(g, v, t, [[0, 0.1, 0.2, 0.6, 5, 0.5], [1, 0.6, 0.42, 0.5, 4, 0.5], [2, 0.3, 0.6, 0.8, 7, 0.55]]);
        if (this.shoot < 0) { const q = -this.shoot / 1.2, sx = v.w * (0.9 - q * 0.7), sy = v.h * (0.06 + q * 0.2); g.strokeStyle = `rgba(255,248,220,${sin(q * PI) * 0.9})`; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + 80, sy - 23); g.stroke(); }
        for (let i = 0; i < 7; i++) drawBird(g, v.w * (1.2 - ((t * 0.02 + i * 0.03) % 1.5)), v.h * (L ? 0.2 : 0.36) + abs(i - 3) * 13, 0.36, t, i);
        glow(g, x, y, R * 1.5, '255,176,140', 0.4); planet(g, 'planet_b612', x, y, R, rot); planetShade(g, x, y, R);
        const on = (dx, fn) => { const yy = y - Math.sqrt(max(0, R * R - dx * dx)); g.save(); g.translate(x + dx, yy + 4); g.rotate(Math.asin(clamp(dx / R, -1, 1)) * 0.6); fn(); g.restore(); };
        for (let i = -4; i <= 4; i++) on(i * 40 * k, () => spr(g, 'grass', 0, 4, sin(t * 1.5 + i) * 0.05, 0.6 * k)); on(-118 * k, () => spr(g, 'flower_2', 0, 2, sin(t) * 0.05, 0.6 * k)); on(128 * k, () => spr(g, 'flower_1', 0, 2, sin(t + 1) * 0.05, 0.6 * k));
        on(0, () => { glow(g, 0, -60 * k, 90 * k, '255,120,150', 0.4); drawRose(g, 0, 2, k * 0.98, { t, stage: 4, mood: 'happy' }); });
        on(-66 * k, () => drawChild(g, 'prince', 0, 0, k, { t, mood: 'happy', wind: 0.55, lx: 0.5, dir: 1 })); on(70 * k, () => drawChild(g, 'rahel', 0, 0, k * 0.94, { t, mood: sin(t * 0.5) > 0.7 ? 'joy' : 'happy', wind: 0.5, dir: -1, armR: sin(t * 0.5) > 0.7 ? -2.4 + sin(t * 9) * 0.25 : null, lx: 0.4 }));
        drawButterfly(g, x + sin(t * 0.7) * 130 * k, y - R - (118 + sin(t * 1.3) * 22) * k, 0.6 * k, t); this.fx.render(g); vignette(g, v, 0.4);
    }
}

export class MapScene {
    constructor(onlayout) { this.onlayout = onlayout; this.tw = new Twinkles(110, 1); this.i = PLANETS.indexOf(store.data.last); this.from = this.i; this.k = 1; this.fx = new Particles(); this.hot = -1; this.pts = []; }
    layout(v) {
        this.v = v; const rtl = document.documentElement.dir === 'rtl', L = v.w > v.h * 0.95; this.land = L; const n = PLANETS.length;
        this.R = L ? min(v.w / 14.5, v.ph * 0.155) : min(v.ph / 11.5, v.w * 0.155);
        this.pts = PLANETS.map((_, i) => { if (L) { const q = (i + 0.5) / n; return [(rtl ? 1 - q : q) * v.w * 0.94 + v.w * 0.03, v.top + v.ph * (i % 2 ? 0.36 : 0.63)]; } const lo = v.top + v.ph - this.R * 0.62 - 50, hi = v.top + this.R * 1.75; return [v.w * (i % 2 ? 0.7 : 0.29), lerp(lo, hi, i / (n - 1))]; });
        this.onlayout(this.pts, this.R);
    }
    // Перелёт к планете с перелётными птицами
    flyTo(i) { if (i === this.i) return Promise.resolve(); this.from = this.i; this.i = i; this.k = 0; return new Promise(ok => { this.ok = ok; }); }
    animate(dt) { this.fx.reduced = this.v?.reduced; if (this.k < 1) { this.k = min(1, this.k + dt / 1.15); const [x, y] = this.who(); this.fx.burst('spark', x, y + 10, 1, '#ffe7a0'); if (this.k >= 1) { this.ok?.(); this.ok = null; } } this.fx.update(dt); }
    who() { const a = this.pts[this.from], b = this.pts[this.i], q = ease(this.k), s = document.documentElement.dir === 'rtl' ? -1 : 1, off = this.R * 1.42; return [lerp(a[0], b[0], q) + (this.land ? 0 : (lerp(a[0], b[0], q) > this.v.w / 2 ? -1 : 1) * off * 1.15) * (this.land ? s : 1), lerp(a[1], b[1], q) - (this.land ? off * 1.5 : -off * 0.6) - sin(q * PI) * 50]; }
    render(g, t) {
        const { v, pts, R } = this, sway = v.reduced ? 0 : 1; cover(g, 'sky_map', v, { ox: sin(t * 0.05) * 14, oy: cos(t * 0.04) * 8 }); this.tw.render(g, v, t, 0.85); drawSky(g, store.data.sky, v, t, 0.6, 0.62); clouds(g, v, t, [[0, 0.1, 0.05, 0.5, 4, 0.35], [2, 0.7, 0.5, 0.6, 5, 0.32], [1, 0.4, 0.8, 0.55, 3, 0.35]]);
        const P = pts.map(([x, y], i) => [x, y + sin(t * 0.8 + i * 1.4) * 4 * sway]);
        for (let i = 0; i < P.length - 1; i++) { // звёздная тропа
            const a = P[i], b = P[i + 1], done = planetOpen(PLANETS[i + 1]), n = Math.round(hypot(b[0] - a[0], b[1] - a[1]) / 15), nx = -(b[1] - a[1]), ny = b[0] - a[0], bend = (i % 2 ? 1 : -1) * 0.16;
            for (let j = 0; j <= n; j++) { const q = j / n, w = sin(q * PI) * bend, x = lerp(a[0], b[0], q) + nx * w, y = lerp(a[1], b[1], q) + ny * w; if (hypot(x - a[0], y - a[1]) < R * 1.06 || hypot(x - b[0], y - b[1]) < R * 1.06) continue; const pulse = done && !v.reduced ? 0.6 + 0.4 * sin(t * 3 - j * 0.6 - i * 2) : 0.6; g.globalAlpha = done ? 0.55 + pulse * 0.45 : 0.6; g.fillStyle = done ? '#ffe08a' : '#cfd4ff'; g.beginPath(); g.arc(x, y, done ? 2.6 + pulse * 1.4 : 2.3, 0, 7); g.fill(); } g.globalAlpha = 1;
        }
        PLANETS.forEach((id, i) => {
            const [x, y] = P[i], open = planetOpen(id), st = planetStars(id), full = !!store.data.levels[id][LEVELS_PER_PLANET], r = R * (this.hot === i ? 1.07 : 1), k = r / 118;
            glow(g, x, y, r * (full ? 2.5 : 1.9), RGB[id], open ? (full ? 0.55 : 0.32) : 0.1); if (full) rays(g, x, y, r * 2.4, v.reduced ? 0 : t * 2, '255,236,170', 0.16);
            g.save(); if (!open) g.globalAlpha = 0.9; planet(g, PLANET_IMG[id], x, y, r, sin(t * 0.1 + i) * 0.05); planetShade(g, x, y, r);
            const top = y - r + 3 * k;
            if (open) { if (id === 'b612') drawRose(g, x, top, k * 0.95, { t, stage: max(1, min(4, st / 3)) }); else if (id === 'king') drawKing(g, x, top + 6 * k, k * 0.46, { t }); else if (id === 'businessman') drawBiz(g, x, top - 34 * k, k * 0.42, { t, write: 1 }); else if (id === 'lamplighter') { if (st) glow(g, x + 34 * k, top - 82 * k, 40 * k, '255,220,130', 0.8); spr(g, 'lamppost', x + 34 * k, top + 6 * k, 0, k * 0.52); drawLamper(g, x - 14 * k, top + 3 * k, k * 0.46, { t }); } else { spr(g, 'tree', x + 38 * k, top + 8 * k, 0, k * 0.4); drawFox(g, x - 12 * k, top + 3 * k, k * 0.62, { t, mood: st ? 'joy' : 'curious' }); } }
            else { g.fillStyle = 'rgba(22,16,70,.62)'; g.beginPath(); g.arc(x, y, r * 1.01, 0, 7); g.fill(); }
            g.restore();
        });
        const [x, y] = this.who(), k = R / 118 * 0.9, by = y + sin(t * 1.6) * 5 * sway, dir = this.k < 1 && this.pts[this.i][0] < this.pts[this.from][0] ? -1 : 1;
        g.strokeStyle = 'rgba(255,245,220,.5)'; g.lineWidth = 1; for (let i = 0; i < 5; i++) { const bx = x + (i - 2) * 25 * k, yy = by - (218 - abs(i - 2) * 12) * k; g.beginPath(); g.moveTo(bx, yy + 6 * k); g.lineTo(x + (i % 2 ? 13 : -13) * k, by - 108 * k); g.stroke(); g.save(); g.translate(bx, yy); g.scale(-dir, 1); drawBird(g, 0, 0, 0.5 * k, t, i); g.restore(); }
        glow(g, x, by - 60 * k, 96 * k, '255,235,180', 0.4); drawChild(g, 'prince', x - 20 * k, by, k * 0.62, { t, dir, wind: 1, armR: -2.8, armL: 0.5, shadow: false, move: 0.25, phase: t * 3 }); drawChild(g, 'rahel', x + 20 * k, by + 3 * k, k * 0.6, { t, dir, wind: 1, mood: 'joy', armR: -2.7, shadow: false, move: 0.25, phase: t * 3 + 1 }); this.fx.render(g); vignette(g, v, 0.35);
    }
}

export class SkyScene {
    constructor(app) { this.app = app; this.tw = new Twinkles(80, 1); this.sel = -1; this.fx = new Particles(); this.hist = []; }
    layout(v) { this.v = v; }
    animate(dt) { this.fx.reduced = this.v?.reduced; this.fx.update(dt); }
    pointer(type, x, y) {
        if (type !== 'down') return; const { v } = this, sky = store.data.sky; let hit = -1, d = 30; sky.pts.forEach((p, i) => { const q = hypot(p[0] * v.w - x, p[1] * v.h - y); if (q < d) { d = q; hit = i; } });
        if (hit >= 0) { if (this.sel < 0) this.sel = hit; else { if (this.sel !== hit) { const k = sky.links.findIndex(([a, b]) => (a === this.sel && b === hit) || (a === hit && b === this.sel)); if (k >= 0) sky.links.splice(k, 1); else { sky.links.push([this.sel, hit]); this.hist.push('l'); } this.app.skyEdit('link'); } this.sel = -1; } return; }
        this.sel = -1; if (y < v.top || y > v.h - v.bottom) return; if (store.data.dust < 1 || sky.pts.length >= 200) return this.app.skyEdit('empty'); store.data.dust--; sky.pts.push([x / v.w, y / v.h]); this.hist.push('p'); this.fx.burst('star', x, y, 7); this.app.skyEdit('add');
    }
    undo() { const sky = store.data.sky, h = this.hist.pop() || (sky.links.some(l => l.includes(sky.pts.length - 1)) ? 'l' : 'p'); this.sel = -1; if (h === 'l' && sky.links.length) sky.links.pop(); else if (sky.pts.length) { const i = sky.pts.length - 1; sky.pts.pop(); sky.links = sky.links.filter(l => !l.includes(i)); store.data.dust++; } this.app.skyEdit('undo'); }
    clear() { const sky = store.data.sky; store.data.dust += sky.pts.length; sky.pts = []; sky.links = []; this.hist = []; this.sel = -1; this.app.skyEdit('undo'); }
    render(g, t) {
        const v = this.v, sky = store.data.sky; cover(g, 'sky_night', v, { ox: sin(t * 0.04) * 10 }); this.tw.render(g, v, t, 0.6); clouds(g, v, t, [[2, 0.4, 0.75, 0.7, 4, 0.25]]); drawSky(g, sky, v, t, 1, 1.25);
        const p = sky.pts[this.sel]; if (p) { g.strokeStyle = '#fff3c0'; g.lineWidth = 2.5; g.setLineDash([5, 5]); g.lineDashOffset = -t * 18; g.beginPath(); g.arc(p[0] * v.w, p[1] * v.h, 21, 0, 7); g.stroke(); g.setLineDash([]); }
        const k = min(v.w, v.h) / 390 * 0.62, y = v.h - v.bottom - 2; g.fillStyle = 'rgba(12,8,44,.9)'; g.beginPath(); g.ellipse(v.w / 2, y + 60, v.w * 0.75, 74, 0, 0, 7); g.fill(); drawChild(g, 'prince', v.w / 2 - 26 * k, y - 4, k, { t, ly: -0.8, lx: 0.3, wind: 0.4, mood: 'happy' }); drawChild(g, 'rahel', v.w / 2 + 30 * k, y - 4, k * 0.94, { t, dir: -1, ly: -0.8, lx: 0.3, wind: 0.4, mood: 'happy', armR: -2 }); this.fx.render(g); vignette(g, v, 0.35);
    }
}
