import { cover, clouds, Twinkles, glow, planet, spr, damp, clamp, lerp, label } from '../../render/backdrop.js';
import { drawChild, drawLamper } from '../../render/characters.js';
import { sfx, beat, muteTheme } from '../../core/audio.js';
import { t, getLang, dirOf } from '../../core/i18n.js';
import { LEAD } from './logic.js';
const { sin, min, max, PI, abs } = Math;
const SPR = { moon: 'moon', sun: 'sun', bell: 'note' };

export class LampView {
    constructor(logic, s) {
        this.L = logic; this.s = s; this.tw = new Twinkles(70, 0.8); this.night = 0; this.glow = 0; this.reach = 0; this.pop = null; this.pulse = 0; this.mood = 'happy'; this.moodT = 0; this.bells = 0; this.said = null; this.ghosts = [];
        this.ui();
    }
    ui() {
        const logic = this.L, h = this.s.hud, bar = h.controls('split'), a = h.group(bar), b = h.group(bar), hasBell = logic.notes.some(n => n.kind === 'bell');
        this.btn = { moon: h.button(a, { cls: 'tool big night', sprite: 'moon', text: t('lamp.on'), press: () => this.press('moon') }), sun: h.button(hasBell ? a : b, { cls: 'tool big day', sprite: 'sun', text: t('lamp.off'), press: () => this.press('sun') }) };
        if (hasBell) this.btn.bell = h.button(b, { cls: 'tool big ring', sprite: 'bell', text: t('lamp.bell'), press: () => this.press('bell') });
        if (logic.cfg.lives) { h.hearts(logic.lives, logic.cfg.lives); h.score(logic.maxCombo); } else h.goals([{ id: 'n', icon: 'lantern', name: t('planet.lamplighter.name'), have: logic.judged, need: logic.playable, quiet: true }]);
    }
    begin() { muteTheme(true); this.s.word(6); }
    stop() { muteTheme(false); }
    destroy() { muteTheme(false); }
    press(k) { const r = this.L.press(k); if (!r && !this.L.over) sfx('tick'); const b = this.btn[k === 'toggle' ? 'moon' : k]; b?.classList.add('lit'); setTimeout(() => b?.classList.remove('lit'), 140); }
    layout(v) { this.v = v; this.k = min(v.ph / 330, v.w / 330, 1.7); this.gy = v.top + v.ph * 0.93; this.R = max(v.w * 0.62, 330 * this.k); this.lx = v.cx; this.ly = this.gy - 163 * this.k * 1.02; }
    secretPos() { return { x: this.v.cx - min(this.v.w * 0.41, 250 * this.k), y: this.gy - 30 * this.k + this.drop(min(this.v.w * 0.41, 250 * this.k)), s: this.k * 0.7 }; }
    drop(dx) { return this.R - Math.sqrt(max(0, this.R * this.R - dx * dx)); }
    pos(n) { const q = (n.t - this.L.time) / LEAD, span = max(this.v.w * 0.56, 230 * this.k); return [this.lx + q * span, this.ly - sin(clamp(q) * PI * 0.92) * min(this.v.ph * 0.17, 90)]; }
    event(type, d) {
        const { s, L } = this, fx = s.fx;
        if (type === 'beat') { beat(d.i, d.i % 4 === 0); this.pulse = 1; return; }
        if (type === 'demo') { this.play(d.n.kind); fx.burst('spark', this.lx, this.ly, 8, '#cfe0ff'); this.reach = 1; return; }
        if (type === 'hit') {
            const ok = d.q === 'perfect' || d.q === 'good', [x, y] = this.pos(d.n);
            if (ok) { this.play(d.n.kind); this.reach = 1; this.feel('joy', 0.7); fx.burst(d.n.kind === 'bell' ? 'note' : 'star', this.lx, this.ly, d.q === 'perfect' ? 9 : 4); s.word({ moon: L.hits > 6 ? 5 : 0, sun: L.hits > 6 ? 4 : 2, bell: 7 }[d.n.kind]); if (L.combo && L.combo % 10 === 0) { sfx('combo'); s.toast(t('lamp.combo', { n: L.combo }), 'good'); } }
            else { sfx('drop'); this.feel('think', 0.9); this.ghosts.push({ n: d.n, x, y, l: 0.7 }); }
            this.pop = { text: t('lamp.' + d.q), k: 0, ok }; if (L.cfg.lives) { s.hud.hearts(L.lives, L.cfg.lives); s.hud.score(L.maxCombo); } else s.hud.goal('n', L.judged); return;
        }
        if (type === 'over') { muteTheme(false); if (d.win) { sfx('win'); this.feel('joy', 9); fx.burst('star', this.lx, this.ly, 24); } else sfx('soft'); }
    }
    play(kind) { sfx(kind === 'moon' ? 'light' : kind === 'sun' ? 'out' : 'ring'); if (kind === 'bell') this.bells = 1; }
    feel(m, sec) { this.mood = m; this.moodT = sec; }
    animate(dt) {
        const L = this.L; this.night = damp(this.night, L.night, 5, dt); this.glow = damp(this.glow, L.lampOn ? 1 : 0, 12, dt); this.reach = max(0, this.reach - dt * 2.4); this.pulse = max(0, this.pulse - dt * 4); this.moodT -= dt; this.bells = max(0, this.bells - dt * 1.6); if (this.pop && (this.pop.k += dt * 1.5) > 1) this.pop = null;
        for (let i = this.ghosts.length - 1; i >= 0; i--) { const q = this.ghosts[i]; q.l -= dt; q.y += dt * 120; if (q.l <= 0) this.ghosts.splice(i, 1); }
        if (L.cfg.echo && this.s.begun && !L.over) { const st = L.listening; if (st !== this.said) { this.said = st; this.s.toast(t(st ? 'lamp.listenNow' : 'lamp.repeat')); this.btn && Object.values(this.btn).forEach(b => b.classList.toggle('wait', st)); } }
    }
    pointer(type) { if (type === 'down') this.press('toggle'); }
    key(c, down) { const k = { ArrowLeft: 'moon', Digit1: 'moon', KeyA: 'moon', ArrowRight: 'sun', Digit2: 'sun', KeyD: 'sun', ArrowUp: 'bell', Digit3: 'bell', KeyW: 'bell', Space: 'toggle' }[c]; if (!k || !down) return !!k; if (k !== 'bell' || this.btn.bell) this.press(k); return true; }
    render(g, v, time) {
        const { L, k, lx, ly, gy, R } = this, n = this.night, turn = v.reduced ? 0 : L.time * 0.12;
        cover(g, 'sky_night', v, { ox: sin(turn) * 30 }); this.tw.render(g, v, time, n); if (n < 0.99) cover(g, 'sky_day', v, { a: 1 - n, ox: sin(turn) * 30 }); clouds(g, v, time, [[0, 0.2, 0.16, 0.5, 14, 0.75], [1, 0.75, 0.34, 0.42, 9, 0.6], [2, 0.5, 0.05, 0.6, 18, 0.6]], 1 - n * 0.65);
        glow(g, lx, gy + R * 0.7, R * 1.5, n > 0.5 ? '120,150,255' : '255,220,160', 0.3); planet(g, 'planet_lamp', lx, gy + R, R, turn * 1.6); if (n > 0) { g.fillStyle = `rgba(16,14,70,${n * 0.36})`; g.beginPath(); g.arc(lx, gy + R, R, 0, 7); g.fill(); }
        const put = (dx, fn) => { const y = gy + this.drop(abs(dx)); fn(lx + dx, y, Math.asin(clamp(dx / R, -1, 1))); };
        for (let i = -4; i <= 4; i++) put(i * 38 * k + 9, (x, y, r) => spr(g, 'grass', x, y + 4, r + sin(time * 1.5 + i) * 0.06, 0.6 * k)); put(min(v.w * 0.4, 182 * k), (x, y, r) => spr(g, 'bench', x, y + 3, r, 0.8 * k));
        // Свет фонаря
        if (this.glow > 0.02) { const f = 1 + sin(time * 13) * 0.03; glow(g, lx, ly, 200 * k * f, '255,214,120', 0.62 * this.glow); g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(255,220,140,${0.13 * this.glow})`; g.beginPath(); g.moveTo(lx - 12 * k, ly + 20 * k); g.lineTo(lx + 12 * k, ly + 20 * k); g.lineTo(lx + 105 * k, gy + 16 * k); g.lineTo(lx - 105 * k, gy + 16 * k); g.fill(); g.globalCompositeOperation = 'source-over'; }
        spr(g, 'lamppost', lx, gy + 2, 0, k * 1.02); if (this.glow > 0.02) { g.globalAlpha = this.glow; g.fillStyle = '#fff3b8'; g.beginPath(); g.moveTo(lx - 13 * k, ly - 24 * k); g.lineTo(lx + 13 * k, ly - 24 * k); g.lineTo(lx + 9 * k, ly + 16 * k); g.lineTo(lx - 9 * k, ly + 16 * k); g.fill(); glow(g, lx, ly, 46 * k, '255,240,190', 0.95 * this.glow); g.globalAlpha = 1; }
        spr(g, 'bell', lx + 24 * k, ly + 30 * k, sin(time * 24) * this.bells * 0.5, 0.42 * k);
        put(-62 * k, (x, y, r) => drawLamper(g, x, y + 3, k * 0.86, { t: time, reach: Math.sin(min(1, this.reach) * PI * 0.5), mood: L.over ? 'joy' : this.moodT > 0 ? this.mood : 'happy', tap: this.pulse, rot: r }));
        put(min(v.w * 0.3, 108 * k), (x, y) => drawChild(g, 'rahel', x, y + 3, k * 0.72, { t: time, dir: -1, mood: this.moodT > 0 ? this.mood : 'happy', hop: this.pulse * 5 * k, wind: 0.5, armR: this.moodT > 0 && this.mood === 'joy' ? -2.4 : null }));
        // Дорожка и ноты
        g.strokeStyle = `rgba(255,244,214,${0.32})`; g.lineWidth = 2.5; g.setLineDash([2, 11]); g.lineCap = 'round'; g.beginPath(); for (let i = 0; i <= 20; i++) { const [x, y] = this.pos({ t: L.time + LEAD * i / 20 }); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.setLineDash([]);
        const rr = 31 * k; g.strokeStyle = 'rgba(255,248,225,.95)'; g.lineWidth = 3 + this.pulse * 2; g.beginPath(); g.arc(lx, ly, rr + this.pulse * 3, 0, 7); g.stroke();
        const next = L.notes.find(q => !q.done); if (next && next.t - L.time < 1.1 && !next.hidden) { const q = clamp((next.t - L.time) / 1.1); g.strokeStyle = next.kind === 'moon' ? `rgba(190,205,255,${1 - q})` : next.kind === 'sun' ? `rgba(255,200,90,${1 - q})` : `rgba(255,240,170,${1 - q})`; g.lineWidth = 4; g.beginPath(); g.arc(lx, ly, lerp(rr, rr * 2.7, q), 0, 7); g.stroke(); }
        for (const q of L.notes) { if (q.t - L.time > LEAD * 1.05) break; if (q.done) continue; const [x, y] = this.pos(q), s = k * (0.62 + clamp(1 - (q.t - L.time) / LEAD) * 0.22), a = clamp((LEAD * 1.05 - (q.t - L.time)) * 3); if (q.hidden) { g.globalAlpha = 0.95 * a; g.fillStyle = 'rgba(245,240,255,.95)'; for (const [dx, dy, r] of [[-12, 3, 12], [0, -4, 15], [13, 3, 12]]) { g.beginPath(); g.arc(x + dx * k, y + dy * k, r * k, 0, 7); g.fill(); } g.globalAlpha = 1; label(g, '?', x, y, 17 * k, { color: '#5a4a8a', stroke: 'rgba(255,255,255,.9)' }); } else { spr(g, SPR[q.kind], x, y, q.kind === 'sun' ? time * 0.6 : 0, s * (q.kind === 'bell' ? 1.5 : 1), undefined, a); if (q.demo) { g.strokeStyle = 'rgba(200,215,255,.8)'; g.lineWidth = 2; g.beginPath(); g.arc(x, y, 30 * s, 0, 7); g.stroke(); } } }
        for (const q of this.ghosts) spr(g, SPR[q.n.kind], q.x, q.y, 0, k * 0.55, undefined, q.l * 0.7);
        if (this.pop) label(g, this.pop.text, lx, ly - 58 * k - this.pop.k * 26, 20 * min(1.3, k), { a: 1 - this.pop.k * this.pop.k, color: this.pop.ok ? '#fff0a0' : '#ffd0d0', dir: dirOf(getLang()) });
    }
}
