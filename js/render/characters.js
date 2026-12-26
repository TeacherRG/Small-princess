// Персонажи: спрайтовые части тела + живая мимика (взгляд, моргание, эмоции) поверх.
import { spr } from '../core/assets.js';
const INK = '#33192f', { sin, cos, PI, max, min, abs } = Math;

const blinkAt = (t, seed) => { const k = (t * 0.26 + seed * 0.37) % 1; return k < 0.035 || (k > 0.07 && k < 0.095); };

// Глаза, брови и рот. o: gap, y, r, my (рот), mood, look
function face(g, t, { gap, y, r, my, mood = 'calm', lx = 0, ly = 0, seed = 0, brow = INK, mw = 6, mouth = true, iris = '#4a2a3a' }) {
    const blink = blinkAt(t, seed) && mood !== 'joy';
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (const s of [-1, 1]) {
        const x = s * gap;
        g.strokeStyle = INK; g.lineWidth = r * 0.34;
        if (mood === 'joy' || mood === 'sleepy' || blink) {
            g.beginPath();
            if (mood === 'joy') { g.moveTo(x - r * 0.95, y + r * 0.35); g.quadraticCurveTo(x, y - r * 1.05, x + r * 0.95, y + r * 0.35); } else { g.moveTo(x - r * 0.95, y); g.quadraticCurveTo(x, y + r * 0.75, x + r * 0.95, y); }
            g.stroke();
        } else {
            const big = mood === 'surprised' || mood === 'wary' ? 1.16 : 1, h = mood === 'think' ? 1.02 : 1.28;
            g.fillStyle = '#fffaf2'; g.beginPath(); g.ellipse(x, y, r * big, r * h * big, 0, 0, PI * 2); g.fill();
            g.lineWidth = r * 0.17; g.stroke();
            const px = x + lx * r * 0.32, py = y + ly * r * 0.35 + r * 0.05, pr = r * (mood === 'wary' ? 0.5 : 0.7);
            g.fillStyle = iris; g.beginPath(); g.ellipse(px, py, pr, pr * 1.2, 0, 0, PI * 2); g.fill();
            g.fillStyle = '#1a0a1c'; g.beginPath(); g.ellipse(px, py + pr * 0.08, pr * 0.62, pr * 0.8, 0, 0, PI * 2); g.fill();
            g.fillStyle = '#fff'; g.beginPath(); g.arc(px - pr * 0.36, py - pr * 0.5, pr * 0.36, 0, 7); g.arc(px + pr * 0.36, py + pr * 0.5, pr * 0.17, 0, 7); g.fill();
            g.strokeStyle = INK; g.lineWidth = r * 0.3; g.beginPath(); g.ellipse(x, y, r * big, r * h * big, 0, PI * 1.12, PI * 1.88); g.stroke();
        }
        // Брови передают половину эмоции
        const up = { surprised: -r * 0.7, happy: -r * 0.2, joy: -r * 0.35, wary: -r * 0.35, sad: -r * 0.1 }[mood] || 0;
        const inner = { sad: -r * 0.6, wary: -r * 0.5, think: s > 0 ? -r * 0.5 : r * 0.15, stern: r * 0.5 }[mood] || 0;
        const by = y - r * 1.95 + up;
        g.strokeStyle = brow; g.lineWidth = r * 0.32; g.beginPath(); g.moveTo(x - s * r * 0.85, by + inner); g.quadraticCurveTo(x, by - r * 0.32, x + s * r * 0.85, by + (inner ? r * 0.12 : r * 0.1)); g.stroke();
    }
    if (!mouth) return;
    g.strokeStyle = '#7a2438'; g.lineWidth = max(1.4, mw * 0.28); g.beginPath();
    if (mood === 'joy' || mood === 'talk') {
        const o = mood === 'talk' ? 0.35 + abs(sin(t * 11)) * 0.65 : 1;
        g.moveTo(-mw, my - 1); g.quadraticCurveTo(0, my + mw * 1.7 * o, mw, my - 1); g.quadraticCurveTo(0, my + mw * 0.2, -mw, my - 1); g.fillStyle = '#a8324a'; g.fill(); g.stroke();
    } else if (mood === 'surprised' || mood === 'wary') { g.ellipse(0, my + 1, mw * 0.38, mw * 0.5, 0, 0, PI * 2); g.fillStyle = '#a8324a'; g.fill(); g.stroke(); }
    else if (mood === 'sad') { g.moveTo(-mw * 0.75, my + 2.4); g.quadraticCurveTo(0, my - mw * 0.5, mw * 0.75, my + 2.4); g.stroke(); }
    else if (mood === 'think') { g.moveTo(-mw * 0.4, my + 1); g.lineTo(mw * 0.7, my); g.stroke(); }
    else { const k = mood === 'happy' ? 1 : 0.7; g.moveTo(-mw * k, my); g.quadraticCurveTo(0, my + mw * k, mw * k, my); g.stroke(); }
}

