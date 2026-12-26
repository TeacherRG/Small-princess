// Фоны: небо «на весь экран», параллакс-слои, мерцание звёзд, облака, свет и виньетка
import { img, spr } from '../core/assets.js';
const { sin, max, min, PI } = Math;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));

export function cover(g, name, v, { ox = 0, oy = 0, ay = 0.5, a = 1, zoom = 1.08 } = {}) {
    const i = img(name); if (!i) { g.fillStyle = '#141a4a'; g.fillRect(0, 0, v.w, v.h); return; }
    const k = max(v.w / i.width, v.h / i.height) * zoom, w = i.width * k, h = i.height * k;
    const mx = (w - v.w) / 2, my = h - v.h; g.globalAlpha = a;
    g.drawImage(i, -mx + clamp(ox, -mx, mx), -my * ay + clamp(oy, -my * (1 - ay), my * ay), w, h); g.globalAlpha = 1;
}
// Слой-полоса, прижатый нижним краем к y; ширины хватает с запасом на сдвиг
export function strip(g, name, v, y, { h = 300, ox = 0, a = 1, ax = 0.5 } = {}) {
    const i = img(name); if (!i) return; const k = max(h / i.height, (v.w + 90) / i.width), w = i.width * k, m = w - v.w;
    g.globalAlpha = a; g.drawImage(i, -m * ax + clamp(ox, -m * (1 - ax), m * ax), y - i.height * k, w, i.height * k); g.globalAlpha = 1;
}
export class Twinkles {
    constructor(n = 46, ymax = 0.75) { this.s = Array.from({ length: n }, (_, i) => ({ x: (i * 0.6180339) % 1, y: ((i * 0.7548776) % 1) * ymax, r: 0.7 + ((i * 0.37) % 1) * 1.7, p: i * 1.3, v: 0.7 + (i % 5) * 0.35 })); }
    render(g, v, t, a = 1, ox = 0) {
        if (a <= 0) return; g.globalCompositeOperation = 'lighter'; g.fillStyle = '#fff3cf';
        for (const s of this.s) {
            const k = v.reduced ? 0.6 : 0.5 + 0.5 * sin(t * s.v + s.p), x = s.x * v.w + ox * s.r * 0.3, y = s.y * v.h, r = s.r * (0.7 + k * 0.5); g.globalAlpha = a * (0.25 + k * 0.75);
            g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
            if (s.r > 1.9) { g.globalAlpha *= 0.45; g.beginPath(); g.moveTo(x - r * 5 * k, y); g.lineTo(x, y - 0.7); g.lineTo(x + r * 5 * k, y); g.lineTo(x, y + 0.7); g.moveTo(x, y - r * 5 * k); g.lineTo(x + 0.7, y); g.lineTo(x, y + r * 5 * k); g.lineTo(x - 0.7, y); g.fill(); }
        }
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
}
export function clouds(g, v, t, list, a = 1, ox = 0) {
    const i = img('clouds'); if (!i) return;
    for (const [k, x, y, s, sp, al] of list) { const w = 512 * s, W = v.w + w * 1.4, px = ((x * W + (v.reduced ? 0 : t * sp) + ox * s) % W + W) % W - w * 1.2; g.globalAlpha = a * al; g.drawImage(i, k * 512, 0, 512, 320, px, y * v.h, w, 320 * s); }
    g.globalAlpha = 1;
}
export function glow(g, x, y, r, rgb, a = 1) {
    const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(0.3, `rgba(${rgb},${a * 0.42})`); q.addColorStop(1, `rgba(${rgb},0)`);
    g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over';
}
export function vignette(g, v, a = 0.42) {
    const q = g.createRadialGradient(v.w / 2, v.h * 0.46, min(v.w, v.h) * 0.42, v.w / 2, v.h * 0.5, max(v.w, v.h) * 0.74); q.addColorStop(0, 'rgba(12,6,38,0)'); q.addColorStop(1, `rgba(12,6,38,${a})`); g.fillStyle = q; g.fillRect(0, 0, v.w, v.h);
}
export function rays(g, x, y, r, t, rgb = '255,235,170', a = 0.12) {
    g.save(); g.translate(x, y); g.rotate(t * 0.06); g.globalCompositeOperation = 'lighter'; const q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q;
    for (let i = 0; i < 9; i++) { g.rotate(PI * 2 / 9); g.beginPath(); g.moveTo(0, 0); g.lineTo(r, -r * 0.13); g.lineTo(r, r * 0.13); g.fill(); } g.restore();
}
export function planet(g, name, x, y, R, rot = 0) {
    const i = img(name); if (!i) return; const s = R / 0.44; g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(i, -s / 2, -s / 2, s, s); g.restore();
}
// Свет и тень поверх вращающейся планеты: источник стоит на месте
export function planetShade(g, x, y, R) {
    g.save(); g.beginPath(); g.arc(x, y, R * 1.004, 0, 7); g.clip();
    let q = g.createRadialGradient(x - R * 0.42, y - R * 0.55, R * 0.15, x - R * 0.2, y - R * 0.25, R * 1.42); q.addColorStop(0, 'rgba(255,240,190,.3)'); q.addColorStop(0.35, 'rgba(255,230,190,0)'); q.addColorStop(0.62, 'rgba(40,20,90,.18)'); q.addColorStop(1, 'rgba(22,10,66,.82)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2);
    q = g.createRadialGradient(x - R * 0.04, y - R * 0.05, R * 0.9, x, y, R * 1.05); q.addColorStop(0, 'rgba(140,170,255,0)'); q.addColorStop(1, 'rgba(150,180,255,.5)'); g.fillStyle = q; g.fillRect(x - R, y - R, R * 2, R * 2); g.restore();
}
// Подпись на холсте с читаемой обводкой
export function label(g, text, x, y, size, { color = '#fff6dc', stroke = 'rgba(30,14,60,.85)', a = 1, dir = 'ltr', font = 'Rubik' } = {}) {
    g.save(); g.globalAlpha = a; g.direction = dir; g.font = `700 ${size}px ${font}, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = size * 0.26; g.strokeText(text, x, y); g.fillStyle = color; g.fillText(text, x, y); g.restore();
}
export { spr };
