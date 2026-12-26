import { rng, noise3, fbm, lerp, clamp, smooth, hex, mix, ramp, stops, makeCanvas, pixels, painterly, blob, ell, lin, rad, glow, speckle } from './paint.js';

const PAINT_SKY = { layers: [[46, 1.3, 0.6], [22, 1.1, 0.5], [10, 0.6, 0.45]], jitter: 10, flow: 0.9 };

function nebulaSky(size, pal, { seed, band = 0.5, bandColor, bandColor2, bandAt = 0.42, tilt = 0.35, strength = 1, starsN = 420 }) {
    const base = pixels(size, size, (u, v) => {
        const wx = fbm(u * 3 + 5, v * 3, seed, 4) - 0.5, wy = fbm(u * 3, v * 3 + 9, seed + 3, 4) - 0.5;
        let c = ramp(pal, clamp(v + wx * 0.22));
        const q = fbm(u * 3.2 + wx * 2.6, v * 3.2 + wy * 2.6, seed + 11, 5);
        const line = Math.abs((v - bandAt) + (u - 0.5) * tilt + wy * 0.35);
        const b = Math.exp(-Math.pow(line / (0.16 * band + 0.05), 2)) * smooth(0.34, 0.72, q) * strength;
        c = mix(c, bandColor, clamp(b * 0.85));
        c = mix(c, bandColor2, clamp(Math.pow(b, 2.2) * 0.9));
        const dark = smooth(0.52, 0.75, fbm(u * 4 + wy * 3, v * 4 + 20, seed + 30, 4));
        return mix(c, mix(c, [10, 8, 34], 0.55), dark * 0.6);
    });
    const p = painterly(base, { ...PAINT_SKY, seed });
    const g = p.getContext('2d');
    speckle(g, size, size, starsN, ['#fff6dd', '#ffe3a8', '#cfe6ff', '#ffd1e0'], rng(seed + 5), [0.7, 3], 0.82);
    return p;
}

function cloudField(c, { seed, y0, y1, light, dark, amount = 0.5, sx = 3, sy = 8 }) {
    const w = c.width, h = c.height;
    const cl = pixels(w, h, (u, v) => {
        const m = smooth(y0, y0 + 0.12, v) * (1 - smooth(y1 - 0.12, y1, v));
        if (m <= 0) return null;
        const wx = fbm(u * 4, v * 6, seed, 3) - 0.5;
        const n = fbm(u * sx + wx, v * sy + wx * 1.4, seed + 4, 6);
        const a = smooth(1 - amount - 0.16, 1 - amount + 0.12, n) * m;
        if (a <= 0.01) return null;
        const n2 = fbm(u * sx + wx + 0.03, v * sy + wx * 1.4 - 0.16, seed + 4, 6);
        const lit = clamp(0.5 + (n - n2) * 5.5);
        return [...mix(dark, light, lit), a];
    });
    c.getContext('2d').drawImage(painterly(cl, { layers: [[30, 1.3, 0.6], [14, 1, 0.55]], jitter: 8, seed, flow: 0.6 }), 0, 0);
}