function scarf(g, t, wind, front) {
    const seg = (ph, len, w, c1, c2) => {
        const pts = []; for (let i = 0; i <= 8; i++) { const k = i / 8; pts.push([-9 - k * len, -91 + k * 15 * (1 - wind * 0.7) + sin(t * 4.2 + ph - k * 4) * 6.5 * k]); }
        const gr = g.createLinearGradient(-9, 0, -9 - len, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2);
        g.fillStyle = gr; g.strokeStyle = 'rgba(110,50,20,.65)'; g.lineWidth = 1.4; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y - w * (0.8 + i * 0.05)) : g.moveTo(x, y - w))); [...pts].reverse().forEach(([x, y], i) => g.lineTo(x, y + w * (1.2 - i * 0.05))); g.closePath(); g.fill(); g.stroke();
    };
    if (!front) { seg(0.7, 36 + wind * 14, 4, '#d98a2a', '#e8a840'); seg(0, 48 + wind * 18, 4.6, '#f0ae36', '#ffd86a'); return; }
    const gr = g.createLinearGradient(0, -98, 0, -84); gr.addColorStop(0, '#ffe083'); gr.addColorStop(1, '#dd8f2c');
    g.fillStyle = gr; g.strokeStyle = 'rgba(110,50,20,.7)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, -90, 18, 7.5, 0, 0, PI * 2); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(160,80,20,.45)'; g.lineWidth = 1.2; g.beginPath(); g.ellipse(0, -93, 14, 4, 0, 0.2, PI - 0.2); g.stroke();
}

// who: 'rahel' | 'prince'. Точка (x, y) — между ступнями, рост ≈ 172 единицы.
export function drawChild(g, who, x, y, s, p = {}) {
    const { t = 0, move = 0, phase = 0, dir = 1, mood = 'calm', armL = null, armR = null, item = null, lx = 0.25, ly = 0, wind = move, sit = 0, tilt = 0, hop = 0, shadow = true } = p;
    const seed = who === 'rahel' ? 1 : 2, br = sin(t * 2.1 + seed), st = sin(phase);
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    if (shadow) { g.fillStyle = 'rgba(30,10,50,.24)'; g.beginPath(); g.ellipse(0, 1, 27 - hop * 0.12, 6 - hop * 0.03, 0, 0, 7); g.fill(); }
    g.translate(0, -hop - abs(cos(phase)) * 4 * move + sit * 24);
    const head = () => { g.translate(0, -88 + br * 0.8); g.rotate(tilt + sin(t * 1.3 + seed) * 0.025 + st * 0.03 * move); };
    scarf(g, t + seed, wind, false);
    g.save(); head(); spr(g, who + '_hairback', 0, sin(t * 2 + 1) * 0.6, sin(t * 1.7) * 0.015 - 0.05 * move); g.restore();
    const swing = st * 0.62 * move;
    const la = armL === null ? 0.22 - swing + br * 0.03 : armL, ra = armR === null ? -0.22 + swing - br * 0.03 : armR;
    spr(g, who + '_arm', -17, -82, la);
    if (sit) { spr(g, who + '_leg', -9, -42, -1.15); spr(g, who + '_leg', 9, -42, -1.35); } else { spr(g, who + '_leg', -9, -41, st * 0.55 * move); spr(g, who + '_leg', 9, -41, -st * 0.55 * move); }
    spr(g, who + '_body', 0, -40, st * 0.02 * move, 1, 1 + br * 0.008);
    scarf(g, t + seed, wind, true);
    if (item) { g.save(); g.translate(17, -82); g.rotate(ra); spr(g, item.name, 0, 46, item.rot ?? -ra, item.s ?? 0.8); g.restore(); }
    spr(g, who + '_arm', 17, -82, ra);
    g.save(); head(); spr(g, who + '_head', 0, 0); face(g, t, { gap: 13.5, y: -31, r: 6.3, my: -13, mood, lx, ly, seed, brow: who === 'rahel' ? '#4a2020' : '#a5642a', mw: 5.4, iris: who === 'rahel' ? '#5a3320' : '#2f6a8a' }); spr(g, who + '_hairfront', 0, 0); g.restore();
    g.restore();
}

