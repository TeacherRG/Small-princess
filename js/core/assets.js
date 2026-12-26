// Загрузка картинок и атласов, отрисовка спрайтов
const imgs = {}, frames = {};
const BG = ['sky_b612', 'sky_king', 'sky_biz', 'sky_night', 'sky_day', 'sky_fox', 'sky_map', 'planet_b612', 'planet_king', 'planet_biz', 'planet_lamp', 'planet_fox', 'fox_hills', 'fox_ground', 'biz_towers', 'king_columns', 'clouds'];
const CORE = ['sky_b612', 'sky_map', 'planet_b612', 'clouds'];
const base = new URL('../../assets/', import.meta.url).href;
export const url = p => base + p;

function image(src) {
    return new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i)); i.onerror = () => no(new Error('Не загружено: ' + src)); i.src = src; });
}
async function bg(name) { if (!imgs[name]) imgs[name] = await image(url(`bg/${name}.webp`)); }
async function atlas(name) {
    if (imgs[name]) return;
    const [img, meta] = await Promise.all([image(url(`sprites/${name}.webp`)), fetch(url(`sprites/${name}.json`)).then(r => { if (!r.ok) throw new Error(name); return r.json(); })]);
    imgs[name] = img;
    for (const [k, f] of Object.entries(meta.frames)) frames[k] = { img, x: f[0], y: f[1], w: f[2], h: f[3], px: f[4], py: f[5], s: 1 / meta.scale };
}
export async function loadCore(onProgress = () => {}) {
    const jobs = [() => atlas('chars'), () => atlas('props'), ...CORE.map(n => () => bg(n))];
    let done = 0;
    await Promise.all(jobs.map(j => j().then(() => onProgress(++done / jobs.length))));
}
// Остальные фоны подгружаются спокойно, пока игрок смотрит на карту
export const need = names => Promise.all(names.map(bg));
export const loadRest = () => BG.reduce((p, n) => p.then(() => bg(n).catch(() => {})), Promise.resolve());
export const img = name => imgs[name];
export const frame = name => frames[name];

export function spr(g, name, x, y, rot = 0, sx = 1, sy = sx, a = 1) {
    const f = frames[name];
    if (!f || a <= 0) return;
    g.save();
    g.translate(x, y); if (rot) g.rotate(rot); g.scale(sx * f.s, sy * f.s);
    if (a < 1) g.globalAlpha *= a;
    g.drawImage(f.img, f.x, f.y, f.w, f.h, -f.px, -f.py, f.w, f.h);
    g.restore();
}
// Картинка спрайта для интерфейса: рисуем в маленький canvas
export function spriteCanvas(name, size = 64) {
    const c = document.createElement('canvas'), f = frames[name], d = 2;
    c.width = c.height = size * d; c.className = 'sprite'; c.style.setProperty('--s', size + 'px'); c.setAttribute('aria-hidden', 'true');
    if (f) { const k = Math.min(size * d / f.w, size * d / f.h) * 0.94, w = f.w * k, h = f.h * k; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(f.img, f.x, f.y, f.w, f.h, (size * d - w) / 2, (size * d - h) / 2, w, h); }
    return c;
}
