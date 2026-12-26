import { form, blob, ell, lin, rad, glow, starShape, rng } from './paint.js';
export const props = {};
const add = (name, w, h, px, py, draw) => { props[name] = { w, h, px, py, draw }; };
const GREEN = { fill: '#5fae5a', shade: '#12405a', light: '#e8ffb0', line: '#1d4a3a', lw: 1.4, d: 7, sa: 0.55, la: 0.5 };
const GOLDM = { fill: '#f4bd48', shade: '#7a2a2a', light: '#fffce0', line: '#6a3018', lw: 1.5, d: 7, sa: 0.55, la: 0.6 };
const ROSE = { fill: '#e83e5c', shade: '#5a0a4a', light: '#ffc0b8', line: '#6a0f38', lw: 1.3, d: 8, sa: 0.55, la: 0.55 };
const curve = (g, c, lw, ...p) => { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) g.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); g.stroke(); };

// ---------- Роза ----------
add('rose_leaf', 50, 34, 4, 24, g => { form(g, blob([[0, 0, 1], [12, -14], [28, -18], [42, -12, 1], [32, 0], [16, 5]]), GREEN); curve(g, '#2a7a4a', 1.4, 2, 0, 20, -10, 38, -12); });
add('rose_bud', 40, 50, 20, 42, g => {
    form(g, blob([[0, -37, 1], [10, -26], [12, -10], [0, 0], [-12, -10], [-10, -26]]), ROSE); curve(g, '#8a1040', 1.4, 0, -34, 7, -20, 0, -8);
    form(g, blob([[0, 4], [12, -4], [14, -20, 1], [5, -10], [0, -20, 1], [-5, -10], [-14, -20, 1], [-12, -4]]), GREEN);
});
add('rose_half', 60, 62, 30, 52, g => {
    form(g, blob([[0, -46], [16, -42], [24, -26], [18, -8], [0, 0], [-18, -8], [-24, -26], [-16, -42]]), { ...ROSE, fill: '#c62a52' });
    form(g, blob([[-24, -30, 1], [-10, -24], [0, -2], [-16, -6], [-24, -16]]), ROSE); form(g, blob([[24, -30, 1], [10, -24], [0, -2], [16, -6], [24, -16]]), ROSE);
    curve(g, '#7a0a3a', 1.6, -10, -36, 0, -46, 9, -36, 0, -26, -4, -34);
    form(g, blob([[0, 5], [14, -3], [18, -14, 1], [6, -6], [0, -12, 1], [-6, -6], [-18, -14, 1], [-14, -3]]), GREEN);
});
add('rose_bloom', 104, 96, 52, 78, g => {
    const pet = (x, y, rx, ry, rot, f) => { g.save(); g.translate(x, y); g.rotate(rot); form(g, blob([[0, -ry], [rx * 0.8, -ry * 0.72], [rx, 0], [rx * 0.6, ry * 0.8], [0, ry], [-rx * 0.6, ry * 0.8], [-rx, 0], [-rx * 0.8, -ry * 0.72]]), { ...ROSE, fill: f }); g.restore(); };
    pet(-26, -42, 20, 24, -0.5, '#c42a52'); pet(26, -42, 20, 24, 0.5, '#c42a52'); pet(0, -56, 24, 18, 0, '#cc2e55');
    pet(-24, -20, 20, 19, 0.5, '#dc3858'); pet(24, -20, 20, 19, -0.5, '#dc3858'); pet(0, -10, 24, 16, 0, '#e4425e');
    form(g, ell(0, -34, 27, 25), { ...ROSE, fill: '#f0566c', d: 12 });
    curve(g, '#8a1040', 1.8, -17, -46, -4, -60, 13, -52, 24, -44, 20, -34); curve(g, '#a81a48', 1.5, -9, -48, 2, -54, 10, -47);
    form(g, blob([[0, 10], [12, 4], [22, 6, 1], [10, -1], [-10, -1], [-22, 6, 1], [-12, 4]]), GREEN);
});
// ---------- Ростки ----------
const BAO = { fill: '#8a5238', shade: '#2a0f34', light: '#ffce9a', line: '#381426', lw: 1.6, d: 7 };
const crown = (g, cx, cy, r, s) => { const R = rng(s); for (let i = 0; i < 9; i++) { const a = i / 9 * 7, k = 0.55 + R() * 0.3; form(g, ell(cx + Math.cos(a) * r * k, cy + Math.sin(a) * r * k * 0.6, r * 0.42, r * 0.34), { ...GREEN, fill: ['#7a9a3a', '#5f8a3a', '#97a844'][i % 3], line: '#2f3a22', d: r * 0.2 }); } };
add('bao_1', 54, 56, 27, 50, g => {
    form(g, blob([[-6, 3], [-7, -10], [-3, -24], [3, -24], [7, -10], [6, 3]]), { ...BAO, fill: '#b8604a' });
    for (const s of [-1, 1]) form(g, blob([[0, -20, 1], [s * 9, -34], [s * 21, -34], [s * 22, -23], [s * 11, -17]]), { ...GREEN, fill: '#a85a3e', light: '#ffd79a', shade: '#4a0f3a', line: '#4a1a2a' });
    form(g, ell(0, -31, 7, 9), { ...GREEN, fill: '#c2703f', light: '#ffd79a', shade: '#4a0f3a', line: '#4a1a2a' });
});
add('bao_2', 84, 96, 42, 88, g => {
    form(g, blob([[-15, 5], [-13, -16], [-11, -42], [-24, -56], [-19, -60], [-5, -50], [0, -66], [6, -50], [19, -61], [24, -56], [11, -42], [13, -16], [15, 5]]), BAO);
    curve(g, '#4a1f2c', 1.5, -4, 0, -6, -20, -3, -40); curve(g, '#4a1f2c', 1.5, 5, 0, 7, -18, 4, -36);
    crown(g, -24, -64, 16, 1); crown(g, 24, -65, 16, 2); crown(g, 0, -74, 17, 3);
});
add('bao_3', 150, 170, 75, 158, g => {
    form(g, blob([[-44, 12], [-30, 2], [-27, -26], [-24, -72], [-50, -100], [-42, -106], [-16, -88], [-14, -118], [-4, -118], [0, -92], [12, -122], [20, -118], [16, -88], [44, -108], [51, -101], [24, -72], [27, -26], [30, 2], [44, 12]]), { ...BAO, d: 13 });
    for (const x of [-14, -4, 8, 17]) curve(g, '#4a1f2c', 2, x, 4, x * 1.2, -30, x * 0.7, -68);
    crown(g, -46, -110, 25, 4); crown(g, 46, -111, 25, 5); crown(g, -12, -128, 27, 6); crown(g, 20, -130, 24, 7);
});
add('sprout', 44, 56, 22, 50, g => {
    curve(g, '#2a6a4a', 5, 0, 2, 2, -14, 0, -26); curve(g, '#7ccf6a', 2.6, 0, 2, 2, -14, 0, -26);
    for (const s of [-1, 1]) form(g, blob([[0, -8, 1], [s * 8, -21], [s * 19, -31, 1], [s * 17, -14], [s * 8, -6]]), { ...GREEN, fill: '#8ee06a' });
    form(g, blob([[0, -43, 1], [6, -34], [5, -26], [0, -23], [-5, -26], [-6, -34]]), { ...ROSE, fill: '#ff9ad0' });
});
function flower(name, petals, col, core, rx, ry) { add(name, 54, 78, 27, 72, g => {
    curve(g, '#2a6a4a', 5, 0, 2, 4, -22, 0, -44); curve(g, '#7ccf6a', 2.6, 0, 2, 4, -22, 0, -44);
    form(g, blob([[1, -10, 1], [12, -22], [20, -24, 1], [15, -10]]), GREEN); form(g, blob([[1, -14, 1], [-10, -24], [-19, -24, 1], [-13, -12]]), GREEN);
    for (let i = 0; i < petals; i++) { g.save(); g.translate(0, -48); g.rotate(i / petals * Math.PI * 2); form(g, ell(0, -ry, rx, ry), { ...ROSE, ...col, d: 5 }); g.restore(); }
    form(g, ell(0, -48, 6), { ...GOLDM, fill: core, d: 4 });
}); }
flower('flower_1', 9, { fill: '#fffaf0', shade: '#7a7ac0', line: '#7a6a9a' }, '#ffc93a', 5, 9.5);
flower('flower_2', 6, { fill: '#ff9ac0', shade: '#7a1a6a', line: '#8a2a5a' }, '#ffe07a', 7, 9.5);
flower('flower_3', 5, { fill: '#8ab8ff', shade: '#2a2a8a', line: '#2a3a7a' }, '#fff0a0', 8, 9.5);
add('grass', 50, 34, 25, 30, g => { const r = rng(4); for (let i = 0; i < 13; i++) { const x = -18 + i * 3; curve(g, ['#3f8a4e', '#7cc060', '#b4d870'][i % 3], 2.6, x, 3, x + (r() - 0.5) * 6, -10, x + (r() - 0.5) * 20, -14 - r() * 14); } });
add('volcano', 90, 66, 45, 58, g => {
    form(g, blob([[-40, 6], [-26, -14], [-15, -42], [-9, -46], [9, -46], [15, -42], [26, -14], [40, 6]]), { ...BAO, fill: lin(g, 0, -46, 0, 6, 0, '#a85a4a', 1, '#7a4a4a'), d: 11 });
    form(g, ell(0, -45, 11, 4), { fill: '#ff9a3a', shade: '#5a0a1a', light: '#ffff9a', d: 4, line: '#3a0a1a' }); curve(g, '#ffb04a', 2.4, 6, -42, 12, -28, 9, -18);
});
add('soot', 60, 40, 30, 28, g => { const r = rng(9); for (let i = 0; i < 12; i++) form(g, ell((r() - 0.5) * 40, (r() - 0.5) * 16 - 4, 6 + r() * 5, 5 + r() * 4), { fill: '#4a4458', shade: '#100a24', light: '#b0a8c8', d: 5, lw: 1, line: '#1a1428' }); });