// Лис. mood: wary | curious | sad | playful | calm | joy | sleepy; g1..: жесты обряда
export function drawFox(g, x, y, s, p = {}) {
    const { t = 0, mood = 'calm', dir = 1, gest = null, gk = 0, hop = 0, lx = -0.5 } = p, k = gest ? sin(min(1, gk) * PI) : 0;
    const M = { wary: { ear: 1.0, tail: 0.5, tw: 9, ta: 0.03, head: 0.04, hy: 9 }, curious: { ear: -0.1, tail: -0.1, tw: 2.4, ta: 0.12, head: -0.2, hy: -3 }, sad: { ear: 1.25, tail: 0.85, tw: 1, ta: 0.03, head: 0.13, hy: 11 }, playful: { ear: 0, tail: -0.25, tw: 9, ta: 0.35, head: 0.08, hy: 0 }, joy: { ear: 0.05, tail: -0.2, tw: 7, ta: 0.28, head: -0.06, hy: -2 }, sleepy: { ear: 0.5, tail: 0.3, tw: 1, ta: 0.04, head: 0.1, hy: 8 }, calm: { ear: 0.12, tail: 0.05, tw: 1.8, ta: 0.1, head: 0, hy: 0 } }[mood];
    const br = sin(t * 2.4), jump = mood === 'playful' ? abs(sin(t * 5)) * 11 : hop, shake = mood === 'wary' ? sin(t * 38) * 0.6 : 0;
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    g.fillStyle = 'rgba(50,15,30,.26)'; g.beginPath(); g.ellipse(10, 2, 48 - jump * 0.6, 8, 0, 0, 7); g.fill();
    g.translate(shake, -jump);
    if (gest === 'bow') { g.translate(0, k * 8); g.rotate(-k * 0.16); }
    spr(g, 'fox_tail', 22, -12, M.tail + sin(t * M.tw) * M.ta + (gest === 'tail' ? sin(gk * PI * 6) * 0.6 : 0));
    spr(g, 'fox_body', 0, 0, 0, 1, 1 + br * 0.012 - (gest === 'bow' ? k * 0.12 : 0));
    if (gest === 'paw') spr(g, 'fox_paw', -11, -42, 0.3 + k * 1.9);
    g.save(); g.translate(0, -84 + M.hy + br * 0.8 + (gest === 'bow' ? k * 18 : 0)); g.rotate(M.head + sin(t * 1.2) * 0.03 + (gest === 'bow' ? k * 0.3 : 0));
    const e = M.ear + (gest === 'ears' ? sin(gk * PI * 5) * 0.7 : 0) + (blinkAt(t * 1.7, 4) ? 0.25 : 0);
    spr(g, 'fox_ear', -27, -42, -0.28 - e * 0.75); spr(g, 'fox_ear', 27, -42, 0.28 + e * 0.75);
    spr(g, 'fox_head', 0, 0);
    face(g, t, { gap: 19, y: -27, r: 6.6, my: 4, mood: { playful: 'joy', curious: 'surprised', calm: 'happy' }[mood] || mood, lx, ly: mood === 'sad' ? 0.6 : 0, seed: 4, brow: '#7a2f1c', mw: 4.4, iris: '#8a4a1a', mouth: mood !== 'curious' });
    g.restore(); g.restore();
}

export function drawKing(g, x, y, s, p = {}) {
    const { t = 0, mood = 'calm', lx = -0.4, point = 0 } = p, br = sin(t * 1.8), hop = mood === 'joy' ? abs(sin(t * 6)) * 5 : 0;
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(30,5,40,.3)'; g.beginPath(); g.ellipse(0, 4, 96, 12, 0, 0, 7); g.fill();
    spr(g, 'king_throne', 0, 0);
    g.translate(0, -12 - hop);
    spr(g, 'king_arm', -50, -92, 0.25 - (mood === 'joy' ? sin(t * 6) * 0.12 : 0), 0.0001);
    spr(g, 'king_body', 0, 0, 0, 1, 1 + br * 0.007);
    g.save(); g.translate(0, -124 + br); g.rotate(sin(t * 0.9) * 0.03 + (mood === 'think' ? 0.09 : 0)); spr(g, 'king_head', 0, 0);
    face(g, t, { gap: 12, y: -34, r: 5.2, my: -3, mood, lx, seed: 7, brow: '#efe8dc', mw: 5, iris: '#4a5a8a', mouth: mood === 'joy' || mood === 'talk' || mood === 'surprised' });
    spr(g, 'king_crown', 0, -56 - (mood === 'surprised' ? 7 : 0) - hop * 0.5, sin(t * 1.1) * 0.03); g.restore();
    spr(g, 'king_arm', 56, -88, 0.62 - point * 0.3 + sin(t * 1.5) * 0.03);
    g.restore();
}