export const skies = {
    sky_b612: () => {
        const c = nebulaSky(1400, stops(0, '#0c1440', 0.3, '#27246b', 0.55, '#5d3a86', 0.78, '#b45c8c', 1, '#f0a07e'),
            { seed: 21, bandColor: hex('#5b8fc9'), bandColor2: hex('#f6c9d6'), bandAt: 0.36, strength: 0.85 });
        cloudField(c, { seed: 8, y0: 0.62, y1: 1.12, light: hex('#ffc9a3'), dark: hex('#7a4a86'), amount: 0.5, sx: 3, sy: 9 });
        return c;
    },
    sky_king: () => {
        const c = nebulaSky(1400, stops(0, '#1d0b35', 0.35, '#4d1550', 0.65, '#93264f', 1, '#e58a4d'),
            { seed: 44, bandColor: hex('#c04a68'), bandColor2: hex('#ffd58a'), bandAt: 0.4, tilt: -0.3, strength: 0.7, starsN: 260 });
        // Полог-сияние, как складки королевского занавеса
        const veil = pixels(1400, 1400, (u, v) => {
            const s = Math.abs(u - 0.5) * 2, fold = Math.sin(u * 46 + Math.sin(v * 5) * 1.6 + fbm(u * 5, v * 2, 2, 3) * 6);
            const edge = 0.52 + 0.4 * s * s - v * 0.05;
            const a = smooth(edge, edge - 0.35, v * (1.35 - s)) * smooth(0.25, 0.95, s) * 0.8;
            if (a < 0.01) return null;
            return [...mix(hex('#5c1038'), hex('#ef9a62'), clamp(0.42 + fold * 0.34)), a];
        });
        c.getContext('2d').drawImage(painterly(veil, { layers: [[26, 1.2, 0.6], [12, 1, 0.5]], seed: 5 }), 0, 0);
        return c;
    },
    sky_biz: () => nebulaSky(1400, stops(0, '#061a33', 0.4, '#0b3a55', 0.7, '#1b6a72', 1, '#8fc79a'),
        { seed: 63, bandColor: hex('#2f9aa0'), bandColor2: hex('#f5e7a4'), bandAt: 0.38, tilt: 0.5, strength: 0.9, starsN: 620 }),
    sky_night: () => nebulaSky(1400, stops(0, '#070d2e', 0.4, '#141f5a', 0.75, '#2e3f8c', 1, '#6b6fb5'),
        { seed: 90, bandColor: hex('#4a63b8'), bandColor2: hex('#cfd9ff'), bandAt: 0.36, tilt: 0.6, strength: 1, starsN: 620 }),
    sky_day: () => {
        const c = painterly(pixels(1400, 1400, (u, v) => ramp(stops(0, '#3f8fc6', 0.4, '#7cc3da', 0.7, '#fbe0b0', 1, '#ffb68a'), clamp(v + (fbm(u * 3, v * 3, 7, 4) - 0.5) * 0.25))), { ...PAINT_SKY, seed: 91 });
        cloudField(c, { seed: 17, y0: 0.05, y1: 1.1, light: hex('#fffaf0'), dark: hex('#8fb6d6'), amount: 0.46, sx: 2.6, sy: 6 });
        return c;
    },
    sky_fox: () => {
        const c = painterly(pixels(1400, 1400, (u, v) => {
            const n = (fbm(u * 3, v * 4, 3, 4) - 0.5) * 0.2;
            let k = ramp(stops(0, '#4a4a92', 0.25, '#a7689a', 0.48, '#f2936b', 0.66, '#ffd07a', 1, '#ffe9b0'), clamp(v + n));
            const sun = Math.exp(-(Math.pow((u - 0.62) * 2.2, 2) + Math.pow((v - 0.56) * 2.6, 2)) * 3);
            return mix(k, hex('#fff3c4'), sun * 0.85);
        }), { ...PAINT_SKY, seed: 12 });
        cloudField(c, { seed: 31, y0: 0.05, y1: 0.62, light: hex('#ffe0b0'), dark: hex('#9a5f93'), amount: 0.47, sx: 2.4, sy: 9 });
        const g = c.getContext('2d'); glow(g, 868, 780, 330, '#fff0b8', 0.75); g.fillStyle = 'rgba(255,250,225,.95)'; g.beginPath(); g.arc(868, 780, 56, 0, 7); g.fill();
        return c;
    },
    sky_map: () => {
        const S = 1600;
        const base = pixels(S, S, (u, v) => {
            const x = u - 0.52, y = (v - 0.46) * 1.25, r = Math.hypot(x, y), a = Math.atan2(y, x);
            const w = fbm(u * 4, v * 4, 2, 4) - 0.5;
            const arm = Math.pow(0.5 + 0.5 * Math.cos(2 * a - Math.log(r + 0.03) * 5.2 + w * 5), 1.6);
            const q = fbm(u * 6 + w * 2, v * 6, 9, 5);
            let c = ramp(stops(0, '#0a1038', 0.5, '#1c2266', 1, '#3a2a72'), clamp(v + w * 0.4));
            const e = arm * Math.exp(-r * 2.3) * smooth(0.25, 0.7, q);
            c = mix(c, hex('#5a63c8'), clamp(e * 1.4)); c = mix(c, hex('#e58fb4'), clamp(e * e * 1.7));
            return mix(c, hex('#ffe6b0'), clamp(Math.exp(-r * r * 60) * 0.9));
        });
        const p = painterly(base, { ...PAINT_SKY, seed: 77 });
        speckle(p.getContext('2d'), S, S, 900, ['#fff6dd', '#ffe3a8', '#cfe6ff', '#ffd1e0'], rng(8), [0.7, 3]);
        return p;
    }
};

