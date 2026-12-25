// Звуковые эффекты (Tone.js) и озвучка текста (Web Speech API)
const SPEECH_LANG = { ru: 'ru-RU', he: 'he-IL', en: 'en-US' };

let soundEnabled = true;
let synth = null;
let activeSpeechBtnId = null;

export function isSoundEnabled() {
    return soundEnabled;
}

export function toggleSound() {
    soundEnabled = !soundEnabled;
    if (soundEnabled) {
        initAudio();
        playTone(['C5', 'E5'], '16n');
    }
    return soundEnabled;
}

export async function initAudio() {
    try {
        if (typeof Tone !== 'undefined') {
            await Tone.start();
            if (!synth) {
                synth = new Tone.PolySynth(Tone.Synth, {
                    oscillator: { type: 'sine' },
                    envelope: { attack: 0.01, decay: 0.25, sustain: 0.05, release: 0.6 }
                }).toDestination();
                synth.volume.value = -10;
            }
        }
    } catch (e) {}
}

export function playTone(notes, dur = '8n') {
    if (!soundEnabled || !synth) return;
    try {
        synth.triggerAttackRelease(notes, dur);
    } catch (e) {}
}

export function getActiveSpeechBtnId() {
    return activeSpeechBtnId;
}

export function stopSpeaking(onStateChange) {
    if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
    }
    activeSpeechBtnId = null;
    if (onStateChange) onStateChange();
}

export function speakText(text, langKey, btnId = null, onStateChange = null, onUnsupported = null) {
    if (!('speechSynthesis' in window)) {
        if (onUnsupported) onUnsupported();
        return;
    }
    if (btnId && activeSpeechBtnId === btnId) {
        stopSpeaking(onStateChange);
        return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = SPEECH_LANG[langKey] || 'ru-RU';
    utter.rate = langKey === 'he' ? 0.92 : 0.95;

    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length) {
        const prefix = (SPEECH_LANG[langKey] || 'ru').split('-')[0].toLowerCase();
        const match = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(prefix));
        if (match) utter.voice = match;
    }

    activeSpeechBtnId = btnId;
    if (onStateChange) onStateChange();

    utter.onend = () => {
        if (activeSpeechBtnId === btnId) {
            activeSpeechBtnId = null;
            if (onStateChange) onStateChange();
        }
    };
    utter.onerror = () => {
        activeSpeechBtnId = null;
        if (onStateChange) onStateChange();
    };
    window.speechSynthesis.speak(utter);
}