export function drawLamper(g, x, y, s, p = {}) {
    const { t = 0, mood = 'calm', reach = 0, dir = 1, tap = 0 } = p, br = sin(t * 2);
    g.save(); g.translate(x, y); g.scale(s * dir, s);
    g.fillStyle = 'rgba(20,10,50,.28)'; g.beginPath(); g.ellipse(0, 1, 34, 7, 0, 0, 7); g.fill();
    spr(g, 'lamper_leg', -12, -46, 0); spr(g, 'lamper_leg', 12, -46, tap * -0.2);
    spr(g, 'lamper_arm', -23, -140, 0.18 + br * 0.03);
    spr(g, 'lamper_body', 0, -46, 0, 1, 1 + br * 0.008);
    g.save(); g.translate(0, -148 + br); g.rotate(sin(t * 1.2) * 0.03 - reach * 0.1);
    // Платок
    g.fillStyle = '#d8483f'; g.strokeStyle = '#5a1024'; g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 5, 17, 6.5, 0, 0, 7); g.fill(); g.stroke();
    spr(g, 'lamper_head', 0, 0); face(g, t, { gap: 11, y: -31, r: 4.8, my: 0, mood, lx: 0.4, ly: reach ? -0.5 : 0, seed: 9, brow: '#a5532a', mw: 4, iris: '#3a5a4a', mouth: mood === 'joy' || mood === 'talk' }); g.restore();
    // Шест с фитилём в поднятой руке
    g.save(); g.translate(23, -140); g.rotate(-0.35 - reach * 1.75); g.translate(0, 48); g.rotate(0.35 + reach * 1.75 + 0.28 - reach * 0.12);
    g.strokeStyle = '#3a1a24'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 34); g.lineTo(0, -92); g.stroke(); g.strokeStyle = '#a8683c'; g.lineWidth = 3.4; g.stroke();
    const fl = 1 + sin(t * 17) * 0.14; g.fillStyle = 'rgba(255,170,60,.4)'; g.beginPath(); g.arc(0, -98, 13 * fl, 0, 7); g.fill(); g.fillStyle = '#ffdf7a'; g.beginPath(); g.ellipse(0, -99, 3.6, 7 * fl, 0, 0, 7); g.fill();
    g.restore();
    spr(g, 'lamper_arm', 23, -140, -0.35 - reach * 1.75);
    g.restore();
}

export function drawBiz(g, x, y, s, p = {}) {
    const { t = 0, mood = 'calm', write = 1, lx = 0 } = p, br = sin(t * 2);
    g.save(); g.translate(x, y); g.scale(s, s);
    g.fillStyle = 'rgba(5,20,40,.35)'; g.beginPath(); g.ellipse(0, 86, 140, 13, 0, 0, 7); g.fill();
    g.save(); g.translate(0, 4 + br * 0.8); spr(g, 'biz_body', 0, 0);
    g.save(); g.translate(0, -110); g.rotate(sin(t * 1.1) * 0.03 + (mood === 'think' ? -0.07 : 0)); spr(g, 'biz_head', 0, 0);
    face(g, t, { gap: 15, y: -34, r: 5.6, my: -2, mood, lx, ly: write && mood === 'calm' ? 0.7 : -0.2, seed: 11, brow: '#4a2a30', mw: 5, iris: '#4a3a2a', mouth: mood !== 'calm' }); spr(g, 'biz_glasses', 0, -33); g.restore();
    spr(g, 'biz_arm', -52, -90, 0.35 + br * 0.02); spr(g, 'biz_arm', 52, -90, -0.42 - (write ? sin(t * 8) * 0.05 : mood === 'joy' ? 2 + sin(t * 9) * 0.25 : 0)); g.restore();
    spr(g, 'biz_desk', 0, 0); spr(g, 'ledger', 4, -22, 0, 0.9, 0.62); spr(g, 'bill', -96, -14, -0.2, 0.7, 0.45); spr(g, 'coin', 92, -14, 0, 0.6); spr(g, 'coin', 104, -20, 0, 0.6);
    g.restore();
}

