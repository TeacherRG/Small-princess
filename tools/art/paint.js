// Живописный движок для запекания ассетов (работает только при сборке, в игру не попадает).
export function rng(seed) {
    let s = seed >>> 0;
    return () => {
        s = (s + 0x6D2B79F5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function hash3(x, y, z) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 ^ 0x5bd1e995);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
const fade = t => t * t * (3 - 2 * t);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const smooth = (a, b, v) => fade(clamp((v - a) / (b - a)));

export function noise3(x, y, z = 0) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const u = fade(x - xi), v = fade(y - yi), w = fade(z - zi);
    const f = (a, b, c) => hash3(xi + a, yi + b, zi + c);
    return lerp(
        lerp(lerp(f(0, 0, 0), f(1, 0, 0), u), lerp(f(0, 1, 0), f(1, 1, 0), u), v),
        lerp(lerp(f(0, 0, 1), f(1, 0, 1), u), lerp(f(0, 1, 1), f(1, 1, 1), u), v), w);
}
export function fbm(x, y, z = 0, oct = 5) {
    let s = 0, a = 0.5, n = 0;
    for (let i = 0; i < oct; i++) { s += a * noise3(x, y, z + i * 7.3); n += a; a *= 0.5; x *= 2.03; y *= 2.03; z *= 2.03; }
    return s / n;
}

export const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export function ramp(stops, t) {
    if (t <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
        if (t <= stops[i][0]) return mix(stops[i - 1][1], stops[i][1], fade((t - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0])));
    }
    return stops[stops.length - 1][1];
}
export const stops = (...a) => { const r = []; for (let i = 0; i < a.length; i += 2) r.push([a[i], hex(a[i + 1])]); return r; };

export function makeCanvas(w, h) {
    const c = document.createElement('canvas');
    c.width = Math.round(w); c.height = Math.round(h);
    return c;
}

// Попиксельная картина: fn(u, v, x, y) -> [r, g, b, a0..1]
export function pixels(w, h, fn) {
    const c = makeCanvas(w, h), g = c.getContext('2d');
    const im = g.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const p = fn(x / w, y / h, x, y);
        if (!p) continue;
        const i = (y * w + x) * 4;
        d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = (p[3] === undefined ? 1 : p[3]) * 255;
    }
    g.putImageData(im, 0, 0);
    return c;
}

function bristle(size, r) {
    // Кисть-штамп: продольные щетинки с мягкими концами
    const w = size * 3, h = size;
    const lines = Array.from({ length: h }, () => 0.35 + r() * 0.65);
    const off = Array.from({ length: h }, () => r() * 0.18);
    return pixels(w, h, (u, v, x, y) => {
        const e = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(v - 0.5) * 2, 2.6)));
        const a = smooth(off[y], off[y] + 0.12, u) * (1 - smooth(0.72 - off[y], 1 - off[y] * 0.6, u));
        return [255, 255, 255, a * e * lines[y]];
    });
}

// Перекладываем изображение мазками, идущими вдоль форм (по нормали к градиенту яркости)
export function painterly(src, { layers = [[26, 1.2, 0.75], [13, 1.1, 0.7], [6, 0.8, 0.6]], jitter = 9, seed = 1, flow = 0.5, keep = 0 } = {}) {
    const w = src.width, h = src.height, r = rng(seed);
    const out = makeCanvas(w, h), g = out.getContext('2d');
    g.drawImage(src, 0, 0);
    const sd = src.getContext('2d').getImageData(0, 0, w, h).data;
    for (const [size, density, alpha] of layers) {
        const bl = makeCanvas(w, h), bg = bl.getContext('2d');
        bg.filter = `blur(${Math.max(0.6, size * 0.28)}px)`; bg.drawImage(src, 0, 0);
        const d = bg.getImageData(0, 0, w, h).data;
        const lum = (x, y) => { const i = (clamp(y | 0, 0, h - 1) * w + clamp(x | 0, 0, w - 1)) * 4; return d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11 + d[i + 3] * 0.4; };
        const brushes = Array.from({ length: 5 }, () => bristle(Math.max(4, Math.round(size)), r));
        const tint = makeCanvas(size * 3 + 4, size + 4), tg = tint.getContext('2d');
        const n = Math.round((w * h) / (size * size * 1.7) * density);
        for (let i = 0; i < n; i++) {
            const x = r() * w, y = r() * h, k = ((y | 0) * w + (x | 0)) * 4;
            if (sd[k + 3] < 40) continue;
            const e = size * 0.5;
            const gx = lum(x + e, y) - lum(x - e, y), gy = lum(x, y + e) - lum(x, y - e);
            const m = Math.hypot(gx, gy);
            const fa = fbm(x / 260, y / 260, seed, 2) * Math.PI * 4;
            const ga = Math.atan2(gx, -gy);
            const t = clamp(m / 14) * (1 - flow * 0.4);
            const ang = Math.atan2(Math.sin(ga) * t + Math.sin(fa) * (1 - t) * flow, Math.cos(ga) * t + Math.cos(fa) * (1 - t));
            const al = d[k + 3] / 255 || 1, j = (r() - 0.5) * 2 * jitter, jw = (r() - 0.5) * jitter * 0.7;
            const s = 0.7 + r() * 0.6, L = 0.6 + r() * (m > 18 ? 0.35 : 0.8);
            tg.globalCompositeOperation = 'source-over';
            tg.clearRect(0, 0, tint.width, tint.height);
            tg.drawImage(brushes[i % 5], 2, 2);
            tg.globalCompositeOperation = 'source-in';
            tg.fillStyle = `rgb(${clamp(d[k] + j + jw, 0, 255) | 0},${clamp(d[k + 1] + j, 0, 255) | 0},${clamp(d[k + 2] + j - jw, 0, 255) | 0})`;
            tg.fillRect(0, 0, tint.width, tint.height);
            g.globalAlpha = alpha * al;
            g.setTransform(Math.cos(ang) * s * L, Math.sin(ang) * s * L, -Math.sin(ang) * s, Math.cos(ang) * s, x, y);
            g.drawImage(tint, -tint.width / 2, -tint.height / 2);
        }
        g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    }
    // Край формы — строго по исходной маске, детали возвращаем на keep
    if (keep > 0) { g.globalAlpha = keep; g.drawImage(src, 0, 0); g.globalAlpha = 1; }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-over';
    return out;
}

