import { cover, clouds, Twinkles, glow, planet, planetShade, spr, damp, clamp } from '../../render/backdrop.js';
import { drawChild, drawRose, drawButterfly, drawBird } from '../../render/characters.js';
import { sfx } from '../../core/audio.js';
import { t } from '../../core/i18n.js';
import { holdButton } from '../../core/input.js';
import { wrap } from './logic.js';
const { sin, cos, min, max } = Math;
const ICON = { water: 'can', pull: 'bao_1', bloom: 'flower_2', shelter: 'dome', clean: 'volcano', talk: 'heart' }, WORD = { watered: 4, pulled: 1, bloom: 5, sheltered: 6, cleaned: 7, talked: 0 };

export class B612View {
    constructor(logic, s) {
        this.L = logic; this.s = s; this.tw = new Twinkles(60, 0.8); this.phase = 0; this.move = 0; this.domeK = 0; this.windK = 0; this.mood = 'happy'; this.moodT = 0; this.shake = 0; this.rose = max(0, min(4, s.done < 1 ? 1 : s.done)); this.streaks = Array.from({ length: 16 }, (_, i) => ({ x: (i * 0.618) % 1, y: (i * 0.371) % 1, v: 0.7 + (i % 4) * 0.2 }));
        this.ui();
    }
    ui() {
        const logic = this.L, h = this.s.hud, c = logic.cfg; this.stop();
        h.goals(Object.keys(logic.goals).map(k => ({ id: k, icon: ICON[k], name: t('b612.goal.' + k), have: logic.goals[k].have, need: logic.goals[k].need })));
        h.hearts(logic.hearts, logic.maxHearts);
        const bar = h.controls('split');
        const left = h.button(bar, { cls: 'round', svg: 'left', label: t('b612.left') }), mid = h.group(bar), right = h.button(bar, { cls: 'round', svg: 'right', label: t('b612.right') });
        this.ends = [holdButton(left, () => logic.setWalk(-1), () => logic.setWalk(0)), holdButton(right, () => logic.setWalk(1), () => logic.setWalk(0))];
        this.bWater = h.button(mid, { cls: 'tool', sprite: 'can', text: t('b612.water'), on: () => logic.tool('water') });
        if (c.wind) this.bDome = h.button(mid, { cls: 'tool', sprite: 'dome', text: t('b612.dome'), on: () => logic.tool('dome') });
        if (c.talk) this.bTalk = h.button(mid, { cls: 'tool', sprite: 'heart', text: t('b612.talk'), on: () => logic.tool('talk') });
        if (logic.cfg.endless) h.score(logic.pulled); h.label(this.bDome, t(logic.dome ? 'b612.undome' : 'b612.dome'));
    }
    begin() { this.s.word(3); }
    layout(v) { this.R = min(v.w * 0.4, v.ph / 3.1, 300); this.k = this.R / 205; this.x = v.cx; this.y = v.top + v.ph / 2 + this.R * 0.46; }
    at(a, h = 0) { const q = a - this.L.pos; return [this.x + sin(q) * (this.R + h), this.y - cos(q) * (this.R + h)]; }
    secretPos() { const [x, y] = this.at(2.45, 14 * this.k); return { x, y, s: this.k * 0.85, rot: 2.45 - this.L.pos }; }
    pulse() { const L = this.L; this.bWater.classList.toggle('need', L.thirsty && !L.dome); this.bDome?.classList.toggle('need', !!L.wind && ((L.wind.phase === 'warn' && !L.dome) || (L.wind.phase === 'calm' && L.dome))); this.bTalk?.classList.toggle('need', L.lonely); }
    feel(m, sec = 1.6) { this.mood = m; this.moodT = sec; }
    event(type, d) {
        const { s, L } = this, fx = s.fx, T = k => t('b612.' + k); if (WORD[type] !== undefined) s.word(WORD[type]);
        const [rx, ry] = this.at(0, 50 * this.k), at = d.a !== undefined ? this.at(d.a, 16 * this.k) : null;
        switch (type) {
            case 'goal': s.hud.goal(d.k, L.goals[d.k].have); break;
            case 'thirsty': s.toast(T('thirsty')); break;
            case 'lonely': s.toast(T('lonely')); break;
            case 'watered': sfx('water'); fx.burst('drop', rx, ry, 14); this.feel('joy'); s.toast(T('watered'), 'good'); break;
            case 'notThirsty': sfx('tap'); s.toast(T('notThirsty')); break;
            case 'domeFirst': sfx('bad'); s.toast(T('domeFirst')); break;
            case 'notLonely': s.toast(T('notLonely')); break;
            case 'dome': sfx('glass'); fx.burst('spark', rx, ry, 10, '#d8f4ff'); s.hud.label(this.bDome, t(d.on ? 'b612.undome' : 'b612.dome')); break;
            case 'talked': sfx('good'); fx.burst('heart', rx, ry, 9); this.feel('joy'); { const l = t('b612.talked'), m = l[(Math.random() * l.length) | 0]; s.toast(m, 'good'); s.say(m); } break;
            case 'tug': sfx('tap'); fx.burst('soil', ...at, 6, '#7a4a2a'); break;
            case 'pulled': sfx('pull'); fx.burst('soil', ...at, 12, '#8a5a3a'); fx.burst('spark', ...at, 8, '#c8f08a'); this.feel('joy', 0.9); if (L.cfg.endless) s.hud.score(L.pulled); break;
            case 'flowerLost': sfx('bad'); fx.burst('leaf', ...at, 6); this.feel('sad', 2.4); s.toast(T('flowerLost'), 'bad'); s.say(T('flowerLost')); break;
            case 'bloom': sfx('bloom'); fx.burst('star', ...at, 10); s.toast(T('bloom'), 'good'); break;
            case 'smell': sfx('star'); fx.burst('heart', ...at, 2); this.feel('joy', 1); break;
            case 'grown': sfx('rumble'); this.shake = 1; fx.burst('soil', ...at, 22, '#6a3a2a', { v: 1.6 }); s.toast(T('grown'), 'bad'); break;
            case 'hurt': s.hud.hearts(L.hearts, L.maxHearts); if (d.why === 'wilt') { sfx('bad'); s.toast(T('wilt'), 'bad'); } this.feel('sad', 2); break;
            case 'sweep': sfx('sweep'); fx.burst('smoke', ...this.at(L.volcanoes[d.i].a, 48 * this.k), 7, '#6a6078'); break;
            case 'cleaned': sfx('good'); fx.burst('spark', ...this.at(L.volcanoes[d.i].a, 50 * this.k), 14, '#ffb04a'); s.toast(T('cleaned'), 'good'); break;
            case 'windSoon': sfx('wind'); s.toast(T('windSoon')); s.say(T('windSoon')); this.feel('surprised'); break;
            case 'sheltered': sfx('good'); s.toast(T('sheltered'), 'good'); this.feel('joy'); break;
            case 'windHit': sfx('bad'); s.toast(T('windHit'), 'bad'); this.feel('sad'); break;
            case 'over': if (d.win) { sfx('win'); this.feel('joy', 9); fx.burst('star', this.x, this.y - this.R, 26); } break;
        }
    }
    animate(dt) {
        const L = this.L; this.move = damp(this.move, L.moving ? 1 : 0, 10, dt); this.phase += dt * 10 * this.move; this.domeK = damp(this.domeK, L.dome ? 1 : 0, 9, dt); this.windK = damp(this.windK, L.wind?.phase === 'gust' ? 1 : L.wind?.phase === 'warn' ? 0.3 : 0, 3, dt);
        this.moodT -= dt; this.shake = max(0, this.shake - dt * 1.4); this.rose = damp(this.rose, min(4.2, max(1, this.s.done) + L.care), 1.5, dt); this.pulse();
    }
    pointer(type, x, y) {
        if (type !== 'down') return; const L = this.L, k = this.k, hit = (a, h, r) => { const [px, py] = this.at(a, h * k); return Math.hypot(x - px, y - py) - max(r * k, r > 30 ? 40 : 30); };
        const c = [...L.plants.map(p => ({ d: hit(p.a, 20 + p.grow * 40, 34 + p.grow * 24), go: () => L.goTo('plant', p.id) })), ...L.volcanoes.map(v => ({ d: hit(v.a, 28, 40), go: () => L.goTo('volcano', v.i) })), { d: hit(0, 50, 46), go: () => L.tool(L.lonely ? 'talk' : L.wind && ((L.wind.phase !== 'calm') !== L.dome) ? 'dome' : 'water') }].sort((a, b) => a.d - b.d)[0];
        if (c.d < 0) { sfx('tap'); this.s.fx.burst('spark', x, y, 4); c.go(); } else { const r = Math.hypot(x - this.x, y - this.y); if (r < this.R * 1.35) L.goTo('spot', wrap(Math.atan2(x - this.x, this.y - y) + L.pos)); }
    }
    key(c, down) {
        const L = this.L; if (c === 'ArrowLeft' || c === 'KeyA') { if (down) L.setWalk(-1); else if (L.walk < 0) L.setWalk(0); return true; } if (c === 'ArrowRight' || c === 'KeyD') { if (down) L.setWalk(1); else if (L.walk > 0) L.setWalk(0); return true; }
        if (!down) return false; if (c === 'Space' || c === 'Enter') { L.interact(); return true; } if (c === 'Digit1') { L.tool('water'); return true; } if (c === 'Digit2' && L.cfg.wind) { L.tool('dome'); return true; } if (c === 'Digit3' && L.cfg.talk) { L.tool('talk'); return true; } return false;
    }
    stop() { this.ends?.forEach(f => f()); }
    release() { this.stop(); }
    render(g, v, time) {
        const { L, R, k, x } = this, y = this.y + (v.reduced ? 0 : sin(this.shake * 40) * this.shake * 7), rot = -L.pos;
        cover(g, 'sky_b612', v, { ox: sin(rot) * 34, oy: cos(rot) * 12, ay: 0.55 }); this.tw.render(g, v, time, 0.9, sin(rot) * 20); clouds(g, v, time, [[0, 0.1, 0.12, 0.5, 5, 0.5], [2, 0.6, 0.3, 0.36, 3, 0.4], [1, 0.4, 0.72, 0.7, 8, 0.45]], 1, sin(rot) * 50);
        glow(g, x, y, R * 1.75, '255,180,140', 0.34); planet(g, 'planet_b612', x, y, R, rot); planetShade(g, x, y, R);
        const put = (a, fn, h = 0) => { const q = a - L.pos; if (cos(q) < -1.1) return; g.save(); g.translate(x, y); g.rotate(q); g.translate(0, -(R - 3 * k) - h); g.scale(k, k); fn(); g.restore(); };
        for (let i = 0; i < 15; i++) put(i * 0.419 + 0.2, () => spr(g, 'grass', 0, 4, sin(time * 1.6 + i) * 0.05 + this.windK * 0.35, 0.55 + (i % 3) * 0.16));
        const d = this.s.done; // планета украшается по мере путешествия
        if (d >= 1) [[-0.95, 1], [-1.2, 2], [1.12, 3], [2.3, 1], [-2.6, 2]].forEach(([a, n]) => put(a, () => spr(g, 'flower_' + n, 0, 3, sin(time * 1.3 + a) * 0.05 + this.windK * 0.3, 0.52)));
        if (d >= 3) put(-0.62, () => spr(g, 'bench', 0, 2, 0, 0.62));
        for (const vv of L.volcanoes) put(vv.a, () => { spr(g, 'volcano', 0, 3); const f = 0.8 + sin(time * 6 + vv.i) * 0.2; if (vv.soot < 0.98) glow(g, 0, -48, 26 * f, '255,150,60', 0.7 * (1 - vv.soot * 0.7)); if (vv.soot > 0.5) spr(g, 'soot', 0, -46, 0, clamp((vv.soot - 0.4) * 1.5) * 0.72); if (vv.soot >= 1) this.bubble(g, 'volcano', time, 0, -98); });
        const wl = clamp(1 - L.water / 0.4);
        put(0, () => { glow(g, 0, -50, 74, '255,120,150', 0.32); drawRose(g, 0, 3, 1, { t: time, stage: this.rose, wilt: wl * 0.9, mood: this.moodT > 0 ? this.mood : L.thirsty ? 'sad' : 'happy', dome: this.domeK, wind: this.domeK > 0.5 ? 0 : this.windK }); const n = L.lonely ? 'heart' : L.wind?.phase === 'warn' && !L.dome ? 'dome' : L.thirsty && !L.dome ? 'drop' : null; if (n) this.bubble(g, n, time, 34, -128); });
        for (const p of L.plants) put(p.a, () => {
            const age = clamp((L.time - p.born) * 2.5), sh = p.shake ? sin(time * 50) * 0.12 * p.shake : 0;
            if (p.kind === 'flower') { if (p.grow < 1) spr(g, 'sprout', 0, 3, sin(time * 2 + p.id) * 0.05, age * (0.66 + p.grow * 0.35)); else spr(g, 'flower_' + p.look, 0, 3, sin(time * 1.5 + p.id) * 0.06, 0.82); return; }
            const [n, a, b] = p.grow < 0.4 ? ['bao_1', 0.62, 1.05] : p.grow < 0.75 ? ['bao_2', 0.72, 1] : ['bao_3', 0.68, 0.95], q = p.grow < 0.4 ? p.grow / 0.4 : p.grow < 0.75 ? (p.grow - 0.4) / 0.35 : (p.grow - 0.75) / 0.25;
            if (p.grow > 0.8) g.translate(sin(time * 30) * 1.6, 0); spr(g, n, 0, 4, sh + sin(time * 1.8 + p.id) * 0.02, age * (a + (b - a) * q)); if (p.grow > 0.75) glow(g, 0, -60, 60, '255,90,60', 0.22 + sin(time * 8) * 0.1);
        });
        const act = L.act?.kind, water = act === 'water', pull = act === 'pull' || act === 'sweep';
        drawChild(g, 'rahel', x, y - R + 4 * k, k, { t: time, move: this.move, phase: this.phase, dir: water ? -1 : L.dir, mood: this.moodT > 0 && this.mood === 'sad' ? 'sad' : this.moodT > 0 ? 'joy' : 'happy', tilt: pull ? 0.12 : 0, armR: water ? -1.35 : pull ? -0.9 + sin(time * 22) * 0.35 : null, armL: pull ? -0.7 + sin(time * 22) * 0.3 : null, item: water ? { name: 'can', s: 0.72, rot: 0, } : null, wind: max(this.move, this.windK * 1.4) });
        if (d >= 2) for (let i = 0; i < 3; i++) { const [bx, by] = this.at(sin(time * 0.17 + i * 2.1) * 1.3 + i * 2, (66 + sin(time * 1.1 + i) * 22) * k); drawButterfly(g, bx, by, k * 0.62, time, i); }
        if (d >= 5) for (let i = 0; i < 4; i++) drawBird(g, v.w * (1.1 - ((time * 0.03 + i * 0.035) % 1.3)), v.top + 40 + i * 13 + sin(time + i) * 6, 0.36, time, i);
    }
    bubble(g, icon, time, x, y) { const b = sin(time * 4) * 3; g.save(); g.translate(x, y + b); g.fillStyle = 'rgba(255,250,235,.96)'; g.strokeStyle = 'rgba(80,40,60,.55)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 23, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(-13, 28, 5, 0, 7); g.fill(); spr(g, icon, 0, icon === 'dome' ? 17 : icon === 'volcano' ? 14 : icon === 'drop' ? 4 : 0, 0, icon === 'dome' ? 0.34 : icon === 'volcano' ? 0.44 : 0.82); g.restore(); }
    overlay(g, v, time) {
        if (this.windK < 0.03) return; g.lineCap = 'round'; for (const s of this.streaks) { const x = ((s.x + time * s.v * 0.9) % 1.4 - 0.2) * v.w, y = s.y * v.h, l = 70 + s.v * 90; g.strokeStyle = `rgba(230,245,255,${0.32 * this.windK})`; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - 14, x + l, y + sin(time * 3 + s.y * 9) * 9); g.stroke(); }
    }
}