// ---------- Планеты-сферы ----------
function sphere(size, { seed, height, color, rough = 1, flat = false, atmos }) {
    const R = size * 0.44, c0 = size / 2;
    const L = flat ? [-0.25, -0.35, 0.9] : [-0.52, -0.62, 0.58], ln = Math.hypot(...L);
    const surf = pixels(size, size, (u, v, px, py) => {
        const x = (px - c0) / R, y = (py - c0) / R, r2 = x * x + y * y;
        if (r2 > 1.0) return null;
        const z = Math.sqrt(1 - r2), e = 0.012;
        const h0 = height(x, y, z), hx = height(x + e, y, z), hy = height(x, y + e, z);
        let nx = x - (hx - h0) / e * 0.09 * rough, ny = y - (hy - h0) / e * 0.09 * rough, nz = z;
        const nl = Math.hypot(nx, ny, nz); nx /= nl; ny /= nl; nz /= nl;
        const dif = (nx * L[0] + ny * L[1] + nz * L[2]) / ln;
        const lit = flat ? clamp(0.62 + dif * 0.5) : smooth(-0.35, 1, dif);
        let c = color(x, y, z, h0);
        const sh = mix(c, hex('#1c1440'), 0.72), hi = mix(c, hex('#fff2cc'), 0.32);
        c = lit < 0.5 ? mix(sh, c, lit * 2) : mix(c, hi, (lit - 0.5) * 1.5);
        if (!flat) { const rim = Math.pow(1 - z, 3) * smooth(0.1, 0.9, x * 0.6 + y * 0.7); c = mix(c, hex('#8fb4ff'), rim * 0.7); }
        const edge = clamp((1 - Math.sqrt(r2)) * R / 1.5);
        return [...c, edge];
    });
    const p = painterly(surf, { layers: [[18, 1.4, 0.55], [9, 1.1, 0.5], [5, 0.7, 0.4]], seed, jitter: 9, flow: 0.3, keep: 0.25 });
    const out = makeCanvas(size, size), g = out.getContext('2d');
    if (atmos) { const [r, gg, b] = hex(atmos); g.fillStyle = `rgba(${r},${gg},${b},1)`; const gr = g.createRadialGradient(c0, c0, R * 0.96, c0, c0, size / 2); gr.addColorStop(0, `rgba(${r},${gg},${b},.55)`); gr.addColorStop(0.4, `rgba(${r},${gg},${b},.16)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`); g.fillStyle = gr; g.fillRect(0, 0, size, size); }
    g.drawImage(p, 0, 0);
    return out;
}
function craters(list) {
    return (x, y, z) => {
        let h = 0;
        for (const [cx, cy, cz, r] of list) {
            const d = Math.hypot(x - cx, y - cy, z - cz) / r;
            if (d < 1.35) h += d < 1 ? (Math.pow(d, 2.5) - 1) * 0.5 * r : Math.exp(-Math.pow((d - 1) * 7, 2)) * 0.12 * r;
            if (d >= 0.8 && d < 1.35) h += Math.exp(-Math.pow((d - 1.02) * 8, 2)) * 0.22 * r;
        }
        return h;
    };
}
const nrm = (x, y, r) => [x, y, Math.sqrt(Math.max(0, 1 - x * x - y * y)), r];