// ---------- Предметы и коллекция ----------
add('can', 76, 64, 38, 40, g => {
    g.strokeStyle = '#7a3018'; g.lineWidth = 7; g.beginPath(); g.arc(17, -4, 14, -1.4, 1.7); g.stroke(); g.strokeStyle = '#f4bd48'; g.lineWidth = 4; g.stroke();
    form(g, blob([[-14, 6], [-26, -12], [-32, -20, 1], [-26, -25, 1], [-18, -14], [-8, -6]]), GOLDM); form(g, blob([[-36, -17, 1], [-24, -29, 1], [-20, -25, 1], [-32, -13, 1]]), GOLDM);
    form(g, blob([[-16, -14, 1], [16, -14, 1], [19, 16], [0, 19], [-19, 16]]), { ...GOLDM, d: 10 }); form(g, ell(0, -14, 16, 4.5), { ...GOLDM, fill: '#b8702a' });
    form(g, starShape(0, 3, 8, 0.5), { fill: '#fff6cf', shade: '#c2622a', d: 3, lw: 1 });
});
add('dome', 100, 120, 50, 108, g => {
    const p = blob([[-38, 4, 1], [-38, -56], [-26, -88], [0, -98], [26, -88], [38, -56], [38, 4, 1]]);
    g.save(); g.fillStyle = lin(g, -40, 0, 40, 0, 0, 'rgba(215,245,255,.5)', 0.3, 'rgba(200,235,255,.12)', 0.8, 'rgba(170,215,255,.16)', 1, 'rgba(210,240,255,.5)'); g.fill(p); g.strokeStyle = 'rgba(235,250,255,.95)'; g.lineWidth = 2.6; g.stroke(p);
    curve(g, 'rgba(255,255,255,.85)', 5, -28, -20, -30, -66, -14, -84); curve(g, 'rgba(255,255,255,.5)', 3, 28, -40, 28, -62, 22, -74); g.restore();
    form(g, ell(0, -102, 5), GOLDM); form(g, blob([[-42, 0, 1], [42, 0, 1], [42, 7, 1], [-42, 7, 1]]), GOLDM);
});
add('sheepbox', 76, 66, 38, 34, g => {
    form(g, blob([[-30, -16, 1], [30, -16, 1], [28, 26, 1], [-28, 26, 1]]), { ...BAO, fill: '#c8905a', d: 10 });
    form(g, blob([[-30, -16, 1], [-20, -28, 1], [36, -28, 1], [30, -16, 1]]), { ...BAO, fill: '#e0b078', d: 6 });
    for (const x of [-15, 0, 15]) form(g, ell(x, -2, 4.4), { fill: '#33182c', lw: 1, sa: 0, la: 0 });
    form(g, ell(0, 12, 12, 8), { fill: '#fffaf0', shade: '#8a86b0', d: 5 }); form(g, ell(9, 11, 5, 5), { fill: '#5a4458', shade: '#1a0a24', d: 3 }); g.fillStyle = '#fff'; g.beginPath(); g.arc(10, 10, 1.3, 0, 7); g.fill();
});
add('scroll', 76, 60, 38, 30, g => {
    form(g, blob([[-26, -20, 1], [26, -20, 1], [24, 18, 1], [-24, 18, 1]]), { fill: '#fbeac2', shade: '#9a5a5a', d: 8, line: '#7a4a30' });
    for (const y of [-9, -1, 7]) curve(g, '#a0705a', 2, -15, y, 0, y + 2, y === 7 ? 2 : 15, y);
    for (const y of [-22, 20]) form(g, blob([[-32, y - 5], [32, y - 5], [34, y], [32, y + 5], [-32, y + 5], [-34, y]]), { fill: '#f0d090', shade: '#8a4a4a', d: 5, line: '#7a4a30' });
    form(g, ell(13, 11, 7), { fill: '#d8304a', shade: '#4a0a3a', d: 4 });
});
add('scepter', 60, 76, 30, 38, g => { g.save(); g.rotate(0.6); form(g, blob([[-3, 32], [3, 32], [3, -14], [-3, -14]]), GOLDM); form(g, ell(0, -20, 11), { ...ROSE, d: 8 }); form(g, starShape(0, -20, 8, 0.45), { ...GOLDM, lw: 0.8, d: 3 }); form(g, ell(0, 32, 5), GOLDM); g.restore(); });
add('crownitem', 80, 62, 40, 34, g => {
    form(g, blob([[-28, 18, 1], [-33, -14, 1], [-16, 0, 1], [0, -24, 1], [16, 0, 1], [33, -14, 1], [28, 18, 1], [0, 22]]), GOLDM);
    for (const [x, y, c] of [[-33, -16, '#ff6a7a'], [0, -26, '#5fd0ff'], [33, -16, '#ff6a7a'], [-14, 12, '#58c98a'], [0, 13, '#e23a5a'], [14, 12, '#58c98a']]) form(g, ell(x, y, 4.4), { fill: c, shade: '#2a1050', d: 3, lw: 1 });
});
add('mouse', 70, 50, 32, 34, g => {
    curve(g, '#d88a9a', 3.4, 18, 8, 34, 8, 30, -8);
    form(g, blob([[-20, 6], [-10, -10], [8, -12], [20, 0], [18, 10], [-14, 11]]), { fill: '#a89ab8', shade: '#2a1a4a', light: '#fff', d: 8 });
    form(g, ell(-3, -14, 8), { fill: '#c0b0cc', shade: '#4a2a5a', d: 5 }); form(g, ell(-3, -13, 4.5), { fill: '#f0a8b8', lw: 0, sa: 0 }); form(g, ell(-15, -11, 7), { fill: '#c0b0cc', shade: '#4a2a5a', d: 5 });
    form(g, ell(-24, 5, 3), { fill: '#e8708a', lw: 0.8, sa: 0 }); g.fillStyle = '#1a0f24'; g.beginPath(); g.arc(-14, 1, 2.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-15, 0, 0.9, 0, 7); g.fill();
});
function star(name, fill, shade, light) { add(name, 84, 84, 42, 42, g => { const [r, gg, b] = [1, 3, 5].map(i => parseInt(fill.slice(i, i + 2), 16)); g.fillStyle = rad(g, 0, 0, 41, 0, `rgba(${r},${gg},${b},.75)`, 0.55, `rgba(${r},${gg},${b},.28)`, 1, `rgba(${r},${gg},${b},0)`); g.fillRect(-42, -42, 84, 84); form(g, starShape(0, 1, 28, 0.56), { fill, shade, light, line: shade, d: 9, lw: 1.6, sa: 0.5, la: 0.7 }); }); }
star('star_gold', '#ffca45', '#a8441f', '#fffde0'); star('star_blue', '#62b8ff', '#2a2a9a', '#f0fdff'); star('star_pink', '#ff86b4', '#8a1a6a', '#fff0f4');
add('coin', 60, 60, 30, 30, g => { form(g, ell(0, 0, 21), { ...GOLDM, fill: '#c98a4a', d: 9 }); form(g, ell(0, 0, 14), { ...GOLDM, fill: '#dba25a', d: 5, lw: 1.1 }); g.fillStyle = '#7a3a24'; g.fillRect(-2, -8, 4, 16); g.fillRect(-6, -8, 8, 3); g.fillRect(-6, 5, 12, 3); });
add('bill', 60, 66, 30, 33, g => { form(g, blob([[-19, -26, 1], [19, -26, 1], [19, 22, 1], [12, 17, 1], [6, 23, 1], [0, 17, 1], [-6, 23, 1], [-12, 17, 1], [-19, 22, 1]]), { fill: '#e8e4ee', shade: '#5a5a8a', d: 7, line: '#4a4a6a' }); for (const y of [-17, -9, -1]) curve(g, '#7a7a9a', 2.4, -12, y, 0, y, y === -1 ? 0 : 12, y); curve(g, '#c23a4a', 3, 2, 8, 6, 8, 12, 8); });
add('button', 56, 56, 28, 28, g => { form(g, ell(0, 0, 19), { fill: '#9a86a8', shade: '#2a1a4a', light: '#fff', d: 9 }); form(g, ell(0, 0, 13), { fill: '#8874a0', shade: '#2a1a4a', d: 4, lw: 1 }); for (const [x, y] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) { g.fillStyle = '#2a1a3a'; g.beginPath(); g.arc(x, y, 2.2, 0, 7); g.fill(); } });
add('ledger', 76, 64, 38, 32, g => { form(g, blob([[-30, -18, 1], [0, -13], [30, -18, 1], [32, 20, 1], [0, 25], [-32, 20, 1]]), { ...BAO, fill: '#2f6a70', shade: '#0a1a3a', d: 6 }); for (const s of [-1, 1]) form(g, blob([[0, -13, 1], [s * 14, -20], [s * 27, -19, 1], [s * 28, 15, 1], [s * 14, 14], [0, 21, 1]]), { fill: '#fdf3d8', shade: '#9a6a6a', d: 6, line: '#7a5a48' }); g.fillStyle = '#f0b03a'; for (const [x, y] of [[-15, -6], [-13, 6], [14, -7], [16, 5]]) g.fill(starShape(x, y, 5, 0.45)); });
add('key', 76, 50, 38, 25, g => { form(g, blob([[-4, -4], [28, -4], [28, 14, 1], [22, 14, 1], [22, 6, 1], [17, 6, 1], [17, 12, 1], [11, 12, 1], [11, 4, 1], [-4, 4]]), GOLDM); const p = ell(-16, 0, 15); p.addPath(ell(-16, 0, 6)); g.save(); form(g, ell(-16, 0, 15), GOLDM); g.globalCompositeOperation = 'destination-out'; g.fill(ell(-16, 0, 6)); g.restore(); g.strokeStyle = '#6a3018'; g.lineWidth = 1.5; g.stroke(ell(-16, 0, 6)); });
add('hat', 92, 54, 46, 36, g => { form(g, blob([[-42, 12], [-28, 6], [-20, -14], [-8, -22], [2, -14], [12, -20], [22, -8], [26, 6], [42, 12], [20, 15], [-20, 15]]), { fill: '#b07a48', shade: '#3a1a3a', light: '#ffe0a8', d: 10, line: '#4a2424' }); g.globalAlpha = 0.45; form(g, blob([[-17, 9], [-15, -5], [-5, -11], [6, -8], [12, -6], [17, 2], [15, 9], [9, 9], [9, 3], [-6, 3], [-7, 9]]), { fill: '#6a5a7a', shade: '#1a0a34', d: 4, lw: 1 }); g.globalAlpha = 1; });
add('lantern', 56, 78, 28, 42, g => { g.fillStyle = rad(g, 0, 2, 28, 0, 'rgba(255,220,120,.7)', 1, 'rgba(255,220,120,0)'); g.fillRect(-28, -30, 56, 62); g.strokeStyle = '#6a3018'; g.lineWidth = 3; g.beginPath(); g.arc(0, -28, 9, Math.PI, 0); g.stroke(); form(g, blob([[-14, -14, 1], [14, -14, 1], [16, 20, 1], [-16, 20, 1]]), { fill: '#fff0a0', shade: '#e07a2a', d: 8, line: '#6a3018' }); form(g, blob([[0, -8, 1], [6, 6], [0, 13], [-6, 6]]), { fill: '#ff9a3a', shade: '#c22a2a', light: '#ffffc0', d: 4, lw: 0 }); form(g, blob([[-18, -14, 1], [0, -28, 1], [18, -14, 1]]), GOLDM); form(g, blob([[-19, 19, 1], [19, 19, 1], [17, 27, 1], [-17, 27, 1]]), GOLDM); curve(g, '#6a3018', 2, -5, -14, -5, 0, -5, 20); curve(g, '#6a3018', 2, 6, -14, 6, 0, 6, 20); });
add('bell', 60, 66, 30, 36, g => { form(g, ell(0, 21, 6), { ...GOLDM, fill: '#a8602a' }); form(g, blob([[0, -26], [11, -20], [14, 0], [24, 16], [0, 21], [-24, 16], [-14, 0], [-11, -20]]), { ...GOLDM, d: 10 }); form(g, ell(0, -27, 4.6), GOLDM); curve(g, '#a85a24', 2.2, -17, 9, 0, 14, 17, 9); });
add('jar', 60, 72, 30, 38, g => { form(g, blob([[-19, -14], [19, -14], [23, 0], [21, 26], [-21, 26], [-23, 0]]), { fill: lin(g, 0, -14, 0, 28, 0, '#6a5ac8', 0.4, '#e87aa0', 0.75, '#ffc46a', 1, '#fff0b0'), shade: '#4a1a5a', light: '#fff', d: 7, line: '#4a3a7a', sa: 0.35 }); form(g, ell(0, 13, 8), { fill: '#fff6c0', lw: 0, sa: 0, la: 0 }); form(g, blob([[-17, -24, 1], [17, -24, 1], [17, -13, 1], [-17, -13, 1]]), { ...BAO, fill: '#c8905a' }); curve(g, 'rgba(255,255,255,.85)', 3.4, -15, -6, -18, 8, -14, 19); });
add('owl', 62, 72, 31, 44, g => { form(g, blob([[-20, -26, 1], [0, -22], [20, -26, 1], [22, 0], [16, 22], [0, 26], [-16, 22], [-22, 0]]), { ...BAO, fill: '#8a6aa0', shade: '#1a0a44', light: '#ffe0ff', d: 10 }); form(g, ell(0, 9, 12, 14), { fill: '#e8d0e0', shade: '#6a4a8a', d: 5, lw: 0 }); for (const s of [-1, 1]) { form(g, ell(s * 8.5, -9, 8.5), { fill: '#fff8e0', shade: '#a07a9a', d: 4, lw: 1.2 }); g.fillStyle = '#2a1430'; g.beginPath(); g.arc(s * 7.5, -8.5, 4.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(s * 7.5 - 1.6, -10.5, 1.6, 0, 7); g.fill(); } form(g, blob([[-3.4, -3, 1], [3.4, -3, 1], [0, 4, 1]]), GOLDM); });
add('wheat', 40, 84, 20, 76, g => { curve(g, '#8a4a24', 4, 0, 6, 3, -24, 0, -50); curve(g, '#f0b84a', 2.4, 0, 6, 3, -24, 0, -50); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { g.save(); g.translate(0.4, -28 - i * 6); g.rotate(s * 0.55); form(g, ell(s * 4, -3, 3.4, 6), { ...GOLDM, fill: '#f7c552', d: 3, lw: 1 }); curve(g, '#f7d880', 1.1, s * 4, -8, s * 5, -14, s * 6, -18); g.restore(); } form(g, ell(0, -69, 3.2, 6), { ...GOLDM, d: 3, lw: 1 }); });
add('apple', 56, 60, 28, 34, g => { curve(g, '#5a2a24', 3.4, 0, -14, 2, -22, 5, -26); form(g, blob([[2, -20, 1], [12, -29], [22, -26, 1], [13, -18]]), GREEN); form(g, blob([[0, -13], [12, -18], [21, -6], [16, 14], [5, 20], [0, 17], [-5, 20], [-16, 14], [-21, -6], [-12, -18]]), { ...ROSE, d: 11 }); });
add('heartscarf', 64, 60, 32, 30, g => { form(g, blob([[0, -10, 1], [10, -21], [24, -16], [23, 2], [0, 23, 1], [-23, 2], [-24, -16], [-10, -21]]), { ...ROSE, fill: '#ff5f6e', d: 11 }); curve(g, 'rgba(255,255,255,.8)', 4, -15, -10, -17, -2, -12, 5); });
add('hen', 74, 66, 36, 38, g => { form(g, blob([[14, -4], [28, -20, 1], [30, -4], [22, 10]]), { ...BAO, fill: '#c87a3a' }); form(g, blob([[-20, -8], [-12, -24], [0, -14], [18, -4], [20, 10], [6, 20], [-12, 18], [-20, 6]]), { fill: '#f4e2c4', shade: '#8a4a5a', d: 10, line: '#6a3a30' }); form(g, blob([[-2, 0], [14, 2], [10, 13], [-2, 10]]), { ...BAO, fill: '#d89a5a', d: 5 }); form(g, blob([[-18, -22], [-16, -30], [-12, -26], [-8, -32], [-5, -23]]), { ...ROSE, d: 4 }); form(g, blob([[-19, -15, 1], [-28, -11, 1], [-18, -8, 1]]), GOLDM); g.fillStyle = '#1a0f24'; g.beginPath(); g.arc(-13, -16, 2.2, 0, 7); g.fill(); curve(g, '#d88a2a', 2.6, -3, 19, -3, 22, -5, 26); curve(g, '#d88a2a', 2.6, 6, 19, 6, 22, 5, 26); });
add('heart', 40, 38, 20, 20, g => form(g, blob([[0, -6, 1], [6, -14], [16, -10], [15, 2], [0, 15, 1], [-15, 2], [-16, -10], [-6, -14]]), { ...ROSE, fill: '#ff5570', d: 7 }));
add('drop', 34, 44, 17, 26, g => form(g, blob([[0, -22, 1], [10, -2], [9, 10], [0, 15], [-9, 10], [-10, -2]]), { fill: '#58b8ff', shade: '#1a2a9a', light: '#ffffff', d: 7, line: '#1a3a7a' }));
add('note', 44, 48, 22, 28, g => { curve(g, '#6a3018', 6, 6, 10, 6, -8, 6, -22); curve(g, '#ffd357', 3.4, 6, 10, 6, -8, 6, -22, 16, -18, 15, -6); form(g, ell(-1, 11, 9, 7, -0.3), GOLDM); });
add('moon', 80, 80, 40, 40, g => { g.fillStyle = rad(g, 0, 0, 40, 0, 'rgba(200,220,255,.6)', 1, 'rgba(200,220,255,0)'); g.fillRect(-40, -40, 80, 80); form(g, blob([[8, -26, 1], [-10, -25], [-25, -8], [-22, 13], [-5, 26], [14, 22, 1], [-1, 12], [-6, -3], [-1, -17]]), { fill: '#f4f0ff', shade: '#4a4ab8', light: '#fff', d: 8, line: '#4a4a98' }); });
add('sun', 84, 84, 42, 42, g => { g.fillStyle = rad(g, 0, 0, 42, 0, 'rgba(255,220,120,.8)', 1, 'rgba(255,200,90,0)'); g.fillRect(-42, -42, 84, 84); form(g, starShape(0, 0, 32, 0.72, 12), { fill: '#ffb03a', shade: '#d8502a', light: '#fff0a0', d: 5, line: '#a8481a' }); form(g, ell(0, 0, 19), { fill: '#ffd95a', shade: '#e07a2a', light: '#fffff0', d: 8, line: '#a8481a' }); });

// ---------- Декорации ----------
add('lamppost', 90, 230, 45, 222, g => {
    const M = { fill: '#5a6290', shade: '#0f0f3a', light: '#e0e8ff', line: '#14143a', d: 6 };
    form(g, blob([[-22, 6, 1], [22, 6, 1], [16, -6], [7, -14], [5, -138], [-5, -138], [-7, -14], [-16, -6]]), M);
    for (const y of [-34, -80, -128]) form(g, ell(0, y, 9, 4), M);
    form(g, blob([[-15, -186, 1], [15, -186, 1], [11, -142, 1], [-11, -142, 1]]), { fill: '#3a4470', shade: '#0f0f3a', light: '#a0b8ff', d: 6, line: '#14143a' });
    form(g, blob([[-20, -186, 1], [0, -208, 1], [20, -186, 1], [0, -182]]), M); form(g, ell(0, -211, 4), GOLDM); form(g, blob([[-14, -142, 1], [14, -142, 1], [9, -134, 1], [-9, -134, 1]]), M);
});
add('bench', 100, 70, 50, 62, g => { const w = { ...BAO, fill: '#a86a48' }; for (const x of [-26, 26]) form(g, blob([[x - 4, 4, 1], [x + 4, 4, 1], [x + 4, -52, 1], [x - 4, -52, 1]]), w); for (const y of [-48, -36]) form(g, blob([[-36, y], [36, y], [36, y + 8], [-36, y + 8]]), w); form(g, blob([[-40, -20], [40, -20], [40, -11], [-40, -11]]), { ...w, fill: '#c88a58' }); });
add('tree', 260, 290, 120, 280, g => {
    form(g, blob([[-30, 8], [-16, -10], [-14, -70], [-44, -124], [-34, -130], [-6, -100], [0, -150], [14, -150], [14, -100], [48, -136], [56, -128], [20, -70], [20, -10], [34, 8]]), { ...BAO, d: 14 });
    const can = blob([[-92, -178], [-98, -212], [-70, -236], [-44, -258], [-6, -268], [34, -262], [66, -246], [100, -222], [112, -188], [96, -156], [62, -138], [24, -132], [-14, -138], [-52, -140], [-84, -154]]);
    form(g, can, { ...GREEN, fill: lin(g, -90, -260, 90, -130, 0, '#a9b84c', 0.5, '#6f9a3e', 1, '#3f6f48'), d: 26, line: '#33402a' });
    const r = rng(12); g.save(); g.clip(can);
    for (let i = 0; i < 420; i++) { const x = -100 + r() * 214, y = -268 + r() * 138, lit = (x + 100) / 214 * 0.5 + (y + 268) / 138 * 0.5 + (r() - 0.5) * 0.4; g.globalAlpha = 0.6; g.fillStyle = lit < 0.3 ? '#e4dc70' : lit < 0.55 ? '#a4b84a' : lit < 0.8 ? '#5f8f40' : '#2f5f48'; g.beginPath(); g.ellipse(x, y, 4 + r() * 5, 2.6 + r() * 3, r() * 3, 0, 7); g.fill(); }
    g.restore(); g.globalAlpha = 1;
    for (const [x, y] of [[-46, -170], [30, -152], [70, -196], [-10, -214], [4, -166], [52, -230], [-62, -210]]) form(g, ell(x, y, 8), { ...ROSE, d: 6 });
});
add('wheatclump', 150, 150, 75, 140, g => { const r = rng(7); for (let i = 0; i < 24; i++) { const x = -60 + i * 5.2, l = 70 + r() * 45, tx = x + (r() - 0.35) * 26; curve(g, ['#a8642c', '#d89a3e', '#f0c05a'][i % 3], 3, x, 8, x, -l * 0.5, tx, -l); for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { g.save(); g.translate(tx, -l + 4 - k * 5 + 16); g.rotate(s * 0.5 + 0.1); g.fillStyle = ['#f7cf6a', '#e0a03c', '#ffe08a'][(k + i) % 3]; g.beginPath(); g.ellipse(s * 3, -4, 2.6, 5.4, 0, 0, 7); g.fill(); g.restore(); } } });
add('birdbody', 60, 34, 30, 17, g => { form(g, blob([[-26, 2, 1], [-16, -6], [6, -7], [20, -4], [28, -9, 1], [27, 2, 1], [10, 7], [-10, 7]]), { fill: '#fffaf2', shade: '#7a7ac0', d: 6, line: '#6a6a98', lw: 1.2 }); form(g, blob([[-26, 2, 1], [-20, -3], [-18, 3]]), GOLDM); g.fillStyle = '#2a1a3a'; g.beginPath(); g.arc(-15, -1.5, 1.4, 0, 7); g.fill(); });
add('birdwing', 40, 52, 20, 46, g => form(g, blob([[-9, 2], [-6, -20], [4, -42, 1], [9, -24], [10, 2]]), { fill: '#f2f0ff', shade: '#7a7ac0', d: 7, line: '#6a6a98', lw: 1.2 }));
add('butterwing', 34, 40, 3, 22, g => { form(g, blob([[0, 0, 1], [8, -18], [24, -19], [28, -6], [14, 2]]), { ...ROSE, fill: '#ffb03a', shade: '#a82a3a', d: 5 }); form(g, blob([[0, 0, 1], [14, 2], [21, 9], [14, 16], [5, 11]]), { ...ROSE, fill: '#ff7a5a', d: 4 }); g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(20, -12, 3, 0, 7); g.fill(); });
add('basket_gold', 104, 84, 52, 44, g => basket(g, '#e8a83a', 'star_gold', '#ffca45')); add('basket_blue', 104, 84, 52, 44, g => basket(g, '#4a88c8', 'star_blue', '#62b8ff')); add('basket_pink', 104, 84, 52, 44, g => basket(g, '#c85a92', 'star_pink', '#ff86b4')); add('basket_junk', 104, 84, 52, 44, g => basket(g, '#6a6480', 'bill', null));
function basket(g, col, _, st) {
    form(g, ell(0, -20, 40, 11), { fill: '#1a1440', shade: '#0a0420', d: 6, line: '#2a1a3a' });
    form(g, blob([[-41, -20, 1], [0, -9], [41, -20, 1], [33, 28], [0, 34], [-33, 28]]), { fill: col, shade: '#1a0a44', light: '#fff6d0', d: 13, line: '#2a1a3a', inside: q => { q.strokeStyle = 'rgba(20,10,60,.28)'; q.lineWidth = 2.4; for (let i = -4; i <= 4; i++) { q.beginPath(); q.moveTo(i * 11 - 14, -26); q.lineTo(i * 9 + 14, 38); q.moveTo(i * 11 + 14, -26); q.lineTo(i * 9 - 14, 38); q.stroke(); } } });
    if (st) form(g, starShape(0, 9, 14, 0.55), { fill: st, shade: '#3a1a5a', light: '#fff', d: 5 }); else { form(g, blob([[-10, -3, 1], [10, -3, 1], [10, 20, 1], [5, 16, 1], [0, 20, 1], [-5, 16, 1], [-10, 20, 1]]), { fill: '#e8e4ee', shade: '#5a5a8a', d: 4 }); for (const y of [3, 9]) { g.strokeStyle = '#7a7a9a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, y); g.lineTo(6, y); g.stroke(); } }
}
