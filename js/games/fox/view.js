import { cover, strip, clouds, glow, rays, spr, damp, lerp, ease, label } from '../../render/backdrop.js';
import { drawChild, drawFox, drawBird, drawButterfly } from '../../render/characters.js';
import { sfx } from '../../core/audio.js';
import { t, getLang, dirOf } from '../../core/i18n.js';
import { GESTURES } from './logic.js';
const { sin, min, max, abs, PI } = Math;
const ACTS = [['step', 'boot'], ['still', 'moon'], ['word', 'heart'], ['play', 'note']];

export class FoxView {
    constructor(logic, s) {
        this.L = logic; this.s = s; this.near = 0; this.phase = 0; this.move = 0; this.rm = 'happy'; this.rmT = 0; this.g = null; this.gk = 0; this.cg = null; this.cgk = 0; this.hop = 0; this.show = s.level <= 2; this.fin = 0; this.mode = null;
        this.ui();
    }
    ui() {
        const L = this.L; this.mode = null; if (L.cfg.endless) { this.s.hud.hearts(L.lives, 3); this.s.hud.score(L.longest); }
        this.controls((L.phase || L.cfg.phases[0]).type); this.enable(L.state === 'mood' || L.state === 'repeat'); this.trust(); if (L.state === 'repeat') this.s.hud.dots(L.seq.length, L.input - 1);
    }
    controls(mode) {
        if (this.mode === mode) return; this.mode = mode; const h = this.s.hud, bar = h.controls('split'); this.btn = {};
        const list = mode === 'mood' ? ACTS : GESTURES.map(g => [g, null]); const a = h.group(bar), b = h.group(bar);
        list.forEach(([id, sprite], i) => { this.btn[id] = h.button(i < 2 ? a : b, { cls: 'tool wide' + (mode === 'mood' ? '' : ' pad pad-' + id), sprite: mode === 'mood' ? sprite : null, svg: mode === 'mood' ? (id === 'step' ? 'foot' : id === 'still' ? 'hush' : null) : id, text: t('fox.' + id), on: () => this.press(id) }); });
        this.enable(false);
    }
    enable(on) { for (const b of Object.values(this.btn)) b.classList.toggle('wait', !on); }
    press(id) {
        const L = this.L; if (this.mode === 'mood') L.act(id); else { if (L.gestureInput(id)) { this.cg = id; this.cgk = 0; } }
    }
    begin() { this.s.word(0); }
    layout(v) { this.k = min(v.ph / 330, v.w / 430, 1.55); this.gy = v.top + v.ph * 0.84; this.fx = v.cx + min(v.w * 0.24, 250); this.rx0 = v.cx - min(v.w * 0.38, 420); this.v = v; }
    get rx() { return lerp(this.rx0, this.fx - 74 * this.k, ease(this.near)); }
    secretPos() { return { x: this.v.cx - min(this.v.w * 0.1, 120), y: this.gy - 40 * this.k, s: this.k * 0.62 }; }
    trust() { const p = this.L.phase; this.s.hud.goals(p && p.type === 'mood' ? [{ id: 'trust', icon: 'heart', name: t('fox.trust'), have: this.L.trust, need: p.need }] : []); }
    event(type, d) {
        const { s, L } = this, F = k => t('fox.' + k), fx = s.fx, hx = this.fx, hy = this.gy - 120 * this.k;
        switch (type) {
            case 'phase': this.controls(d.type); this.trust(); break;
            case 'mood': this.enable(true); sfx(d.mood === 'playful' ? 'fox' : 'tick'); if (this.show) { s.toast(F('mood.' + d.mood)); s.say(F('mood.' + d.mood)); } break;
            case 'quiet': this.rmFeel('sleepy', 3); s.toast(F('quiet')); s.word(7); break;
            case 'startled': sfx('bad'); s.toast(F('startled'), 'bad'); this.hop = 1; this.rmFeel('surprised', 0.9); break;
            case 'closer': this.enable(false); sfx('good'); fx.burst('heart', hx, hy, 7); this.rmFeel('joy'); this.trust(); s.toast(F('good.' + d.act), 'good'); s.word({ step: 6, still: 3, word: 2, play: 1 }[d.act]); break;
            case 'wrong': sfx('bad'); this.hop = 1; this.rmFeel('surprised'); this.trust(); this.show = true; s.toast(F('bad.' + d.mood), 'bad'); s.say(F('bad.' + d.mood)); break;
            case 'watch': this.enable(false); s.hud.dots(L.seq.length, -1); s.toast(F('watch')); break;
            case 'gesture': sfx(d.g); if (d.by === 'fox') { this.g = d.g; this.gk = 0; s.hud.dots(L.seq.length, d.i); this.flash(d.g); } else this.flash(d.g); if (d.by === 'child') setTimeout(() => !s.closed && L.state !== 'show' && s.hud.dots(L.seq.length, L.input - 1), 0); break;
            case 'repeat': this.enable(true); s.hud.dots(L.seq.length, -1); s.toast(F('repeat')); break;
            case 'ritualWrong': this.enable(false); setTimeout(() => sfx('bad'), 120); this.rmFeel('think'); s.toast(F('again'), 'bad'); if (L.cfg.endless) s.hud.hearts(L.lives, 3); break;
            case 'ritualOk': this.enable(false); sfx('good'); fx.burst('star', hx, hy, 10); fx.burst('heart', hx, hy, 5); this.rmFeel('joy', 1.8); s.toast(F('nice'), 'good'); s.word(4); if (L.cfg.endless) s.hud.score(L.longest); break;
            case 'tamed': this.enable(false); this.fin = 0.001; sfx('win'); s.hud.goals([]); s.hud.quote(F('final')); s.say(F('final')); s.word(1); break;
            case 'over': if (!L.cfg.finale) sfx('win'); this.rmFeel('joy', 9); fx.burst('heart', hx, hy, 14); break;
        }
    }
    flash(g) { const b = this.btn[g]; if (!b) return; b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 380); }
    rmFeel(m, sec = 1.4) { this.rm = m; this.rmT = sec; }
    animate(dt) {
        const L = this.L, to = this.fin ? 1 : L.closeness * 0.86; const b = this.near; this.near = damp(this.near, to, 1.6, dt); this.move = damp(this.move, min(1, abs(this.near - b) / dt * 9), 8, dt); this.phase += dt * 9 * this.move; this.rmT -= dt; this.hop = max(0, this.hop - dt * 2);
        if (this.g) { this.gk += dt * 1.3; if (this.gk >= 1) this.g = null; } if (this.cg) { this.cgk += dt * 2.2; if (this.cgk >= 1) this.cg = null; } if (this.fin) this.fin = min(1, this.fin + dt * 0.5);
        if (this.fin && Math.random() < dt * 5) this.s.fx.burst('heart', (this.rx + this.fx) / 2, this.gy - 110 * this.k, 1, '', { r: 50 }); if (Math.random() < dt * 2) this.s.fx.burst('dust', Math.random() * this.v.w, this.gy - Math.random() * 160, 1, '#ffe6a0');
    }
    pointer(type) { if (type === 'down') this.L.touch(); }
    key(c, down) { if (!down) return false; if (this.L.state === 'quiet') { this.L.touch(); return true; } const i = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(c), ids = Object.keys(this.btn); if (i >= 0) { this.press(ids[i]); return true; } const m = { ArrowRight: 0, Space: 1, ArrowUp: 2, ArrowDown: 3 }[c]; if (this.mode === 'mood' && m !== undefined) { this.press(ids[m]); return true; } return false; }
    render(g, v, time) {
        const { L, k, gy, fx } = this, rx = this.rx, sh = this.near * 40;
        cover(g, 'sky_fox', v, { ox: -sh * 0.25, ay: 0.62 }); rays(g, v.w * 0.62, gy - v.ph * 0.5, max(v.w, v.h) * 0.7, v.reduced ? 0 : time, '255,240,190', 0.13); clouds(g, v, time, [[1, 0.2, 0.1, 0.55, 5, 0.5], [0, 0.7, 0.22, 0.4, 3, 0.4]]);
        for (let i = 0; i < 5; i++) drawBird(g, v.w * (1.15 - ((time * 0.022 + i * 0.03) % 1.35)), v.top + 26 + abs(i - 2) * 11, 0.26, time, i);
        strip(g, 'fox_hills', v, gy + 4, { h: min(v.ph * 0.52, 300), ox: -sh * 0.5 });
        const i = v.h - gy + 34; strip(g, 'fox_ground', v, v.h + 10, { h: max(i + 26, 150), ox: -sh }); spr(g, 'tree', min(fx + 104 * k, v.w - 34 * k) - sh * 0.6, gy - 24 * k, sin(time * 0.7) * 0.006, k);
        const fd = this.hop * 14 * k, mood = this.fin || L.over ? 'joy' : L.state === 'mood' || L.state === 'quiet' ? L.mood : L.lock > 0 && L.state === 'wait' && this.rmT > 0 && this.rm === 'joy' ? 'joy' : 'calm';
        const fxNow = fx + fd - this.fin * 14 * k;
        glow(g, fxNow, gy - 60 * k, 120 * k, '255,220,140', 0.25);
        const jy = this.cg === 'bow' ? 6 : 0; drawChild(g, 'rahel', rx, gy + 4 + jy, k * 0.93, { t: time, move: this.move, phase: this.phase, mood: this.rmT > 0 ? this.rm : L.state === 'quiet' ? 'sleepy' : 'happy', wind: 0.4, tilt: this.cg === 'bow' ? sin(this.cgk * PI) * 0.35 : this.cg === 'ears' ? sin(this.cgk * PI * 4) * 0.16 : 0, armR: this.cg === 'paw' ? -1.6 * sin(this.cgk * PI) : this.fin > 0.3 ? -0.95 : null, armL: this.cg === 'tail' ? 0.4 + sin(this.cgk * PI * 5) * 0.6 : null, hop: L.mood === 'playful' && this.rm === 'joy' && this.rmT > 0 ? abs(sin(time * 7)) * 12 : 0 });
        drawFox(g, fxNow, gy + 6, k, { t: time, mood, gest: this.g, gk: this.gk, hop: this.hop * 16, lx: this.fin ? -0.8 : -0.55 });
        for (let q = 0; q < 2; q++) drawButterfly(g, v.cx + sin(time * 0.3 + q * 3) * v.w * 0.3, gy - (110 + sin(time * 0.9 + q) * 34) * k, 0.55 * k, time, q);
        const n = Math.ceil(v.w / 74) + 1; for (let q = 0; q < n; q++) spr(g, 'wheatclump', q * 74 - 14 - sh * 0.5, v.h - v.bottom + 66 + (q % 2) * 14, sin(time * 1.2 + q * 0.8) * 0.045, 0.72 + (q % 3) * 0.12);
        if (this.fin) { g.fillStyle = `rgba(255,190,110,${this.fin * 0.16})`; g.fillRect(0, 0, v.w, v.h); }
        if (L.state === 'quiet') { const r = 74 * k, y = gy - 78 * k; g.lineWidth = 7; g.lineCap = 'round'; g.strokeStyle = 'rgba(40,18,60,.35)'; g.beginPath(); g.arc(rx, y, r + 22, 0, PI * 2); g.stroke(); g.strokeStyle = '#ffe28a'; g.beginPath(); g.arc(rx, y, r + 22, -PI / 2, -PI / 2 + PI * 2 * L.quietK); g.stroke(); }
        if (this.show && L.state === 'mood') label(g, t('fox.mood.' + L.mood), min(fx, v.w - 100), gy - 168 * k, 15, { dir: dirOf(getLang()) });
    }
}