export const planets = {
    planet_b612: () => {
        const cr = craters([nrm(0.36, 0.2, 0.24), nrm(-0.42, -0.12, 0.2), nrm(0.12, -0.5, 0.17), nrm(-0.2, 0.52, 0.25), nrm(0.66, -0.3, 0.14), nrm(-0.7, 0.36, 0.15), nrm(0.05, 0.05, 0.1)]);
        const hgt = (x, y, z) => fbm(x * 3 + 4, y * 3, z * 3, 5) * 0.55 + cr(x, y, z);
        return sphere(900, { seed: 3, flat: true, rough: 1.15, atmos: '#ffb99a', height: hgt, color: (x, y, z, h) => {
            const n = fbm(x * 2.2 + 9, y * 2.2, z * 2.2, 4), m = smooth(0.47, 0.6, fbm(x * 3.1, y * 3.1 + 4, z * 3 + 2, 4));
            const edge = smooth(0.74, 1, Math.hypot(x, y));
            return mix(ramp(stops(0.25, '#8a4b3a', 0.5, '#c98256', 0.75, '#f0bd84'), n + h * 0.12), ramp(stops(0.3, '#3f7a56', 0.7, '#9cc46a'), n), clamp(Math.max(m * 0.85, edge * 0.92)));
        } });
    },
    planet_king: () => {
        const fold = (x, y, z) => Math.sin((Math.atan2(x, 0.35 + z) * 11) + fbm(x * 2, y * 2, z * 2, 3) * 5) * 0.5;
        return sphere(900, { seed: 6, rough: 0.9, atmos: '#ffb27a', height: (x, y, z) => fold(x, y, z) * 0.09 + fbm(x * 5, y * 5, z * 5, 3) * 0.06,
            color: (x, y, z) => {
                const hem = y - 0.42 - Math.sin(x * 6) * 0.05 - z * 0.12;
                if (hem > 0 && hem < 0.2) { const spot = noise3(x * 13, y * 13, z * 13) > 0.76; return spot ? hex('#33243f') : ramp(stops(0, '#d8c9d8', 1, '#fff9ee'), fbm(x * 9, y * 9, z * 9, 3)); }
                if (Math.abs(hem) < 0.025 || Math.abs(hem - 0.215) < 0.018) return hex('#f0b94d');
                if (hem > 0.2) return ramp(stops(0.3, '#4a2550', 0.7, '#80406f'), fbm(x * 4, y * 4, z * 4, 4));
                const q = Math.atan2(x, z) * 2.4, col = Math.round(q), yy = y * 3.1 + (Math.abs(col) % 2) * 0.5, sx = (q - col) * 1.3, sy = yy - Math.round(yy);
                const orn = 1 - smooth(0.012, 0.02, Math.abs(sx * sy) + Math.hypot(sx, sy) * 0.035);
                return mix(ramp(stops(0.25, '#7a1236', 0.6, '#c22a48', 0.9, '#e8574f'), fbm(x * 3, y * 3, z * 3, 4)), hex('#f7c860'), orn * 0.85);
            } });
    },
    planet_biz: () => sphere(900, { seed: 9, rough: 1, atmos: '#8fe0c0',
        height: (x, y, z) => { const a = Math.atan2(x, z) * 5, b = Math.asin(clamp(y, -1, 1)) * 5.4; const fx = Math.abs(a - Math.round(a)), fy = Math.abs(b - Math.round(b)); return smooth(0.36, 0.48, Math.max(fx, fy)) * -0.07 + fbm(x * 6, y * 6, z * 6, 3) * 0.05; },
        color: (x, y, z) => {
            const a = Math.atan2(x, z) * 5, b = Math.asin(clamp(y, -1, 1)) * 5.4, i = Math.round(a), j = Math.round(b);
            const fx = a - i, fy = b - j, n = noise3(i * 3.7 + 50, j * 5.1 + 50, 3);
            let c = n > 0.66 ? hex('#d9b26a') : n > 0.4 ? hex('#3f8a80') : hex('#245f6b');
            c = mix(c, hex('#f5e2ac'), (fbm(x * 5, y * 5, z * 5, 4) - 0.4) * 0.4);
            if (Math.hypot(fx * 1.1, fy * 1.6) < 0.13) c = hex('#ffdf8a');
            return c;
        } }),
    planet_lamp: () => sphere(900, { seed: 12, rough: 1.1, atmos: '#a9b8ff',
        height: (x, y, z) => { // булыжная мостовая
            const s = 7, X = x * s, Y = y * s, Z = z * s; let m = 9;
            for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
                const a = Math.floor(X) + i, b = Math.floor(Y) + j, c = Math.floor(Z) + k;
                m = Math.min(m, Math.hypot(a + noise3(a * 7.1, b * 3.3, c * 5.7) - X, b + noise3(a * 2.1, b * 9.3, c * 1.7) - Y, c + noise3(a * 4.1, b * 6.3, c * 8.7) - Z));
            }
            return -m * m * 0.16 + fbm(x * 6, y * 6, z * 6, 3) * 0.08;
        },
        color: (x, y, z, h) => mix(ramp(stops(0.3, '#46507f', 0.55, '#7f8bb8', 0.8, '#c4b8cf'), fbm(x * 4, y * 4, z * 4 + 3, 4)), hex('#5f9a7a'), smooth(0.8, 1.02, Math.hypot(x, y)) * 0.8 + smooth(0.56, 0.66, fbm(x * 3, y * 3, z * 3, 3)) * 0.5) }),
    planet_fox: () => sphere(900, { seed: 15, rough: 1, atmos: '#9fd4ff',
        height: (x, y, z) => { const n = fbm(x * 2 + 3, y * 2, z * 2, 6); return n < 0.5 ? 0.5 * 0.6 : n * 0.6 + fbm(x * 9, y * 9, z * 9, 3) * 0.05; },
        color: (x, y, z) => {
            const n = fbm(x * 2 + 3, y * 2, z * 2, 6);
            if (n < 0.5) return ramp(stops(0.25, '#1f5f9c', 0.48, '#5fb8cf'), n);
            const c = ramp(stops(0.5, '#f2d79a', 0.54, '#e9b64c', 0.62, '#c98a3a', 0.7, '#7a9a4a', 0.8, '#f4ead0'), n);
            const cl = smooth(0.56, 0.7, fbm(x * 3 + 20, y * 6, z * 3, 5)); return mix(c, [255, 250, 240], cl * 0.75);
        } })
};

