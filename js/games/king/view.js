import { cover, strip, clouds, Twinkles, glow, rays, planet, spr } from '../../render/backdrop.js';
import { drawChild, drawKing, drawBird } from '../../render/characters.js';
import { sfx } from '../../core/audio.js';
import { speak, stopSpeaking } from '../../core/speech.js';
import { t, getLang } from '../../core/i18n.js';
import { spriteCanvas } from '../../core/assets.js';
import { el, icon } from '../../ui/dom.js';
const { sin, min, max, abs } = Math;

export class KingView {
    constructor(logic, s) {
        this.L = logic; this.s = s; this.tw = new Twinkles(50, 0.6); this.mood = 'calm'; this.moodT = 0; this.rm = 'happy'; this.point = 0; this.rain = 0; this.ui();
    }
    ui() {
        const logic = this.L, s = this.s; this.card = s.hud.controls('side');
        if (logic.cfg.endless) { s.hud.hearts(logic.lives, logic.cfg.lives); s.hud.score(logic.solved); } else s.hud.goals([{ id: 'n', icon: 'scroll', name: t('king.solved'), have: logic.solved, need: logic.cfg.n }]);
        if (logic.q && !logic.over) this.restore(logic.q);
    }
    begin() { this.s.word(0); }
    layout(v) { this.v = v; const fw = v.w - (v.side || 0); this.k = min(v.ph / 285, fw / 300, 1.5); this.gy = v.top + v.ph * 0.95; this.R = max(fw * 0.62, 320 * this.k); }
    secretPos() { const fw = this.v.w - (this.v.side || 0); return { x: this.v.cx + min(fw * 0.4, 175 * this.k), y: this.gy - 6 * this.k, s: this.k * 0.72 }; }
    feel(m, sec = 1.8) { this.mood = m; this.moodT = sec; }
    // Смена языка посреди загадки: состояние ответа сохраняется
    restore(q) {
        const L = this.L; this.ask(q, true); for (const i of L.out) { this.opts[i].classList.add('gone'); this.opts[i].disabled = true; }
        L.done.forEach((i, n) => { this.opts[i].classList.add('right'); this.opts[i].querySelector('.num').textContent = n + 1; });
        if (L.state === 'explain') { if (q.type !== 'order') this.opts[q.answer].classList.add('right'); this.opts.forEach(b => { b.disabled = true; }); this.explain(q, 'good', true); }
    }
    text(q) { const l = getLang(); return q.text ? q.text[l] : t(q.type === 'pattern' ? 'king.patternAsk' : 'king.oddAsk'); }
    optText(o) { return o.key ? t('king.' + o.key) : o.text ? o.text[getLang()] : t('names.' + o.sprite); }
    why(q) { return q.why ? q.why[getLang()] : q.type === 'pattern' ? t('king.patternWhy', { n: q.group }) : t('king.oddWhy', { a: t('names.' + q.bad), c: t('king.cats.' + q.cat) }); }
    ask(q, silent) {
        const L = this.L, full = () => [this.text(q), ...(q.options[0].sprite ? [] : q.options.map(o => this.optText(o) + '.'))].join(' ');
        this.opts = q.options.map((o, i) => el('button', { class: 'opt' + (o.sprite ? ' pic' : '') + (o.key ? ' ' + o.key : ''), type: 'button', 'aria-label': this.optText(o), onclick: () => L.answer(i) }, o.sprite ? spriteCanvas(o.sprite, 58) : [el('i', { class: 'num' }), el('span', {}, this.optText(o))]));
        this.whyBox = el('div', { class: 'why', hidden: true, 'aria-live': 'polite' });
        this.hintBtn = el('button', { class: 'mini', type: 'button', onclick: () => L.hint() }, [icon('bulb'), el('span', {}, t('king.hint'))]);
        this.card.replaceChildren(el('div', { class: 'riddle paper' + (q.options[0].sprite ? ' pics' : '') }, [
            el('div', { class: 'riddle-q' }, [el('p', {}, this.text(q)), el('button', { class: 'mini say', type: 'button', 'aria-label': t('listen'), onclick: () => speak(full(), getLang(), { id: 'riddle' }) }, icon('speaker'))]),
            q.row ? el('div', { class: 'pattern', role: 'img', 'aria-label': q.row.map((x, i) => (i === q.hole ? '?' : t('names.' + x))).join(', ') }, q.row.map((x, i) => (i === q.hole ? el('b', { class: 'hole' }, '?') : spriteCanvas(x, 40)))) : null,
            q.type === 'order' ? el('div', { class: 'order-tip' }, t('king.orderAsk')) : null, el('div', { class: 'opts n' + q.options.length }, this.opts), this.whyBox, el('div', { class: 'riddle-foot' }, [this.hintBtn])]));
        this.hintBtn.hidden = !L.canHint; if (!silent) this.s.say(full()); this.s.hud.measure();
    }
    explain(q, tone, btn) { this.whyBox.hidden = false; this.whyBox.className = 'why ' + tone; this.whyBox.replaceChildren(el('b', {}, t(tone === 'good' ? 'king.right' : 'king.wrong')), el('span', {}, ' ' + (tone === 'good' ? this.why(q) : ''))); if (btn) { const n = el('button', { class: 'btn gold', type: 'button', onclick: () => { stopSpeaking(); this.L.next(); } }, t('next')); this.card.querySelector('.riddle-foot').replaceChildren(n); n.focus({ preventScroll: true }); } this.s.hud.measure(); }
    event(type, d) {
        const { s, L } = this, q = L.q, fx = s.fx, kx = this.v.cx, ky = this.gy - 190 * this.k;
        switch (type) {
            case 'question': this.feel('talk', 1.6); this.point = 1; this.rm = 'happy'; this.ask(q); if (q.type === 'decree') s.word(2); else if (q.type === 'pattern' || q.type === 'odd') s.word(1); else s.word(4); break;
            case 'part': sfx('star'); this.opts[d.i].classList.add('right'); this.opts[d.i].querySelector('.num').textContent = d.n; break;
            case 'right': sfx('good'); this.feel('joy', 2.4); this.rm = 'joy'; fx.burst('star', kx, ky, 14); this.opts[d.i].classList.add('right'); this.opts.forEach(b => { b.disabled = true; }); this.explain(q, 'good', true); s.say(t('king.right') + ' ' + this.why(q)); s.word(L.solved % 2 ? 5 : 3); L.cfg.endless ? s.hud.score(L.solved) : s.hud.goal('n', L.solved); break;
            case 'wrong': sfx('bad'); this.feel('think', 2.2); this.rm = 'think'; this.rain = 1.8; { const b = this.opts[d.i]; b.classList.add('shake'); setTimeout(() => b.classList.remove('shake'), 450); if (L.out.has(d.i)) { b.classList.add('gone'); b.disabled = true; } } this.explain(q, 'bad', false); this.hintBtn.hidden = !L.canHint; if (L.cfg.endless) s.hud.hearts(L.lives, L.cfg.lives); break;
            case 'hint': sfx('glass'); if (d.hide !== undefined) { this.opts[d.hide].classList.add('gone'); this.opts[d.hide].disabled = true; s.toast(t('king.hintUsed')); } else { const b = this.opts[d.show]; b.classList.add('glow'); setTimeout(() => b.classList.remove('glow'), 1600); } this.hintBtn.hidden = !L.canHint; break;
            case 'over': if (!L.cfg.endless || L.solved) sfx('win'); this.card.replaceChildren(); this.feel('joy', 9); this.rm = 'joy'; fx.burst('star', kx, ky, 26); s.hud.measure(); break;
        }
    }
    animate(dt) { this.moodT -= dt; this.point = max(0, this.point - dt * 0.8); this.rain = max(0, this.rain - dt); }
    key(c, down) { const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(c); if (i < 0 || !down) return false; this.L.answer(i); return true; }
    render(g, v, time) {
        const { L, k, gy, R } = this, x = v.cx, lit = min(1, L.solved / (L.cfg.endless ? 12 : L.cfg.n));
        cover(g, 'sky_king', v, { ay: 0.6 }); this.tw.render(g, v, time, 0.35 + lit * 0.65); rays(g, x, gy - 150 * k, max(v.w, v.h) * 0.75, v.reduced ? 0 : time, '255,215,140', 0.06 + lit * 0.16); clouds(g, v, time, [[1, 0.3, 0.2, 0.42, 4, 0.35]]);
        g.save(); g.translate(x - v.w / 2, 0); strip(g, 'king_columns', v, gy + 60, { h: min(v.ph * 1.1, 620) }); g.restore();
        glow(g, x, gy + R * 0.4, R * 1.3, '255,170,110', 0.3); planet(g, 'planet_king', x, gy + R, R, 0);
        // Королевство светлеет с каждой решённой загадкой: гирлянда огней
        const n = L.cfg.endless ? 12 : L.cfg.n, fw = v.w - (v.side || 0); for (let i = 0; i < n; i++) { const q = n === 1 ? 0.5 : i / (n - 1), px = x + (q - 0.5) * min(fw * 0.86, 520 * k), py = v.top + 18 + sin(q * Math.PI) * 26 * k, on = i < L.solved; spr(g, 'star_gold', px, py, sin(time + i) * 0.1, (on ? 0.5 : 0.3) * k, undefined, on ? 1 : 0.28); if (on) glow(g, px, py, 34 * k, '255,220,130', 0.5); }
        glow(g, x, gy - 100 * k, 190 * k, '255,200,120', 0.3); drawKing(g, x + 18 * k, gy + 4, k * 0.95, { t: time, mood: this.moodT > 0 ? this.mood : 'calm', point: this.point });
        if (this.rain > 0) { const cx = x + 18 * k, cy = gy - 262 * k * 0.95; g.globalAlpha = min(1, this.rain); g.fillStyle = '#8a86b8'; for (const [dx, dy, r] of [[-22, 0, 15], [0, -8, 19], [22, 0, 15]]) { g.beginPath(); g.arc(cx + dx * k, cy + dy * k, r * k, 0, 7); g.fill(); } for (let i = 0; i < 5; i++) spr(g, 'drop', cx + (i - 2) * 11 * k, cy + 16 * k + ((time * 90 + i * 23) % 40) * k, 0, 0.26 * k); g.globalAlpha = 1; }
        drawChild(g, 'rahel', x - min(fw * 0.36, 128 * k), gy + 8 * k, k * 0.8, { t: time, mood: this.rm, wind: 0.2, armR: this.rm === 'think' ? -2.5 : null, hop: this.rm === 'joy' ? abs(sin(time * 7)) * 8 : 0 });
        if (lit >= 1) for (let i = 0; i < 4; i++) drawBird(g, x + (((time * 0.05 + i * 0.05) % 1.4) - 0.7) * -v.w, v.top + 60 + i * 9, 0.34, time, i);
    }
}
