// Звуковой мир на чистом WebAudio: темы планет, атмосфера и эффекты. Без внешних библиотек.
let ac = null, master, musicBus, sfxBus, ambBus, duck, verb, noiseBuf;
const vol = { music: 0.6, sfx: 0.8, mute: false };
let theme = null, ambId = null, ambNodes = [], timer = null, nextT = 0, step = 0, wanted = null, wantedAmb = null, muteMusic = false;

const f = m => 440 * Math.pow(2, (m - 69) / 12);
export const audioReady = () => !!ac && ac.state === 'running';

export function initAudio() {
    if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ac = new AC(); } catch { return; }
    master = ac.createGain(); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
    master.connect(comp); comp.connect(ac.destination);
    duck = ac.createGain(); duck.connect(master);
    musicBus = ac.createGain(); musicBus.connect(duck); ambBus = ac.createGain(); ambBus.connect(duck); sfxBus = ac.createGain(); sfxBus.connect(master);
    // Мягкий зал
    const len = ac.sampleRate * 1.8, ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb = ac.createConvolver(); verb.buffer = ir; const vg = ac.createGain(); vg.gain.value = 0.22; verb.connect(vg); vg.connect(duck);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const nd = noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    apply();
    if (wanted) playTheme(wanted); if (wantedAmb) ambience(wantedAmb);
}
function apply() {
    if (!ac) return; const t = ac.currentTime;
    master.gain.setTargetAtTime(vol.mute ? 0 : 1, t, 0.03);
    musicBus.gain.setTargetAtTime(vol.music * 0.5 * (muteMusic ? 0 : 1), t, 0.25); ambBus.gain.setTargetAtTime(vol.music * 0.55, t, 0.1); sfxBus.gain.setTargetAtTime(vol.sfx * 0.7, t, 0.03);
}
export function setVolumes(v) { Object.assign(vol, v); apply(); }
export function duckMusic(on) { if (ac) duck.gain.setTargetAtTime(on ? 0.3 : 1, ac.currentTime, 0.15); }
export function muteTheme(on) { muteMusic = on; apply(); }
export function suspendAudio(on) { if (ac) (on ? ac.suspend() : ac.resume()).catch(() => {}); }

