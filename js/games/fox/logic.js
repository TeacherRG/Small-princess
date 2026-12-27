// Лис: читать настроение, проявлять терпение, запоминать обряд
import { GameLogic } from '../base.js';
export const ANSWER = { curious: 'step', wary: 'still', sad: 'word', playful: 'play' };
export const GESTURES = ['paw', 'tail', 'ears', 'bow'];
const QUIET = 2.6;

export class FoxLogic extends GameLogic {
    constructor(cfg, o) {
        super(cfg, o); this.idx = -1; this.trust = 0; this.steps = 0; this.lock = 0; this.state = 'idle'; this.quiet = 0; this.mood = 'calm'; this.lives = cfg.endless ? 3 : Infinity; this.longest = 0;
        this.phases = cfg.phases.map(p => (p.lens ? { ...p, lens: p.lens.map(n => n + this.hard) } : p));
        this.total = cfg.phases.reduce((a, p) => a + (p.type === 'mood' ? p.need : p.lens ? p.lens.length * 2 : 12), 0);
    }
    start() { this.nextPhase(); }
    get phase() { return this.phases[this.idx]; }
    // Общая близость 0..1 — на сколько подпустил Лис
    get closeness() { return Math.min(1, this.steps / this.total); }
    after(sec, fn) { this.lock = sec / this.brisk; this.then = fn; }
    nextPhase() {
        this.idx++; if (!this.phase) { this.state = 'done'; if (this.cfg.finale) this.emit('tamed'); this.after(this.cfg.finale ? 5 * this.brisk : 1.4, () => this.finish(this.mistakes <= 1 ? 3 : this.mistakes <= 4 ? 2 : 1, this.steps)); return; }
        this.emit('phase', { type: this.phase.type });
        if (this.phase.type === 'mood') { this.trust = 0; this.state = 'mood'; this.newMood(); } else { this.seq = []; this.round = 0; this.mood = 'calm'; this.newRound(); }
    }
    newMood() { const m = this.phase.moods.filter(x => x !== this.mood); this.mood = this.pick(m); this.state = 'mood'; this.emit('mood', { mood: this.mood }); }
    act(a) {
        if (this.over || this.lock > 0) return false;
        if (this.state === 'quiet') { this.touch(); return false; }
        if (this.state !== 'mood') return false;
        if (a === ANSWER[this.mood]) {
            if (a === 'still') { this.state = 'quiet'; this.quiet = 0; this.emit('quiet'); return true; }
            this.reward(a); return true;
        }
        this.mistakes++; this.trust = Math.max(0, this.trust - 1); this.steps = Math.max(0, this.steps - 1); this.emit('wrong', { mood: this.mood, act: a }); this.lock = 1.1; this.then = null; return false;
    }
    // Любое касание во время тишины пугает Лиса: ждём сначала
    touch() { if (this.state === 'quiet' && this.quiet > 0.25) { this.quiet = 0; this.emit('startled'); } }
    reward(a) {
        this.trust++; this.steps++; this.emit('closer', { act: a, trust: this.trust, need: this.phase.need }); this.state = 'wait';
        this.after(1.7, () => (this.trust >= this.phase.need ? this.nextPhase() : this.newMood()));
    }
    newRound() {
        const len = this.phase.lens ? this.phase.lens[this.round] : this.round + 2 + this.hard;
        if (len === undefined) return this.nextPhase();
        while (this.seq.length < len) { const g = this.pick(GESTURES); if (this.seq.length < 2 || !(this.seq.at(-1) === g && this.seq.at(-2) === g)) this.seq.push(g); }
        this.show();
    }
    show() { this.state = 'show'; this.shown = -1; this.input = 0; this.gesture = null; this.showT = 0.9; this.emit('watch', { len: this.seq.length }); }
    gestureInput(g) {
        if (this.state !== 'repeat' || this.over || this.lock > 0) return false;
        this.emit('gesture', { g, by: 'child' });
        if (g !== this.seq[this.input]) { this.mistakes++; this.lives--; this.emit('ritualWrong', { want: this.seq[this.input] }); if (this.lives <= 0) { this.after(1.2, () => this.finish(1, this.longest)); this.state = 'wait'; return false; } this.state = 'wait'; this.after(1.3, () => this.show()); return false; }
        this.input++;
        if (this.input >= this.seq.length) { this.longest = Math.max(this.longest, this.seq.length); this.steps += 2; this.round++; this.state = 'wait'; this.emit('ritualOk', { len: this.seq.length }); this.after(1.6, () => this.newRound()); }
        return true;
    }
    update(dt) {
        if (this.over) return; this.time += dt;
        if (this.lock > 0) { this.lock -= dt; if (this.lock <= 0 && this.then) { const f = this.then; this.then = null; f(); } return; }
        if (this.state === 'quiet') { this.quiet += dt; if (this.quiet >= QUIET) { this.quiet = QUIET; this.reward('still'); } }
        else if (this.state === 'show') { this.showT -= dt * this.pace; if (this.showT <= 0) { this.shown++; if (this.shown >= this.seq.length) { this.state = 'repeat'; this.input = 0; this.emit('repeat'); } else { this.showT = 0.85; this.emit('gesture', { g: this.seq[this.shown], by: 'fox', i: this.shown }); } } }
    }
    get quietK() { return this.state === 'quiet' ? this.quiet / QUIET : 0; }
}