// ---------- Параллакс-слои ----------
function hills(w, h, { seed, top, amp, freq, a, b, tex = 1, trees = null }) {
    const line = x => top + (fbm(x * freq, 3, seed, 4) - 0.5) * amp;
    const c = pixels(w, h, (u, v, x, y) => {
        const l = line(u) * h, d = y - l; if (d < 0) return null;
        const n = fbm(u * 7, v * 20 + u * 3, seed + 2, 5);
        return [...mix(a, b, clamp(d / (h * 0.55) + (n - 0.5) * tex)), clamp(d / 1.5)];
    });
    if (trees) trees(c.getContext('2d'), line, w, h);
    return painterly(c, { layers: [[18, 1.4, 0.6], [8, 1.1, 0.55]], seed, jitter: 9, flow: 0.3 });
}

export const layers = {
    fox_hills: () => {
        const W = 1600, H = 520, out = makeCanvas(W, H), g = out.getContext('2d'), r = rng(5);
        const poplar = (cg, x, y, s, col, col2) => {
            for (let i = 0; i < 26; i++) { const t = i / 26; cg.fillStyle = i % 3 ? col : col2; cg.beginPath(); cg.ellipse(x + (r() - 0.5) * s * 0.18, y - s * t, s * 0.13 * Math.sin(Math.PI * (0.12 + t * 0.85)) + 1, s * 0.09, 0, 0, 7); cg.fill(); }
        };
        g.drawImage(hills(W, H, { seed: 3, top: 0.36, amp: 0.4, freq: 3, a: hex('#d98a78'), b: hex('#a8688a') }), 0, 0);
        g.drawImage(hills(W, H, { seed: 8, top: 0.54, amp: 0.34, freq: 4, a: hex('#c98a4e'), b: hex('#8a5a5e'), trees: (cg, l, w, h) => { for (let i = 0; i < 26; i++) { const u = 0.04 + r() * 0.92; poplar(cg, u * w, l(u) * h + 6, 50 + r() * 45, '#6b4a4e', '#a8713f'); } } }), 0, 0);
        g.drawImage(hills(W, H, { seed: 13, top: 0.76, amp: 0.2, freq: 5, a: hex('#efb653'), b: hex('#c07a35'), trees: (cg, l, w, h) => { for (let i = 0; i < 9; i++) { const u = 0.05 + r() * 0.9; poplar(cg, u * w, l(u) * h + 6, 80 + r() * 60, '#5d5236', '#a58440'); } } }), 0, 0);
        return out;
    },
    fox_ground: () => {
        const W = 1600, H = 600, r = rng(9);
        const c = pixels(W, H, (u, v, x, y) => {
            const l = (0.05 + (fbm(u * 3, 1, 4, 3) - 0.5) * 0.08) * H, d = y - l; if (d < 0) return null;
            const n = fbm(u * 5, v * 4, 6, 5), path = Math.exp(-Math.pow((v - 0.3 - Math.sin(u * 5) * 0.05) * 9, 2));
            return [...mix(ramp(stops(0, '#f4c765', 0.35, '#d99a42', 1, '#74452c'), clamp(v * 0.95 + (n - 0.5) * 0.5)), hex('#f7dca0'), path * 0.45), clamp(d / 2)];
        });
        const g = c.getContext('2d'); g.lineCap = 'round';
        for (let i = 0; i < 3800; i++) { const x = r() * W, y = 34 + Math.pow(r(), 1.3) * H, s = 9 + y / H * 34; g.strokeStyle = ['#ffe08a', '#e8a848', '#a8662f', '#c98a3a'][(r() * 4) | 0]; g.globalAlpha = 0.5; g.lineWidth = 1 + y / H * 2; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 2, y - s * 0.6, x + (r() - 0.4) * s * 0.6, y - s); g.stroke(); }
        g.globalAlpha = 1;
        return painterly(c, { layers: [[14, 1, 0.45], [6, 0.8, 0.45]], seed: 4, jitter: 10, flow: 0.2, keep: 0.4 });
    },
    biz_towers: () => {
        // Башни из ящичков, уходящие в туман
        const W = 1600, H = 900, out = makeCanvas(W, H), g = out.getContext('2d'), r = rng(17);
        const row = (n, y0, var_, cw, col, fog, k) => {
            const c = makeCanvas(W, H), q = c.getContext('2d');
            for (let i = 0; i < n; i++) {
                const w = cw * (0.8 + r() * 0.6), x = (i + 0.5) / n * W + (r() - 0.5) * cw * 0.6 - w / 2, top = (y0 + (r() - 0.5) * var_) * H;
                q.fillStyle = lin(q, x, 0, x + w, 0, 0, col[1], 0.35, col[0], 1, col[2]); q.fillRect(x, top, w, H - top);
                q.fillStyle = col[1]; q.fillRect(x - 6, top - 10, w + 12, 14);
                const cols = Math.max(2, Math.round(w / 54)), dw = w / cols;
                for (let a = 0; a < cols; a++) for (let y = top + 12; y < H; y += 40) {
                    const open = r() < 0.07, lit = r();
                    q.fillStyle = lit > 0.75 ? col[1] : col[0]; q.globalAlpha = 0.65; q.fillRect(x + a * dw + 4, y, dw - 8, 32); q.globalAlpha = 1;
                    q.strokeStyle = col[2]; q.lineWidth = 2; q.strokeRect(x + a * dw + 4, y, dw - 8, 32);
                    q.fillStyle = '#ffd98a'; q.globalAlpha = 0.85 * k; q.beginPath(); q.arc(x + (a + 0.5) * dw, y + 17, 3.6, 0, 7); q.fill(); q.globalAlpha = 1;
                    if (open) glow(q, x + (a + 0.5) * dw, y + 8, 60, '#ffe08a', 0.85);
                }
            }
            q.globalCompositeOperation = 'source-atop'; q.fillStyle = lin(q, 0, y0 * H - 80, 0, H, 0, 'rgba(0,0,0,0)', 1, fog); q.fillRect(0, 0, W, H);
            g.drawImage(painterly(c, { layers: [[14, 1.2, 0.5], [7, 1, 0.45]], seed: n, jitter: 8, flow: 0.15, keep: 0.4 }), 0, 0);
        };
        row(13, 0.42, 0.5, 120, ['#24687a', '#3f93a0', '#164a5e'], 'rgba(110,190,180,.7)', 0.5);
        row(8, 0.6, 0.4, 170, ['#1c5262', '#3a8a8c', '#0d3345'], 'rgba(60,140,140,.6)', 0.9);
        return out;
    },
    king_columns: () => {
        const W = 1600, H = 900, c = makeCanvas(W, H), g = c.getContext('2d');
        for (const [x, s] of [[110, 1], [330, 0.72], [500, 0.5], [1100, 0.5], [1270, 0.72], [1490, 1]]) {
            const w = 96 * s, top = H * (0.5 - 0.5 * s) + 40, fade = 0.4 + s * 0.6;
            g.globalAlpha = 1; const col = s > 0.9 ? ['#f3cfa0', '#b06a72', '#5a2450'] : s > 0.6 ? ['#d99a86', '#94506a', '#571f4c'] : ['#b06a76', '#83405f', '#5a2450'];
            g.fillStyle = lin(g, x - w / 2, 0, x + w / 2, 0, 0, col[1], 0.25, col[0], 0.6, col[1], 1, col[2]);
            g.fillRect(x - w / 2, top, w, H - top);
            g.strokeStyle = col[2]; g.lineWidth = 3 * s; g.globalAlpha = 0.5; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(x + i * w / 5.5, top + 20 * s); g.lineTo(x + i * w / 5.5, H); g.stroke(); } g.globalAlpha = 1;
            for (const [yy, ww, hh] of [[top - 26 * s, 1.55, 24], [top - 4 * s, 1.25, 14], [top + 12 * s, 1.1, 8]]) { g.fillStyle = lin(g, x - w * ww / 2, 0, x + w * ww / 2, 0, 0, '#e0a24a', 0.3, '#ffe6a0', 1, '#7a3a4a'); g.fillRect(x - w * ww / 2, yy, w * ww, hh * s); }
            // Флаг
            g.fillStyle = lin(g, x, top, x, top + 330 * s, 0, '#d8374f', 1, '#6a1440'); g.beginPath(); g.moveTo(x - w * 0.36, top + 40 * s); g.lineTo(x + w * 0.36, top + 40 * s); g.lineTo(x + w * 0.36, top + 300 * s); g.lineTo(x, top + 250 * s); g.lineTo(x - w * 0.36, top + 300 * s); g.fill();
            g.fillStyle = '#ffd777'; g.beginPath(); const cy = top + 135 * s, q = 20 * s; g.moveTo(x - q, cy + q * 0.6); g.lineTo(x - q * 1.1, cy - q * 0.6); g.lineTo(x - q * 0.4, cy); g.lineTo(x, cy - q); g.lineTo(x + q * 0.4, cy); g.lineTo(x + q * 1.1, cy - q * 0.6); g.lineTo(x + q, cy + q * 0.6); g.fill();
            void fade;
        }
        g.globalCompositeOperation = 'source-atop'; g.fillStyle = lin(g, 0, 300, 0, H, 0, 'rgba(230,130,90,0)', 1, 'rgba(230,130,90,.55)'); g.fillRect(0, 0, W, H);
        return painterly(c, { layers: [[16, 1.3, 0.55], [8, 1, 0.45]], seed: 3, jitter: 9, flow: 0.2, keep: 0.35 });
    },
    clouds: () => { // три облака одной полосой, 3 × 512
        const out = makeCanvas(1536, 320), g = out.getContext('2d');
        for (let k = 0; k < 3; k++) {
            const r = rng(40 + k), balls = [];
            for (let i = 0; i < 17; i++) { const t = r() * 2 - 1; balls.push([256 + t * 170, 215 - (1 - t * t) * r() * 105, 28 + (1 - t * t) * 40 * (0.5 + r() * 0.6)]); }
            const c = pixels(512, 320, (u, v, x, y) => {
                let f = 0, hy = 0; const wob = (fbm(x / 42, y / 42, k * 9, 4) - 0.5) * 38;
                for (const [bx, by, br] of balls) { const d = 1 - Math.hypot(x - bx + wob, (y - by) * 1.12 + wob) / br; if (d > f) { f = d; hy = (y - by) / br; } }
                const a = smooth(0, 0.24, f) * (1 - smooth(212, 262, y + wob * 0.5)); if (a < 0.01) return null;
                return [...mix([255, 250, 240], [150, 150, 205], clamp(0.36 + hy * 0.5 + (y - 170) / 260)), a];
            });
            g.drawImage(painterly(c, { layers: [[16, 1.3, 0.5], [8, 1, 0.45]], seed: k + 2, jitter: 6 }), k * 512, 0);
        }
        return out;
    }
};

export const papers = {
    paper: () => { // бесшовная акварельная бумага для панелей
        const S = 512, per = (u, v, f, s) => { const a = fbm(u * f, v * f, s, 5), b = fbm((u - 1) * f, v * f, s, 5), c = fbm(u * f, (v - 1) * f, s, 5), d = fbm((u - 1) * f, (v - 1) * f, s, 5); const x = smooth(0, 1, u), y = smooth(0, 1, v); return lerp(lerp(a, b, x), lerp(c, d, x), y); };
        return pixels(S, S, (u, v, x, y) => { const n = per(u, v, 5, 3), g = noise3(x * 0.9, y * 0.9, 1) - 0.5; const c = mix(hex('#f4e3c0'), hex('#fffaea'), smooth(0.3, 0.68, n)); return [c[0] + g * 9, c[1] + g * 9, c[2] + g * 9]; });
    }
};
