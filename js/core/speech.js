// Озвучка (Web Speech API): по предложениям, с проверкой, что голос нужного языка действительно есть.
import { duckMusic } from './audio.js';
const TAG = { ru: 'ru-RU', he: 'he-IL', en: 'en-US' };
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null;
let voices = [], token = 0, activeId = null, volume = 1, onState = () => {}, onMissing = () => {}, keep = [];

function refresh() { voices = synth ? synth.getVoices() || [] : []; }
if (synth) { refresh(); synth.addEventListener?.('voiceschanged', refresh); }
export function configureSpeech(o) { if ('volume' in o) volume = o.volume; if (o.onState) onState = o.onState; if (o.onMissing) onMissing = o.onMissing; }
const code = v => (v.lang || '').toLowerCase().replace('_', '-').slice(0, 2).replace('iw', 'he');
export function findVoice(l) {
    const m = voices.filter(v => code(v) === l);
    return m.find(v => /natural|enhanced|premium|google/i.test(v.name)) || m.find(v => v.localService) || m[0] || null;
}
// Список голосов приходит с задержкой, поэтому «неизвестно» — не то же, что «нет»
export const canSpeak = l => !!synth && (voices.length === 0 || !!findVoice(l));
export const speakingId = () => activeId;

export function stopSpeaking() {
    token++; const had = activeId; activeId = null; keep = [];
    if (synth) synth.cancel();
    duckMusic(false); if (had) onState(null);
}
export function speak(text, lang, { id = null, quiet = false } = {}) {
    if (!synth) { if (!quiet) onMissing(); return false; }
    if (id && id === activeId) { stopSpeaking(); return false; }
    stopSpeaking(); refresh();
    if (volume <= 0 && quiet) return false;
    if (!canSpeak(lang)) { if (!quiet) onMissing(); return false; }
    const my = ++token, parts = String(text).replace(/[«»“”"״]/g, '').match(/[^.!?…]+[.!?…]*/g) || [String(text)], voice = findVoice(lang);
    const done = () => { if (my !== token) return; activeId = null; keep = []; duckMusic(false); onState(null); };
    activeId = id; onState(id); duckMusic(true);
    keep = parts.map((p, i) => { // ссылки держим, иначе Chrome может потерять события
        const u = new SpeechSynthesisUtterance(p.trim()); u.lang = TAG[lang]; if (voice) u.voice = voice; u.rate = lang === 'he' ? 0.88 : 0.92; u.pitch = 1.05; u.volume = Math.max(0.05, volume);
        if (i === parts.length - 1) u.onend = done; u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled') done(); };
        return u;
    });
    keep.forEach(u => synth.speak(u));
    return true;
}