// Гладкий замкнутый контур через точки. Точка с третьим элементом 1 — острый угол.
export function blob(pts, closed = true) {
    const p = new Path2D(), n = pts.length;
    const at = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    p.moveTo(pts[0][0], pts[0][1]);
    const cnt = closed ? n : n - 1, k = 1 / 6;
    for (let i = 0; i < cnt; i++) {
        const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
        const bs = b[2] ? 0 : k, cs = c[2] ? 0 : k;
        p.bezierCurveTo(b[0] + (c[0] - a[0]) * bs, b[1] + (c[1] - a[1]) * bs, c[0] - (d[0] - b[0]) * cs, c[1] - (d[1] - b[1]) * cs, c[0], c[1]);
    }
    if (closed) p.closePath();
    return p;
}
export function ell(x, y, rx, ry = rx, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); return p; }

function rgba(c, a) { if (c[0] !== '#') return c; const [r, g, b] = hex(c); return `rgba(${r},${g},${b},${a})`; }
export function lin(g, x0, y0, x1, y1, ...s) { const gr = g.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < s.length; i += 2) gr.addColorStop(s[i], s[i + 1]); return gr; }
export function rad(g, x, y, r, ...s) { const gr = g.createRadialGradient(x, y, 0, x, y, r); for (let i = 0; i < s.length; i += 2) gr.addColorStop(s[i], s[i + 1]); return gr; }

// Объёмная форма: заливка + мягкая тень справа-снизу + свет слева-сверху + контровой блик + чернильный контур
export function form(g, path, o) {
    const { fill, shade = '#2a1a4a', light = '#fff3cf', rim = null, d = 10, sa = 0.55, la = 0.45, line = '#2b1b33', lw = 1.6, inside = null } = o;
    g.save();
    g.fillStyle = fill; g.fill(path);
    g.clip(path);
    const inv = (dx, dy, color, blur) => {
        const big = new Path2D(); big.rect(-3000, -3000, 6000, 6000);
        const m = new DOMMatrix().translate(dx, dy); big.addPath(path, m);
        g.save(); g.filter = `blur(${blur * SC}px)`; g.fillStyle = color; g.fill(big, 'evenodd'); g.restore();
    };
    if (inside) { inside(g); }
    if (sa) inv(-d * 0.7, -d * 0.8, rgba(shade, sa), d * 0.55);
    if (la) inv(d * 0.35, d * 0.45, rgba(light, la), d * 0.3);
    if (rim) inv(-d * 0.16, d * 0.02, rgba(rim, 0.75), d * 0.12);
    g.restore();
    if (lw) { g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = rgba(line, 0.72); g.lineWidth = lw; g.stroke(path); g.restore(); }
}
let SC = 1;
export function setScale(s) { SC = s; }

export function glow(g, x, y, r, color, a = 1) {
    const [R, G, B] = hex(color);
    g.save(); g.globalCompositeOperation = 'screen';
    g.fillStyle = rad(g, x, y, r, 0, `rgba(${R},${G},${B},${a})`, 0.25, `rgba(${R},${G},${B},${a * 0.45})`, 1, `rgba(${R},${G},${B},0)`);
    g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
export function starShape(x, y, r, inner = 0.5, n = 5, rot = -Math.PI / 2) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * inner : r; pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
    return blob(pts);
}
export function speckle(g, w, h, n, colors, r, sz = [0.6, 2.2], ymax = 1) {
    for (let i = 0; i < n; i++) {
        const x = r() * w, y = r() * h * ymax, s = sz[0] + Math.pow(r(), 4) * (sz[1] - sz[0]);
        g.globalAlpha = 0.35 + r() * 0.65; g.fillStyle = colors[(r() * colors.length) | 0];
        g.beginPath(); g.arc(x, y, s, 0, 7); g.fill();
        if (s > sz[1] * 0.6) glow(g, x, y, s * 7, '#ffe9b8', 0.5);
    }
    g.globalAlpha = 1;
}