// Роза: stage 0..4, wilt 0..1
export function drawRose(g, x, y, s, p = {}) {
    const { t = 0, stage = 3, wilt = 0, mood = 'happy', dome = 0, wind = 0, face: hasFace = true } = p, H = 26 + stage * 13;
    const bend = sin(t * 1.4) * 3 + wilt * 20 + wind * (14 + sin(t * 13) * 6), hx = bend, hy = -H + wilt * H * 0.3;
    g.save(); g.translate(x, y); g.scale(s, s);
    for (const [c, w] of [['#1d4a3a', 7.5], [wilt > 0.6 ? '#8a8a4a' : '#5fae5a', 4.6]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 2); g.quadraticCurveTo(-3, -H * 0.55, hx, hy); g.stroke(); }
    const lf = 0.55 + stage * 0.09, dr = wilt * 0.8 + sin(t * 1.6) * 0.05;
    spr(g, 'rose_leaf', -1, -H * 0.3, dr, lf); spr(g, 'rose_leaf', -1, -H * 0.45, -dr, -lf, lf); if (stage > 1.5) spr(g, 'rose_leaf', 0, -H * 0.66, dr - 0.2, lf * 0.8);
    g.save(); g.translate(hx, hy); g.rotate(bend * 0.022 + wilt * 0.5);
    if (stage < 1) spr(g, 'rose_bud', 0, 3, 0, 0.35 + stage * 0.45);
    else if (stage < 2) spr(g, 'rose_bud', 0, 4, 0, 0.8 + (stage - 1) * 0.5);
    else if (stage < 3) spr(g, 'rose_half', 0, 4, 0, 0.85 + (stage - 2) * 0.35);
    else spr(g, 'rose_bloom', 0, 8, 0, 0.74 + min(1.5, stage - 3) * 0.2 + sin(t * 2) * 0.01);
    if (hasFace && stage >= 2) { const q = stage < 3 ? 0.62 : 0.8 + min(1.5, stage - 3) * 0.18; g.translate(0, stage < 3 ? -17 : -19); g.scale(q, q); face(g, t, { gap: 8.5, y: -4, r: 3.7, my: 5, mood: wilt > 0.5 ? 'sad' : mood, seed: 3, brow: '#7a0f34', mw: 3.6, iris: '#4a7a3a' }); }
    g.restore();
    if (dome > 0) { g.globalAlpha *= dome; spr(g, 'dome', 0, 3 - (1 - dome) * 46, 0, 1.02, 1.02 + max(0, H - 62) * 0.014); }
    g.restore();
}

export function drawBird(g, x, y, s, t, seed = 0) {
    const w = sin(t * 7 + seed * 1.7), b = sin(t * 7 + seed * 1.7 - 0.8) * 3;
    g.save(); g.translate(x, y + b); g.scale(s, s); spr(g, 'birdwing', 3, -2, 0.25, 0.85, w * 0.9); spr(g, 'birdbody', 0, 0); spr(g, 'birdwing', -2, 0, -0.1, 1, w); g.restore();
}
export function drawButterfly(g, x, y, s, t, seed = 0) {
    const k = 0.35 + abs(sin(t * 9 + seed)) * 0.65; g.save(); g.translate(x, y); g.rotate(sin(t * 1.3 + seed) * 0.3); g.scale(s, s); spr(g, 'butterwing', 0, 0, -0.1, k, 1); spr(g, 'butterwing', 0, 0, 0.1, -k, 1); g.strokeStyle = '#3a1a2a'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -8); g.lineTo(0, 11); g.stroke(); g.restore();
}
// Портрет для диалогов и сборки картинок
export function drawPortrait(g, who, size, t = 0, mood = 'happy') {
    g.save(); g.translate(size / 2, 0); const k = size / 100;
    if (who === 'rahel' || who === 'prince') drawChild(g, who, 0, 172 * k, k * 0.96, { t, mood, wind: 0, shadow: false });
    else if (who === 'fox') drawFox(g, 0, 148 * k, k * 0.92, { t, mood: mood === 'talk' ? 'joy' : mood === 'happy' ? 'calm' : mood, lx: 0 });
    else if (who === 'king') drawKing(g, 0, 202 * k, k * 0.86, { t, mood });
    else if (who === 'lamplighter') drawLamper(g, 0, 206 * k, k * 0.88, { t, mood });
    else if (who === 'businessman') drawBiz(g, 0, 150 * k, k * 0.78, { t, mood, write: 0 });
    else drawRose(g, 0, 146 * k, k * 1.12, { t, stage: 4, mood });
    g.restore();
}
