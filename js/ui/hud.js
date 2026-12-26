// Панель игры: цели, сердечки, подсказки, слова и кнопки управления. Планеты общаются только с этим классом.
import { el, icon, btn } from './dom.js';
import { spriteCanvas } from '../core/assets.js';
import { t, dirOf } from '../core/i18n.js';
import { speak } from '../core/speech.js';

export class Hud {
    constructor(root, engine, app) {
        this.engine = engine; this.kind = 'plain';
        this.title = el('div', { class: 'hud-title' }); this.info = el('div', { class: 'hud-info' });
        this.pauseBtn = btn('round', icon('pause'), () => app.pause()); this.soundBtn = btn('round sound', icon('soundOn'), () => app.toggleSound());
        this.chips = el('div', { class: 'chips' }); this.bannerBox = el('div', { class: 'banner', hidden: true }); this.dotsBox = el('div', { class: 'dots', hidden: true });
        this.topBox = el('div', { class: 'hud-top' }, [el('div', { class: 'hud-row' }, [this.pauseBtn, this.title, this.info, this.soundBtn]), this.chips, this.bannerBox, this.dotsBox]);
        this.wordBox = el('div', { class: 'word-box' }); this.quoteBox = el('div', { class: 'quote', hidden: true }); this.bar = el('div', { class: 'controls' });
        this.node = el('div', { class: 'hud', hidden: true }, [this.topBox, this.wordBox, this.quoteBox, this.bar]); root.append(this.node);
        this.toasts = el('div', { class: 'toasts', role: 'status', 'aria-live': 'polite' }); root.append(this.toasts); this.queue = [];
        new ResizeObserver(() => this.measure()).observe(this.topBox); new ResizeObserver(() => this.measure()).observe(this.bar); addEventListener('resize', () => this.measure());
    }
    show(name) { this.name = name; this.node.hidden = !name; if (name) this.title.replaceChildren(el('b', {}, name[0]), el('span', {}, name[1])); this.pauseBtn.setAttribute('aria-label', t('pause')); this.measure(); }
    clear() { this.goalMap = {}; this.chips.replaceChildren(); this.info.replaceChildren(); this.heartBox = this.scoreBox = this.timeBox = this.sumBox = null; this.banner(null); this.dots(0); this.quote(null); this.controls('plain'); this.wordBox.replaceChildren(); }
    // Свободная область сцены = экран минус панели
    measure() {
        if (this.node.hidden) return; const r = this.bar.getBoundingClientRect(), W = innerWidth, H = innerHeight, top = this.topBox.getBoundingClientRect().bottom + 4; let bottom = 0, side = 0;
        if (r.height && this.bar.childElementCount) { if (this.kind === 'side' && W > H && W >= 640) side = (document.documentElement.dir === 'rtl' ? -1 : 1) * (r.width + 24); else if (!(this.kind === 'split' && H < 480 && W > H)) bottom = H - r.top; }
        this.toasts.style.setProperty('--top', top + 'px'); this.wordBox.style.setProperty('--foot', (side ? 16 : r.height + 26) + 'px'); this.wordBox.style.setProperty('--top', top + 'px'); this.wordBox.classList.toggle('high', this.kind === 'plain'); this.engine.setInsets(top, Math.max(bottom, 8), side);
    }
    controls(kind) { this.kind = kind; this.bar.className = 'controls ' + kind; this.bar.replaceChildren(); return this.bar; }
    group(p) { const g = el('div', { class: 'group' }); p.append(g); return g; }
    button(p, { cls = '', svg, sprite, label, text, on, press }) {
        const tool = cls.includes('tool'), b = btn(cls, [svg ? icon(svg) : sprite ? spriteCanvas(sprite, 44) : null, text ? (tool ? el('span', { class: 'cap' }, text) : text) : null], on ? () => on() : null, { 'aria-label': label });
        if (press) { let t0 = 0; b.addEventListener('pointerdown', e => { if (e.button) return; t0 = performance.now(); press(); }); b.addEventListener('click', () => { if (performance.now() - t0 > 700) press(); }); }
        p.append(b); return b;
    }
    label(b, text) { const c = b?.querySelector('.cap'); if (c) c.textContent = text; }
    goals(list) {
        this.goalMap = {}; this.chips.replaceChildren(...list.map(g => { const n = el('b', { dir: 'ltr' }, `${g.have}/${g.need}`), c = el('div', { class: 'chip' + (g.have >= g.need ? ' ok' : ''), 'aria-label': `${g.name}: ${g.have}/${g.need}`, role: 'img' }, [spriteCanvas(g.icon, 26), g.quiet ? null : el('span', {}, g.name), n]); this.goalMap[g.id] = { g, n, c }; return c; })); this.chips.classList.toggle('many', list.length > 3);
    }
    goal(id, have) { const m = this.goalMap[id]; if (!m || m.g.have === have) return; m.g.have = have; m.n.textContent = `${have}/${m.g.need}`; m.c.setAttribute('aria-label', `${m.g.name}: ${have}/${m.g.need}`); m.c.classList.toggle('ok', have >= m.g.need); m.c.classList.remove('bump'); void m.c.offsetWidth; m.c.classList.add('bump'); }
    hearts(n, max) { if (!this.heartBox) this.info.prepend(this.heartBox = el('div', { class: 'hearts', role: 'img' })); this.heartBox.setAttribute('aria-label', t('triesLeft', { n })); this.heartBox.replaceChildren(...Array.from({ length: max }, (_, i) => icon('heart', i < n ? 'on' : 'off'))); }
    score(n) { if (!this.scoreBox) this.info.append(this.scoreBox = el('div', { class: 'score' }, [icon('star', 'on'), el('b')])); this.scoreBox.lastChild.textContent = n; this.scoreBox.setAttribute('aria-label', `${t('score')}: ${n}`); }
    timer(s) { if (!this.timeBox) this.info.append(this.timeBox = el('div', { class: 'score time' })); this.timeBox.textContent = s; }
    banner(text) { this.sumBox = null; this.bannerBox.hidden = !text; if (text) this.bannerBox.replaceChildren(el('p', {}, text)); }
    formula(vals, target, state = '') { if (!this.sumBox) this.bannerBox.append(this.sumBox = el('div', { class: 'formula', dir: 'ltr' })); const s = vals.reduce((a, b) => a + b, 0); this.sumBox.className = 'formula ' + state; this.sumBox.replaceChildren(vals.length ? vals.join(' + ') : '…', ' = ', el('b', {}, String(vals.length ? s : '?')), el('i', {}, ' / ' + target)); }
    dots(n, on = -1) { this.dotsBox.hidden = !n; this.dotsBox.replaceChildren(...Array.from({ length: n }, (_, i) => el('i', { class: i <= on ? 'on' : '' }))); }
    quote(text) { this.quoteBox.hidden = !text; this.quoteBox.textContent = text || ''; }
    toast(text, tone = '') { const n = el('div', { class: 'toast ' + tone }, text); this.toasts.querySelectorAll('.toast:not(.gift)').forEach(x => x.remove()); this.toasts.prepend(n); setTimeout(() => n.classList.add('out'), 1700 + text.length * 34); setTimeout(() => n.remove(), 2050 + text.length * 34); }
    // Награды показываются по очереди и не перебивают друг друга
    reward(kind, sprite, head, name = '') { this.queue.push([sprite, head, name]); if (this.queue.length === 1) this.nextReward(); }
    nextReward() { const q = this.queue[0]; if (!q) return; const n = el('div', { class: 'toast gift' }, [spriteCanvas(q[0], 40), el('div', {}, [el('small', {}, q[1]), q[2] ? el('b', {}, q[2]) : null])]); this.toasts.append(n); setTimeout(() => n.classList.add('out'), 2700); setTimeout(() => { n.remove(); this.queue.shift(); this.nextReward(); }, 3000); }
    word(a, la, b, lb) {
        const n = btn('word', [el('span', { lang: la, dir: dirOf(la) }, a), el('i', {}, '·'), el('span', { lang: lb, dir: dirOf(lb) }, b), icon('speaker')], () => speak(b, lb, { id: 'word' })); this.wordBox.replaceChildren(n); setTimeout(() => n.classList.add('out'), 5200); setTimeout(() => n.remove(), 5600);
    }
}