function voice(type, freq, t, dur, gain, { bus = sfxBus, a = 0.008, cut = 0, to = 0, wet = 0, detune = 0 } = {}) {
    if (!ac) return;
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let n = o; if (cut) { const fl = ac.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = cut; o.connect(fl); n = fl; }
    n.connect(g); g.connect(bus); if (wet) { const w = ac.createGain(); w.gain.value = wet; g.connect(w); w.connect(verb); }
    o.start(t); o.stop(t + dur + 0.05);
}
function noise(t, dur, gain, freq, { q = 1, to = 0, type = 'bandpass', bus = sfxBus, a = 0.02 } = {}) {
    if (!ac) return;
    const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(freq, t); fl.Q.value = q; if (to) fl.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
const bell = (m, t, d = 0.9, g = 0.16, bus) => { voice('sine', f(m), t, d, g, { bus, wet: 0.5 }); voice('sine', f(m) * 2.76, t, d * 0.4, g * 0.25, { bus }); };
const pluck = (m, t, d = 0.5, g = 0.13, bus) => { voice('triangle', f(m), t, d, g, { bus, cut: 2600, wet: 0.35 }); voice('sine', f(m + 12), t, d * 0.4, g * 0.3, { bus }); };

const SFX = {
    tap: t => voice('sine', 520, t, 0.09, 0.12, { to: 700 }),
    page: t => noise(t, 0.28, 0.12, 1800, { to: 5200, q: 0.7 }),
    good: t => { bell(76, t, 0.5); bell(83, t + 0.09, 0.7); },
    bad: t => { voice('triangle', f(57), t, 0.22, 0.14, { cut: 900 }); voice('triangle', f(53), t + 0.13, 0.35, 0.14, { cut: 800 }); },
    water: t => { for (let i = 0; i < 7; i++) voice('sine', 700 + Math.random() * 900, t + i * 0.07, 0.1, 0.07, { to: 1400 + Math.random() * 500 }); noise(t, 0.6, 0.06, 3200); },
    pull: t => { noise(t, 0.12, 0.18, 500, { q: 0.8 }); voice('sine', 180, t + 0.03, 0.16, 0.2, { to: 520 }); },
    sweep: t => { for (let i = 0; i < 3; i++) noise(t + i * 0.16, 0.14, 0.13, 2400, { to: 900 }); },
    wind: t => noise(t, 3.4, 0.2, 380, { q: 2.2, to: 900, a: 1 }),
    glass: t => { bell(96, t, 0.7, 0.07); bell(91, t + 0.05, 0.6, 0.06); },
    rumble: t => { noise(t, 0.9, 0.35, 90, { type: 'lowpass' }); voice('sine', 70, t, 0.7, 0.3, { to: 38 }); },
    bloom: t => [72, 76, 79, 84].forEach((m, i) => bell(m, t + i * 0.07, 0.7, 0.11)),
    star: t => { bell(84 + ((Math.random() * 3) | 0) * 2, t, 0.6, 0.12); },
    drop: t => pluck(67, t, 0.3, 0.14),
    combo: t => [79, 83, 86, 91].forEach((m, i) => bell(m, t + i * 0.05, 0.6, 0.1)),
    light: t => { voice('triangle', f(67), t, 0.5, 0.17, { wet: 0.5 }); bell(79, t + 0.02, 0.8, 0.13); },
    out: t => { voice('triangle', f(60), t, 0.4, 0.17, { wet: 0.4 }); bell(72, t + 0.02, 0.5, 0.09); },
    ring: t => { bell(91, t, 1.1, 0.13); bell(95, t + 0.03, 0.8, 0.06); },
    tick: t => voice('sine', 1200, t, 0.04, 0.03),
    fox: t => { voice('sawtooth', 620, t, 0.12, 0.05, { to: 880, cut: 1700 }); voice('sawtooth', 700, t + 0.14, 0.14, 0.05, { to: 520, cut: 1600 }); },
    paw: t => pluck(60, t, 0.5, 0.2), tail: t => pluck(64, t, 0.5, 0.2), ears: t => pluck(67, t, 0.5, 0.2), bow: t => pluck(72, t, 0.5, 0.2),
    unlock: t => [67, 71, 74, 79, 83].forEach((m, i) => bell(m, t + i * 0.09, 0.9, 0.12)),
    secret: t => [88, 86, 88, 93].forEach((m, i) => bell(m, t + i * 0.1, 0.6, 0.1)),
    win: t => { [60, 64, 67, 72, 76, 79].forEach((m, i) => { pluck(m, t + i * 0.1, 0.8, 0.14); }); [72, 76, 79, 84].forEach(m => bell(m, t + 0.66, 1.6, 0.09)); },
    soft: t => { [67, 64, 60].forEach((m, i) => pluck(m, t + i * 0.17, 0.7, 0.12)); }
};
export function sfx(name) { if (ac && ac.state === 'running' && SFX[name]) SFX[name](ac.currentTime + 0.005); }
// Аккомпанемент ритм-игры: басовая доля + аккорд
export function beat(i, strong) {
    if (!ac || ac.state !== 'running') return; const t = ac.currentTime + 0.005, ch = [[48, 55, 60, 64], [45, 52, 60, 64], [41, 53, 57, 60], [43, 50, 59, 62]][(i >> 2) % 4];
    if (strong) { voice('triangle', f(ch[0]), t, 0.42, 0.24, { cut: 700, bus: duck ? sfxBus : undefined }); noise(t, 0.04, 0.06, 5200); } else { pluck(ch[1 + (i % 3)] + 12, t, 0.28, 0.07); noise(t, 0.025, 0.03, 8000); }
}

// Темы: bpm, аккорды (миди-ноты), мелодия по восьмым (null — пауза)
const _ = null;
const THEMES = {
    title: { bpm: 72, ch: [[53, 60, 65, 69], [50, 57, 62, 65], [46, 58, 62, 65], [48, 55, 60, 64]], mel: [72, _, _, 69, _, 65, 67, _, 69, _, _, _, 65, _, 62, _, 74, _, _, 70, _, 69, 65, _, 67, _, _, _, _, _, _, _], inst: bell, arp: 1 },
    b612: { bpm: 80, ch: [[48, 55, 60, 64], [45, 52, 60, 64], [41, 53, 57, 60], [43, 50, 59, 62]], mel: [76, _, 79, _, _, 76, 74, _, 72, _, _, 69, _, _, 72, _, 69, _, 72, _, _, 77, 76, _, 74, _, _, _, _, _, 71, _], inst: pluck, arp: 1 },
    king: { bpm: 92, ch: [[50, 57, 62, 66], [47, 54, 62, 66], [43, 55, 59, 62], [45, 52, 61, 64]], mel: [74, _, 74, 76, 78, _, 74, _, 73, _, 71, _, 69, _, _, _, 71, _, 71, 73, 74, _, 79, _, 76, _, 73, _, 69, _, _, _], inst: pluck, arp: 0.5 },
    businessman: { bpm: 104, ch: [[45, 52, 57, 60], [50, 57, 60, 65], [43, 55, 59, 62], [48, 55, 60, 64]], mel: [69, 72, _, 76, _, 72, 69, _, 74, _, 77, _, 74, _, 72, _, 71, _, 74, 71, _, 67, 71, _, 72, _, _, 76, _, _, 72, _], inst: pluck, arp: 1 },
    lamplighter: { bpm: 84, ch: [[48, 55, 60, 64], [45, 52, 60, 64], [41, 53, 57, 60], [43, 50, 59, 62]], mel: [67, _, _, 72, _, _, 76, _, 74, _, _, 72, _, _, 69, _, 72, _, _, 69, _, _, 65, _, 67, _, _, _, _, _, _, _], inst: bell, arp: 0.5 },
    fox: { bpm: 69, ch: [[43, 55, 59, 62], [40, 52, 59, 62], [48, 55, 60, 64], [50, 54, 57, 62]], mel: [71, _, _, 74, _, _, 79, _, 78, _, 76, _, _, _, 74, _, 76, _, _, 72, _, _, 67, _, 69, _, _, 74, _, _, _, _], inst: pluck, arp: 1 }
};
function sched() {
    if (!ac || !theme || ac.state !== 'running') return;
    const T = THEMES[theme], e = 30 / T.bpm;
    if (nextT < ac.currentTime) nextT = ac.currentTime + 0.05;
    while (nextT < ac.currentTime + 0.35) {
        const i = step % 32, bar = Math.floor(step / 8) % 4, ch = T.ch[bar], loop = Math.floor(step / 32) % 4;
        if (i % 8 === 0) { for (const m of ch.slice(1)) for (const d of [-6, 6]) voice('triangle', f(m), nextT, e * 8.6, 0.022, { bus: musicBus, a: e * 2.4, cut: 1100, detune: d }); voice('sine', f(ch[0]), nextT, e * 6, 0.11, { bus: musicBus, a: 0.05 }); }
        if (T.arp === 1 || i % 2 === 0) pluck(ch[1 + ([0, 1, 2, 1][i % 4])] + 12, nextT, 0.55, 0.026, musicBus);
        const n = T.mel[i]; if (n && loop !== 3) T.inst(n + (loop === 2 && T.inst === bell ? 12 : 0), nextT, 1.1, 0.075, musicBus);
        nextT += e; step++;
    }
}
export function playTheme(name) {
    wanted = name; if (!ac || theme === name) return;
    theme = name; step = 0; nextT = ac.currentTime + 0.3; clearInterval(timer); if (name) timer = setInterval(sched, 90);
}
const AMB = { wind: [[320, 1.2, 0.05, 0.13]], leaves: [[900, 0.8, 0.028, 0.22], [260, 1, 0.03, 0.09]], hall: [[180, 1.4, 0.05, 0.05]], space: [[140, 2, 0.05, 0.07], [2400, 6, 0.006, 0.17]] };
export function ambience(name) {
    wantedAmb = name; if (!ac || ambId === name) return; ambId = name;
    const old = ambNodes; ambNodes = []; const t = ac.currentTime;
    old.forEach(({ s, g, l }) => { g.gain.setTargetAtTime(0, t, 0.4); s.stop(t + 2); l.stop(t + 2); });
    for (const [fr, q, gain, rate] of AMB[name] || []) {
        const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
        s.buffer = noiseBuf; s.loop = true; fl.type = 'bandpass'; fl.frequency.value = fr; fl.Q.value = q; g.gain.value = 0; g.gain.setTargetAtTime(gain, t, 1); l.frequency.value = rate; lg.gain.value = gain * 0.6;
        l.connect(lg); lg.connect(g.gain); s.connect(fl); fl.connect(g); g.connect(ambBus); s.start(); l.start(); ambNodes.push({ s, g, l });
    }
}
