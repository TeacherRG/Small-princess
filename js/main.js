// Главный модуль игры «Маленький принц и Маленькая Рахель»
import { ICONS } from './icons.js';
import { I18N, KING_ORDERS } from './i18n.js';
import { bookExcerpts } from './books.js';
import {
    initAudio,
    playTone,
    isSoundEnabled,
    toggleSound,
    speakText,
    stopSpeaking,
    getActiveSpeechBtnId
} from './audio.js';

// Инициализация портретов и иконок карточек
document.getElementById('start-portraits').innerHTML = ICONS.princePortrait + ICONS.rahelPortrait;
document.getElementById('prince-portraits').innerHTML = ICONS.princePortrait + ICONS.rahelPortrait;
document.querySelectorAll('.card-icon').forEach(el => {
    el.innerHTML = ICONS[el.dataset.icon] || ICONS.star;
});

// Язык интерфейса
let currentLang = (() => {
    try { return localStorage.getItem('lp_lang') || 'ru'; } catch (e) { return 'ru'; }
})();

function t(key) {
    return (I18N[currentLang] && I18N[currentLang][key]) || I18N.ru[key] || key;
}

// Состояние игры
const state = {
    mode: 'start',
    scene: 'b612',
    score: 0,
    bestB612: 0,
    lives: 3,
    planetAngle: 0,
    rahelAngle: 0,
    moveDir: 0,
    walkPhase: 0,
    roseWater: 100,
    baobabs: [],
    spawnTimer: 0,
    particles: [],
    stars: []
};

const foxGame = { progress: 0, holding: false, alert: false, alertTimer: 1.8, elapsed: 0, tamed: false, bestTime: null };
const lampGame = { angle: 0, speed: 0.9, isNight: false, lampOn: false, needsAction: false, streak: 0, bestStreak: 0 };
const kingGame = { index: 0, correct: 0, streak: 0, bestStreak: 0 };
const bizGame = { timeLeft: 30, active: false, counted: 0, bestScore: 0, items: [], spawnTimer: 0 };

function loadProgress() {
    try {
        const raw = localStorage.getItem('lp_rahel_progress_v2');
        if (!raw) return;
        const d = JSON.parse(raw);
        state.bestB612 = d.bestB612 || 0;
        state.score = d.bestB612 || 0;
        foxGame.tamed = !!d.foxTamed;
        foxGame.bestTime = typeof d.foxBestTime === 'number' ? d.foxBestTime : null;
        lampGame.bestStreak = d.lampBest || 0;
        kingGame.bestStreak = d.kingBest || 0;
        bizGame.bestScore = d.bizBest || 0;
    } catch (e) {}
}

function saveProgress() {
    try {
        localStorage.setItem('lp_rahel_progress_v2', JSON.stringify({
            bestB612: Math.max(state.bestB612, state.score),
            foxTamed: foxGame.tamed,
            foxBestTime: foxGame.bestTime,
            lampBest: lampGame.bestStreak,
            kingBest: kingGame.bestStreak,
            bizBest: bizGame.bestScore
        }));
    } catch (e) {}
}

loadProgress();

// DOM-элементы
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const hud = document.getElementById('hud');
const hudIcon = document.getElementById('hud-icon');
const hudTitle = document.getElementById('hud-title');
const hudStat = document.getElementById('hud-stat');
const hudSub = document.getElementById('hud-sub');
const startScreen = document.getElementById('start-screen');
const mapModal = document.getElementById('map-modal');
const princeModal = document.getElementById('prince-modal');
const bookModal = document.getElementById('book-modal');
const replayOverlay = document.getElementById('replay-overlay');
const planetToggle = document.getElementById('planet-toggle');
const bookBtn = document.getElementById('book-btn');
const soundBtn = document.getElementById('sound-btn');
const controlsB612 = document.getElementById('controls-b612');
const controlsKing = document.getElementById('controls-king');
const controlsActionHint = document.getElementById('controls-action-hint');
const actionHintText = document.getElementById('action-hint-text');
const toast = document.getElementById('toast');
const toastInner = document.getElementById('toast-inner');

let toastTimeout = null;
function showToast(msg) {
    toastInner.textContent = msg;
    toast.style.opacity = '1';
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => { toast.style.opacity = '0'; }, 1700);
}

function updateSoundBtn() {
    soundBtn.innerHTML = isSoundEnabled() ? ICONS.soundOn : ICONS.soundOff;
}
updateSoundBtn();
soundBtn.addEventListener('click', () => {
    toggleSound();
    updateSoundBtn();
});

function updateSpeechButtonsUI() {
    const activeId = getActiveSpeechBtnId();
    document.querySelectorAll('.speech-read-btn').forEach(btn => {
        const isSpeaking = btn.id === activeId;
        const label = isSpeaking ? t('stopListen') : (btn.dataset.label || t('listen'));
        btn.innerHTML = (isSpeaking ? ICONS.stop : ICONS.speaker) + `<span>${label}</span>`;
        btn.classList.toggle('bg-amber-400', isSpeaking);
        btn.classList.toggle('text-slate-950', isSpeaking);
        btn.classList.toggle('bg-slate-700/80', !isSpeaking);
        btn.classList.toggle('text-amber-100', !isSpeaking);
    });
}

function updateSceneHintText() {
    document.getElementById('b612-hint').textContent = t('b612Hint');
    if (state.scene === 'fox') actionHintText.textContent = t('foxHint');
    else if (state.scene === 'lamplighter') actionHintText.textContent = t('lampHint');
    else if (state.scene === 'businessman') actionHintText.textContent = t('bizHint');
}

function updateKingOrderUI() {
    const order = KING_ORDERS[kingGame.index];
    document.getElementById('king-order-label').textContent = t('kingOrderLabel');
    document.getElementById('king-order-text').textContent = order[currentLang] || order.ru;
    document.getElementById('king-order-box').dir = currentLang === 'he' ? 'rtl' : 'ltr';
}

function updateMapLabels() {
    const d = I18N[currentLang] || I18N.ru;
    const dir = currentLang === 'he' ? 'rtl' : 'ltr';
    document.documentElement.lang = currentLang;
    document.title = d.gameTitle;

    [startScreen, mapModal, bookModal, princeModal, replayOverlay, controlsActionHint, toast].forEach(el => {
        el.dir = dir;
    });

    document.getElementById('start-title').textContent = d.gameTitle;
    document.getElementById('start-desc').textContent = d.startDesc;
    document.getElementById('start-btn').textContent = d.startBtn;
    document.getElementById('map-title').textContent = d.mapTitle;
    document.getElementById('map-subtitle').textContent = d.mapSubtitle;
    document.getElementById('open-prince-from-map').textContent = d.princeDiary;
    document.getElementById('close-map-btn').textContent = d.back;
    document.getElementById('replay-btn').textContent = d.replayBtn;
    document.getElementById('replay-map-btn').textContent = d.replayMapBtn;
    document.getElementById('prince-modal-title').textContent = d.gameTitle;
    document.getElementById('share-progress-btn').innerHTML = ICONS.share + `<span>${d.shareBtn}</span>`;
    document.getElementById('close-prince-btn').textContent = d.continueJourney;
    document.getElementById('reset-progress-btn').textContent = d.resetProgressBtn;

    planetToggle.innerHTML = ICONS.star + `<span>${d.planetsBtn}</span>`;
    bookBtn.innerHTML = ICONS.book + `<span>${d.bookBtn}</span>`;

    document.querySelectorAll('.map-card').forEach(btn => {
        const info = d.cards[btn.dataset.scene];
        if (!info) return;
        const titleEl = btn.querySelector('div > div:first-child');
        const subEl = btn.querySelector('div > div:last-child');
        if (titleEl) titleEl.textContent = info[0];
        if (subEl) subEl.textContent = info[1];
        btn.classList.toggle('text-right', currentLang === 'he');
        btn.classList.toggle('text-left', currentLang !== 'he');
    });

    document.querySelectorAll('.lang-btn').forEach(b => {
        const active = b.dataset.lang === currentLang;
        b.className = active
            ? 'lang-btn flex-1 py-1.5 rounded-xl text-xs font-extrabold transition bg-amber-400 text-slate-950'
            : 'lang-btn flex-1 py-1.5 rounded-xl text-xs font-extrabold transition text-slate-200 hover:bg-slate-700';
    });

    document.getElementById('king-obey-btn').textContent = d.kingObey;
    document.getElementById('king-unreasonable-btn').textContent = d.kingUnreasonable;
    document.getElementById('vocab-heading').textContent = d.vocabHeading;
    document.getElementById('vocab-tip').textContent = d.vocabTip;
    document.getElementById('close-book-modal').textContent = d.closeBook;

    updateKingOrderUI();
    updateSceneHintText();
    updateHudText();
}

function refreshMapRecords() {
    document.getElementById('rec-b612').textContent = `${t('score')}: ${Math.max(state.bestB612, state.score)}`;
    document.getElementById('rec-lamp').textContent = `${t('streak')}: ${lampGame.bestStreak}`;
    document.getElementById('rec-biz').textContent = `${t('best')}: ${bizGame.bestScore}`;
    document.getElementById('rec-king').textContent = `${t('streak')}: ${kingGame.bestStreak}`;
    const foxRecText = foxGame.bestTime
        ? `${t('best')}: ${foxGame.bestTime.toFixed(1)}s`
        : (foxGame.tamed ? t('friend') : t('onTheWay'));
    document.getElementById('rec-fox').textContent = foxRecText;
}

function setLanguage(lang) {
    if (!I18N[lang]) return;
    currentLang = lang;
    try { localStorage.setItem('lp_lang', lang); } catch (e) {}
    updateMapLabels();
    if (!mapModal.classList.contains('hidden')) refreshMapRecords();
    if (!bookModal.classList.contains('hidden')) openBookModal();
    if (!princeModal.classList.contains('hidden')) openPrinceModal();
}

document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => setLanguage(btn.dataset.lang));
});

function openMapModal() {
    if (state.mode !== 'playing') return;
    foxGame.holding = false;
    updateMapLabels();
    refreshMapRecords();
    mapModal.classList.remove('hidden');
}

function closeMapModal() {
    mapModal.classList.add('hidden');
}

planetToggle.addEventListener('click', openMapModal);
document.getElementById('close-map-x').addEventListener('click', closeMapModal);
document.getElementById('close-map-btn').addEventListener('click', closeMapModal);
document.querySelectorAll('.map-card').forEach(card => {
    card.addEventListener('click', () => {
        closeMapModal();
        switchScene(card.dataset.scene);
    });
});

// Окно книги: параллельное чтение + озвучка + словарь
const bookChapter = document.getElementById('book-chapter');
const bookTitle = document.getElementById('book-title');
const bookText = document.getElementById('book-text');
const bookVocabGrid = document.getElementById('book-vocab-grid');
const bookCard = document.getElementById('book-card');
const bookParallelBar = document.getElementById('book-parallel-bar');

let parallelPair = (() => {
    try { return localStorage.getItem('lp_book_pair') || 'ru-he'; } catch (e) { return 'ru-he'; }
})();

function renderParallelBar() {
    const modes = [
        { id: 'single', label: t('singleLang') },
        { id: 'ru-he', label: 'RU | עברית' },
        { id: 'ru-en', label: 'RU | EN' },
        { id: 'he-en', label: 'עברית | EN' }
    ];
    bookParallelBar.innerHTML = '';
    modes.forEach(m => {
        const btn = document.createElement('button');
        btn.dataset.pair = m.id;
        const active = m.id === parallelPair;
        btn.className = active
            ? 'flex-1 min-w-[72px] py-1.5 px-2 rounded-xl text-[11px] font-extrabold transition bg-amber-400 text-slate-950'
            : 'flex-1 min-w-[72px] py-1.5 px-2 rounded-xl text-[11px] font-extrabold transition text-slate-200 hover:bg-slate-700';
        btn.textContent = m.label;
        btn.addEventListener('click', () => {
            stopSpeaking(updateSpeechButtonsUI);
            parallelPair = m.id;
            try { localStorage.setItem('lp_book_pair', parallelPair); } catch (e) {}
            openBookModal();
        });
        bookParallelBar.appendChild(btn);
    });
}

function renderVocabCards(vocabList, langsToShow) {
    bookVocabGrid.innerHTML = '';
    (vocabList || []).forEach(item => {
        const card = document.createElement('div');
        card.className = 'vocab-card rounded-2xl bg-slate-800/75 border border-amber-300/20 p-2.5 flex flex-col gap-1.5 transition';
        langsToShow.forEach((lk, idx) => {
            const row = document.createElement('button');
            row.type = 'button';
            row.dir = lk === 'he' ? 'rtl' : 'ltr';
            row.className = idx === 0
                ? 'w-full flex items-center justify-between gap-1.5 text-xs font-extrabold text-amber-200 hover:text-amber-300 transition text-left'
                : 'w-full flex items-center justify-between gap-1.5 text-[11px] font-semibold text-amber-100/80 hover:text-amber-200 transition text-left';
            row.innerHTML = `<span class="truncate">${item[lk]}</span><span class="text-amber-300/80 shrink-0">${ICONS.speaker}</span>`;
            row.addEventListener('click', () => {
                speakText(item[lk], lk, null, updateSpeechButtonsUI, () => showToast(t('speechUnsupported')));
            });
            card.appendChild(row);
        });
        bookVocabGrid.appendChild(card);
    });
}

function openBookModal() {
    foxGame.holding = false;
    stopSpeaking(updateSpeechButtonsUI);
    const scenePack = bookExcerpts[state.scene] || bookExcerpts.b612;
    renderParallelBar();

    if (parallelPair === 'single') {
        bookCard.classList.remove('max-w-2xl');
        bookCard.classList.add('max-w-sm');
        const excerpt = scenePack[currentLang] || scenePack.ru;
        bookChapter.textContent = excerpt.chapter;
        bookTitle.textContent = excerpt.title;
        bookModal.dir = currentLang === 'he' ? 'rtl' : 'ltr';
        const fullText = excerpt.paragraphs.join(' ');
        bookText.innerHTML = `
            <div class="flex justify-end mb-2.5">
                <button id="speak-single" data-label="${t('listen')}" class="speech-read-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-amber-100 text-[11px] font-extrabold transition">
                    ${ICONS.speaker}<span>${t('listen')}</span>
                </button>
            </div>
            <div class="space-y-2.5">${excerpt.paragraphs.map(p => `<p>${p}</p>`).join('')}</div>
        `;
        document.getElementById('speak-single').addEventListener('click', () => {
            speakText(fullText, currentLang, 'speak-single', updateSpeechButtonsUI, () => showToast(t('speechUnsupported')));
        });
        const secondLang = currentLang === 'he' ? 'ru' : 'he';
        renderVocabCards(scenePack.vocab, [currentLang, secondLang]);
    } else {
        bookCard.classList.remove('max-w-sm');
        bookCard.classList.add('max-w-2xl');
        const [leftLang, rightLang] = parallelPair.split('-');
        const leftEx = scenePack[leftLang] || scenePack.ru;
        const rightEx = scenePack[rightLang] || scenePack.he;
        const langLabel = { ru: 'Русский', he: 'עברית', en: 'English' };

        bookChapter.textContent = `${leftEx.chapter}  •  ${rightEx.chapter}`;
        bookTitle.textContent = `${leftEx.title} / ${rightEx.title}`;
        bookModal.dir = 'ltr';

        const maxLen = Math.max(leftEx.paragraphs.length, rightEx.paragraphs.length);
        let rowsHtml = `
            <div class="grid grid-cols-2 gap-3 border-b border-amber-300/20 pb-2 mb-2 items-center">
                <div class="flex items-center justify-between gap-1" dir="${leftLang === 'he' ? 'rtl' : 'ltr'}">
                    <span class="text-xs font-extrabold uppercase tracking-wider text-amber-300/90">${langLabel[leftLang]}</span>
                    <button id="speak-left" data-label="${langLabel[leftLang]}" class="speech-read-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-amber-100 text-[10px] font-extrabold transition">
                        ${ICONS.speaker}<span>${langLabel[leftLang]}</span>
                    </button>
                </div>
                <div class="flex items-center justify-between gap-1" dir="${rightLang === 'he' ? 'rtl' : 'ltr'}">
                    <span class="text-xs font-extrabold uppercase tracking-wider text-amber-300/90">${langLabel[rightLang]}</span>
                    <button id="speak-right" data-label="${langLabel[rightLang]}" class="speech-read-btn inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-700/80 hover:bg-slate-700 text-amber-100 text-[10px] font-extrabold transition">
                        ${ICONS.speaker}<span>${langLabel[rightLang]}</span>
                    </button>
                </div>
            </div>
        `;
        for (let i = 0; i < maxLen; i++) {
            const lp = leftEx.paragraphs[i] || '';
            const rp = rightEx.paragraphs[i] || '';
            rowsHtml += `
                <div class="grid grid-cols-2 gap-3 py-2 border-b border-slate-700/50 last:border-b-0">
                    <p dir="${leftLang === 'he' ? 'rtl' : 'ltr'}" class="leading-relaxed ${leftLang === 'he' ? 'text-right' : 'text-left'}">${lp}</p>
                    <p dir="${rightLang === 'he' ? 'rtl' : 'ltr'}" class="leading-relaxed ${rightLang === 'he' ? 'text-right' : 'text-left'}">${rp}</p>
                </div>
            `;
        }
        bookText.innerHTML = rowsHtml;

        document.getElementById('speak-left').addEventListener('click', () => {
            speakText(leftEx.paragraphs.join(' '), leftLang, 'speak-left', updateSpeechButtonsUI, () => showToast(t('speechUnsupported')));
        });
        document.getElementById('speak-right').addEventListener('click', () => {
            speakText(rightEx.paragraphs.join(' '), rightLang, 'speak-right', updateSpeechButtonsUI, () => showToast(t('speechUnsupported')));
        });
        renderVocabCards(scenePack.vocab, [leftLang, rightLang]);
    }
    bookModal.classList.remove('hidden');
}

function hideBookModal() {
    stopSpeaking(updateSpeechButtonsUI);
    bookModal.classList.add('hidden');
}

bookBtn.addEventListener('click', openBookModal);
document.getElementById('close-book-modal').addEventListener('click', hideBookModal);
document.getElementById('close-book-x').addEventListener('click', hideBookModal);

// Дневник Принца и кнопка «Поделиться»
function openPrinceModal() {
    closeMapModal();
    const d = I18N[currentLang] || I18N.ru;
    const checks = [
        { ok: Math.max(state.bestB612, state.score) >= 10, label: d.achievements[0] },
        { ok: foxGame.tamed, label: d.achievements[1] },
        { ok: lampGame.bestStreak >= 5, label: d.achievements[2] },
        { ok: kingGame.bestStreak >= 3, label: d.achievements[3] },
        { ok: bizGame.bestScore >= 7, label: d.achievements[4] }
    ];
    const doneCount = checks.filter(c => c.ok).length;
    const quotes = d.princeQuotes;
    document.getElementById('prince-quote').textContent = doneCount === 5 ? quotes[2] : (doneCount >= 2 ? quotes[1] : quotes[0]);
    const alignClass = currentLang === 'he' ? 'text-right' : 'text-left';
    document.getElementById('achievements-list').innerHTML = checks.map(c => `
        <div class="rounded-2xl bg-slate-800/75 px-3 py-2 flex items-center gap-2.5 text-xs ${alignClass} ${c.ok ? 'text-amber-100 font-bold' : 'text-slate-400'}">
            ${c.ok ? ICONS.check : ICONS.clock}
            <span>${c.label}</span>
        </div>
    `).join('');
    princeModal.classList.remove('hidden');
}

document.getElementById('open-prince-from-map').addEventListener('click', openPrinceModal);
document.getElementById('share-progress-btn').addEventListener('click', async () => {
    const d = I18N[currentLang] || I18N.ru;
    const b612Best = Math.max(state.bestB612, state.score);
    const doneCount = [b612Best >= 10, foxGame.tamed, lampGame.bestStreak >= 5, kingGame.bestStreak >= 3, bizGame.bestScore >= 7].filter(Boolean).length;
    const text = d.shareText(doneCount, b612Best, bizGame.bestScore, lampGame.bestStreak, kingGame.bestStreak);

    try {
        if (navigator.share) {
            await navigator.share({ title: d.shareTitle, text });
            return;
        }
    } catch (e) {
        if (e && e.name === 'AbortError') return;
    }

    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(text);
            showToast(t('shareCopied'));
            return;
        }
    } catch (e) {}

    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast(t('shareCopied'));
    } catch (e) {}
});

document.getElementById('close-prince-btn').addEventListener('click', () => princeModal.classList.add('hidden'));
document.getElementById('reset-progress-btn').addEventListener('click', () => {
    try { localStorage.removeItem('lp_rahel_progress_v2'); } catch (e) {}
    state.score = 0; state.bestB612 = 0;
    foxGame.tamed = false; foxGame.bestTime = null;
    lampGame.bestStreak = 0; kingGame.bestStreak = 0; bizGame.bestScore = 0;
    princeModal.classList.add('hidden');
    showToast(t('progressReset'));
    switchScene('b612');
});

// Переключение сцен и HUD
function showReplay(iconSvg, title, desc) {
    document.getElementById('replay-icon').innerHTML = iconSvg;
    document.getElementById('replay-title').textContent = title;
    document.getElementById('replay-desc').textContent = desc;
    replayOverlay.classList.remove('hidden');
}

document.getElementById('replay-btn').addEventListener('click', () => {
    replayOverlay.classList.add('hidden');
    switchScene(state.scene);
});
document.getElementById('replay-map-btn').addEventListener('click', () => {
    replayOverlay.classList.add('hidden');
    openMapModal();
});

function updateHudText() {
    const d = I18N[currentLang] || I18N.ru;
    const info = d.cards[state.scene] || d.cards.b612;
    hudTitle.textContent = info[0];
    hudSub.classList.add('hidden');

    if (state.scene === 'b612') {
        hudIcon.innerHTML = ICONS.rose;
        hudStat.textContent = `${t('score')}: ${state.score} • ♥ ${state.lives}`;
    } else if (state.scene === 'fox') {
        hudIcon.innerHTML = ICONS.fox;
        hudStat.textContent = `${Math.round(foxGame.progress)}% • ${foxGame.elapsed.toFixed(1)}s`;
    } else if (state.scene === 'lamplighter') {
        hudIcon.innerHTML = ICONS.lamp;
        hudStat.textContent = `${t('streak')}: ${lampGame.streak} (${t('best')}: ${lampGame.bestStreak})`;
    } else if (state.scene === 'king') {
        hudIcon.innerHTML = ICONS.crown;
        hudStat.textContent = `${t('streak')}: ${kingGame.streak} (${t('best')}: ${kingGame.bestStreak})`;
    } else if (state.scene === 'businessman') {
        hudIcon.innerHTML = ICONS.star;
        hudStat.textContent = `${t('score')}: ${bizGame.counted} • ${Math.ceil(bizGame.timeLeft)}s`;
    }
}

function switchScene(sceneName) {
    state.scene = sceneName;
    replayOverlay.classList.add('hidden');
    controlsB612.classList.add('hidden');
    controlsKing.classList.add('hidden');
    controlsActionHint.classList.add('hidden');
    foxGame.holding = false;

    if (sceneName === 'b612') {
        state.score = 0; state.lives = 3; state.roseWater = 100;
        state.baobabs = []; state.spawnTimer = 0.8;
        controlsB612.classList.remove('hidden');
    } else if (sceneName === 'fox') {
        foxGame.progress = 0; foxGame.elapsed = 0; foxGame.alert = false;
        foxGame.alertTimer = 1.6; foxGame.holding = false;
        controlsActionHint.classList.remove('hidden');
    } else if (sceneName === 'lamplighter') {
        lampGame.angle = 0; lampGame.speed = 0.95; lampGame.isNight = false;
        lampGame.lampOn = false; lampGame.needsAction = false; lampGame.streak = 0;
        controlsActionHint.classList.remove('hidden');
    } else if (sceneName === 'king') {
        kingGame.streak = 0;
        kingGame.index = Math.floor(Math.random() * KING_ORDERS.length);
        updateKingOrderUI();
        controlsKing.classList.remove('hidden');
    } else if (sceneName === 'businessman') {
        bizGame.timeLeft = 30; bizGame.active = true; bizGame.counted = 0;
        bizGame.items = []; bizGame.spawnTimer = 0.2;
        controlsActionHint.classList.remove('hidden');
    }
    updateSceneHintText();
    updateHudText();
}

// Управление мини-играми
function answerKing(obey) {
    if (state.scene !== 'king' || state.mode !== 'playing') return;
    const order = KING_ORDERS[kingGame.index];
    if (obey === order.reasonable) {
        kingGame.streak++;
        kingGame.correct++;
        if (kingGame.streak > kingGame.bestStreak) {
            kingGame.bestStreak = kingGame.streak;
            saveProgress();
        }
        playTone(['E5', 'G5'], '16n');
        showToast(order.reasonable ? t('kingWiseOk') : t('kingUnreasonableOk'));
    } else {
        kingGame.streak = 0;
        playTone(['C3'], '8n');
        showToast(t('kingWrong'));
    }
    kingGame.index = (kingGame.index + 1 + Math.floor(Math.random() * 3)) % KING_ORDERS.length;
    updateKingOrderUI();
    updateHudText();
}

document.getElementById('king-obey-btn').addEventListener('click', () => answerKing(true));
document.getElementById('king-unreasonable-btn').addEventListener('click', () => answerKing(false));

const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');
btnLeft.addEventListener('pointerdown', e => { e.stopPropagation(); state.moveDir = -1; });
btnRight.addEventListener('pointerdown', e => { e.stopPropagation(); state.moveDir = 1; });
window.addEventListener('pointerup', () => { state.moveDir = 0; foxGame.holding = false; });
window.addEventListener('pointercancel', () => { state.moveDir = 0; foxGame.holding = false; });

window.addEventListener('keydown', e => {
    if (state.mode !== 'playing') return;
    if (e.key === 'ArrowLeft') state.moveDir = -1;
    if (e.key === 'ArrowRight') state.moveDir = 1;
    if (e.key === ' ' && state.scene === 'fox') foxGame.holding = true;
    if (e.key === ' ' && state.scene === 'lamplighter') toggleLampAction();
});
window.addEventListener('keyup', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') state.moveDir = 0;
    if (e.key === ' ') foxGame.holding = false;
});

function spawnParticles(x, y, color, count = 10) {
    for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = 40 + Math.random() * 90;
        state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.6 + Math.random() * 0.3, color, r: 2 + Math.random() * 3 });
    }
}

function toggleLampAction() {
    if (state.scene !== 'lamplighter' || state.mode !== 'playing') return;
    lampGame.lampOn = !lampGame.lampOn;
    const correct = (lampGame.isNight && lampGame.lampOn) || (!lampGame.isNight && !lampGame.lampOn);
    if (correct && lampGame.needsAction) {
        lampGame.needsAction = false;
        lampGame.streak++;
        if (lampGame.streak > lampGame.bestStreak) {
            lampGame.bestStreak = lampGame.streak;
            saveProgress();
        }
        lampGame.speed = Math.min(2.6, 0.95 + lampGame.streak * 0.08);
        playTone(lampGame.lampOn ? ['G5', 'B5'] : ['E5', 'C5'], '16n');
        spawnParticles(window.innerWidth / 2, window.innerHeight * 0.44, '#fde047', 12);
    } else {
        lampGame.streak = 0;
        lampGame.speed = 0.95;
        playTone(['C3'], '8n');
        showToast(lampGame.isNight ? t('lampNightToast') : t('lampDawnToast'));
    }
    updateHudText();
}

canvas.addEventListener('pointerdown', e => {
    if (state.mode !== 'playing') return;
    if (!mapModal.classList.contains('hidden') || !bookModal.classList.contains('hidden') || !princeModal.classList.contains('hidden') || !replayOverlay.classList.contains('hidden')) return;

    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    if (state.scene === 'fox') { foxGame.holding = true; return; }
    if (state.scene === 'lamplighter') { toggleLampAction(); return; }
    if (state.scene === 'businessman' && bizGame.active) {
        for (let i = bizGame.items.length - 1; i >= 0; i--) {
            const it = bizGame.items[i];
            if (Math.hypot(px - it.x, py - it.y) <= it.r + 18) {
                if (it.kind === 'star') {
                    bizGame.counted++;
                    if (bizGame.counted > bizGame.bestScore) { bizGame.bestScore = bizGame.counted; saveProgress(); }
                    playTone(['A5', 'E6'], '32n');
                    spawnParticles(it.x, it.y, '#fbbf24', 10);
                } else {
                    bizGame.counted = Math.max(0, bizGame.counted - 1);
                    playTone(['C3'], '16n');
                    spawnParticles(it.x, it.y, '#94a3b8', 8);
                }
                bizGame.items.splice(i, 1);
                updateHudText();
                break;
            }
        }
        return;
    }
    if (state.scene === 'b612') {
        const cx = window.innerWidth / 2;
        const cy = window.innerHeight * 0.63;
        const R = Math.min(window.innerWidth, window.innerHeight) * 0.27;
        const roseAngle = -Math.PI / 2 + state.planetAngle;
        const rx = cx + Math.cos(roseAngle) * (R + 28);
        const ry = cy + Math.sin(roseAngle) * (R + 28);
        if (Math.hypot(px - rx, py - ry) < 42) {
            state.roseWater = 100;
            playTone(['C5', 'G5'], '16n');
            spawnParticles(rx, ry, '#38bdf8', 10);
            showToast(t('roseWatered'));
            return;
        }
        for (let i = state.baobabs.length - 1; i >= 0; i--) {
            const b = state.baobabs[i];
            const a = b.angle + state.planetAngle;
            const bx = cx + Math.cos(a) * (R + 18 + b.growth * 18);
            const by = cy + Math.sin(a) * (R + 18 + b.growth * 18);
            if (Math.hypot(px - bx, py - by) < 44) {
                state.baobabs.splice(i, 1);
                state.score++;
                if (state.score > state.bestB612) { state.bestB612 = state.score; saveProgress(); }
                playTone(['D5', 'A5'], '32n');
                spawnParticles(bx, by, '#4ade80', 10);
                updateHudText();
                return;
            }
        }
    }
});

// Отрисовка Canvas
function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (state.stars.length === 0) {
        for (let i = 0; i < 80; i++) {
            state.stars.push({ x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 1.8, phase: Math.random() * Math.PI * 2 });
        }
    }
}
window.addEventListener('resize', resize);
resize();

function drawStars(time, nightFactor = 1) {
    const w = window.innerWidth, h = window.innerHeight;
    state.stars.forEach(s => {
        const alpha = (0.35 + 0.65 * Math.sin(time * 2 + s.phase)) * nightFactor;
        if (alpha <= 0.05) return;
        ctx.fillStyle = `rgba(254, 243, 199, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawRahel(x, y, scale = 1, facing = 1, walkPhase = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale * facing, scale);
    const swing = Math.sin(walkPhase) * 5;
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(-4 + swing, 12); ctx.moveTo(4, 0); ctx.lineTo(4 - swing, 12); ctx.stroke();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(-12, 2); ctx.lineTo(12, 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(2, -16); ctx.quadraticCurveTo(-14, -18 + Math.sin(walkPhase * 1.5) * 3, -24, -12 + Math.cos(walkPhase) * 3); ctx.stroke();
    ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.arc(-1, -26, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(2, -26, 8.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.arc(5.5, -26.5, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
}

function updateAndDrawB612(dt, time) {
    const w = window.innerWidth, h = window.innerHeight, cx = w / 2, cy = h * 0.63, R = Math.min(w, h) * 0.27;
    if (state.moveDir !== 0) { state.planetAngle -= state.moveDir * dt * 1.9; state.walkPhase += dt * 11; }
    state.roseWater = Math.max(0, state.roseWater - dt * 3.5);
    const roseAngle = -Math.PI / 2 + state.planetAngle;
    const rx = cx + Math.cos(roseAngle) * (R + 24), ry = cy + Math.sin(roseAngle) * (R + 24);
    const rahelX = cx, rahelY = cy - R - 12;

    if (state.roseWater < 75 && Math.hypot(rahelX - rx, rahelY - ry) < 42) {
        state.roseWater = 100; playTone(['C5', 'G5'], '16n'); spawnParticles(rx, ry, '#38bdf8', 8);
    }
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0 && state.baobabs.length < 5) {
        let angle;
        do { angle = Math.random() * Math.PI * 2; } while (Math.abs(Math.atan2(Math.sin(angle + Math.PI / 2), Math.cos(angle + Math.PI / 2))) < 0.45);
        state.baobabs.push({ angle, growth: 0 });
        state.spawnTimer = Math.max(1.1, 2.5 - state.score * 0.05);
    }

    for (let i = state.baobabs.length - 1; i >= 0; i--) {
        const b = state.baobabs[i];
        b.growth += dt * 0.14;
        const a = b.angle + state.planetAngle;
        const bx = cx + Math.cos(a) * (R + 18), by = cy + Math.sin(a) * (R + 18);
        if (Math.hypot(rahelX - bx, rahelY - by) < 34) {
            state.baobabs.splice(i, 1); state.score++;
            if (state.score > state.bestB612) { state.bestB612 = state.score; saveProgress(); }
            playTone(['D5', 'A5'], '32n'); spawnParticles(bx, by, '#4ade80', 10); updateHudText();
            continue;
        }
        if (b.growth >= 1) {
            state.baobabs.splice(i, 1); state.lives--; playTone(['C3', 'B2'], '8n'); updateHudText();
            if (state.lives <= 0) showReplay(ICONS.rose, t('b612OverTitle'), t('b612OverDesc')(state.score));
        }
    }

    ctx.save(); ctx.translate(cx, cy); ctx.rotate(state.planetAngle);
    const grad = ctx.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R);
    grad.addColorStop(0, '#c08457'); grad.addColorStop(1, '#784421');
    ctx.fillStyle = grad; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(67, 32, 12, 0.35)';
    [[0.35, 0.2, 0.14], [-0.4, -0.1, 0.11], [0.1, -0.45, 0.09], [-0.2, 0.45, 0.12]].forEach(([ox, oy, rr]) => {
        ctx.beginPath(); ctx.arc(ox * R, oy * R, rr * R, 0, Math.PI * 2); ctx.fill();
    });
    ctx.save(); ctx.translate(0, -R);
    ctx.strokeStyle = '#4ade80'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -24); ctx.stroke();
    ctx.fillStyle = state.roseWater < 35 ? '#fda4af' : '#f43f5e'; ctx.beginPath(); ctx.arc(0, -28, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, -22, 18, Math.PI, 0); ctx.lineTo(18, 0); ctx.moveTo(-18, -22); ctx.lineTo(-18, 0); ctx.stroke();
    if (state.roseWater < 45) { ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(0, -48 + Math.sin(time * 6) * 3, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
    state.baobabs.forEach(b => {
        ctx.save(); ctx.rotate(b.angle + Math.PI / 2); ctx.translate(0, -R);
        const hTree = 14 + b.growth * 34;
        ctx.strokeStyle = '#713f12'; ctx.lineWidth = 4 + b.growth * 5; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -hTree); ctx.stroke();
        ctx.fillStyle = b.growth > 0.7 ? '#eab308' : '#22c55e'; ctx.beginPath(); ctx.arc(0, -hTree - 5, 8 + b.growth * 10, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    });
    ctx.restore();
    drawRahel(rahelX, rahelY, 1.05, state.moveDir < 0 ? -1 : 1, state.walkPhase);
}

function updateAndDrawFox(dt, time) {
    const w = window.innerWidth, h = window.innerHeight, groundY = h * 0.68;
    foxGame.elapsed += dt; foxGame.alertTimer -= dt;
    if (foxGame.alertTimer <= 0) {
        foxGame.alert = !foxGame.alert;
        foxGame.alertTimer = foxGame.alert ? (0.9 + Math.random() * 0.9) : (1.3 + Math.random() * 1.4);
        if (foxGame.alert) playTone(['F4'], '32n');
    }
    if (foxGame.holding) {
        if (foxGame.alert) {
            foxGame.progress = Math.max(0, foxGame.progress - dt * 42);
            foxGame.holding = false; playTone(['C3'], '16n'); showToast(t('foxAlertToast'));
        } else {
            foxGame.progress = Math.min(100, foxGame.progress + dt * 24);
            state.walkPhase += dt * 10;
            if (foxGame.progress >= 100) {
                foxGame.tamed = true;
                if (!foxGame.bestTime || foxGame.elapsed < foxGame.bestTime) foxGame.bestTime = foxGame.elapsed;
                saveProgress(); playTone(['C5', 'E5', 'G5', 'C6'], '4n');
                showReplay(ICONS.fox, t('foxWinTitle'), t('foxWinDesc')(foxGame.elapsed.toFixed(1)));
            }
        }
    }
    updateHudText();

    const grad = ctx.createLinearGradient(0, groundY - 20, 0, h);
    grad.addColorStop(0, '#d97706'); grad.addColorStop(1, '#78350f');
    ctx.fillStyle = grad; ctx.fillRect(0, groundY, w, h - groundY);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)'; ctx.lineWidth = 2;
    for (let x = 15; x < w; x += 26) {
        const sway = Math.sin(time * 2.5 + x * 0.05) * 6;
        ctx.beginPath(); ctx.moveTo(x, groundY + 4); ctx.quadraticCurveTo(x + sway, groundY - 16, x + sway * 1.4, groundY - 28); ctx.stroke();
    }
    const startX = w * 0.16, foxX = w * 0.80;
    const rahelX = startX + (foxX - 58 - startX) * (foxGame.progress / 100);
    drawRahel(rahelX, groundY - 12, 1.15, 1, foxGame.holding ? state.walkPhase : 0);

    ctx.save(); ctx.translate(foxX, groundY - 10);
    ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.ellipse(22, 0, 18, 7, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(-10, -14, 11, 0, Math.PI * 2); ctx.fill();
    const earBoost = foxGame.alert ? 6 : 0;
    ctx.beginPath(); ctx.moveTo(-17, -21); ctx.lineTo(-20, -34 - earBoost); ctx.lineTo(-10, -24); ctx.moveTo(-8, -23); ctx.lineTo(-4, -35 - earBoost); ctx.lineTo(-2, -21); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(-14, -15, 1.8, 0, Math.PI * 2); ctx.fill();
    if (foxGame.alert) { ctx.fillStyle = '#f43f5e'; ctx.font = '800 22px Rubik, sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', -10, -48); }
    ctx.restore();

    const barW = Math.min(260, w * 0.7), barX = (w - barW) / 2, barY = h * 0.25;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.75)'; ctx.beginPath(); ctx.roundRect(barX, barY, barW, 12, 6); ctx.fill();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.roundRect(barX, barY, barW * (foxGame.progress / 100), 12, 6); ctx.fill();
}

function updateAndDrawLamplighter(dt) {
    const w = window.innerWidth, h = window.innerHeight, cx = w / 2, cy = h * 0.62, R = Math.min(w, h) * 0.24;
    lampGame.angle += dt * lampGame.speed;
    const newIsNight = Math.sin(lampGame.angle) < 0;
    if (newIsNight !== lampGame.isNight) { lampGame.isNight = newIsNight; lampGame.needsAction = true; }
    const dayFactor = Math.max(0, Math.sin(lampGame.angle));
    if (dayFactor > 0.05) { ctx.fillStyle = `rgba(56, 189, 248, ${(dayFactor * 0.35).toFixed(2)})`; ctx.fillRect(0, 0, w, h); }

    const orbitR = Math.min(w, h) * 0.38;
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(cx + Math.cos(lampGame.angle - Math.PI / 2) * orbitR, cy - Math.sin(lampGame.angle) * orbitR * 0.7, 18, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.arc(cx - Math.cos(lampGame.angle - Math.PI / 2) * orbitR, cy + Math.sin(lampGame.angle) * orbitR * 0.7, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#475569'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();

    const topY = cy - R;
    ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx, topY); ctx.lineTo(cx, topY - 78); ctx.stroke();
    if (lampGame.lampOn) {
        const glow = ctx.createRadialGradient(cx, topY - 84, 4, cx, topY - 84, 70);
        glow.addColorStop(0, 'rgba(253, 224, 71, 0.95)'); glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cx, topY - 84, 70, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lampGame.lampOn ? '#fde047' : '#334155'; ctx.beginPath(); ctx.roundRect(cx - 10, topY - 94, 20, 20, 5); ctx.fill();
    drawRahel(cx - 32, topY - 10, 0.95, 1, 0);

    ctx.fillStyle = '#fef3c7'; ctx.font = '800 16px Rubik, sans-serif'; ctx.textAlign = 'center';
    const statusText = lampGame.isNight ? (lampGame.lampOn ? t('lampOnNight') : t('lampOffNight')) : (lampGame.lampOn ? t('lampOnDay') : t('lampOffDay'));
    ctx.fillText(statusText, cx, h * 0.24);
}

function updateAndDrawKing() {
    const w = window.innerWidth, h = window.innerHeight, cx = w / 2, cy = h * 0.56, R = Math.min(w, h) * 0.23;
    ctx.fillStyle = '#991b1b'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    const topY = cy - R;
    ctx.fillStyle = '#b91c1c'; ctx.beginPath(); ctx.roundRect(cx - 24, topY - 56, 48, 56, 10); ctx.fill();
    ctx.fillStyle = '#fde68a'; ctx.beginPath(); ctx.arc(cx, topY - 68, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.arc(cx, topY - 61, 10, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath();
    ctx.moveTo(cx - 12, topY - 78); ctx.lineTo(cx - 10, topY - 92); ctx.lineTo(cx - 3, topY - 84);
    ctx.lineTo(cx, topY - 95); ctx.lineTo(cx + 3, topY - 84); ctx.lineTo(cx + 10, topY - 92); ctx.lineTo(cx + 12, topY - 78);
    ctx.closePath(); ctx.fill();
    drawRahel(cx - 54, topY + 6, 0.95, 1, 0);
}

function updateAndDrawBusinessman(dt) {
    const w = window.innerWidth, h = window.innerHeight;
    if (bizGame.active) {
        bizGame.timeLeft = Math.max(0, bizGame.timeLeft - dt);
        bizGame.spawnTimer -= dt;
        if (bizGame.spawnTimer <= 0) {
            const isStar = Math.random() < 0.78;
            bizGame.items.push({ x: 40 + Math.random() * (w - 80), y: -25, vy: 95 + Math.random() * 110 + (30 - bizGame.timeLeft) * 3, r: isStar ? 22 : 20, kind: isStar ? 'star' : 'cloud', rot: Math.random() * Math.PI });
            bizGame.spawnTimer = Math.max(0.28, 0.65 - (30 - bizGame.timeLeft) * 0.01);
        }
        for (let i = bizGame.items.length - 1; i >= 0; i--) {
            const it = bizGame.items[i]; it.y += it.vy * dt; it.rot += dt * 1.4;
            if (it.y > h + 40) bizGame.items.splice(i, 1);
        }
        updateHudText();
        if (bizGame.timeLeft <= 0) {
            bizGame.active = false; saveProgress(); playTone(['C5', 'E5', 'G5'], '4n');
            showReplay(ICONS.star, t('bizOverTitle'), t('bizOverDesc')(bizGame.counted, bizGame.bestScore));
        }
    }
    bizGame.items.forEach(it => {
        ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot);
        if (it.kind === 'star') {
            ctx.fillStyle = '#fbbf24'; ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
                const x = Math.cos(a) * it.r, y = Math.sin(a) * it.r;
                if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.closePath(); ctx.fill();
        } else {
            ctx.fillStyle = '#64748b'; ctx.beginPath();
            ctx.arc(-8, 0, 12, 0, Math.PI * 2); ctx.arc(6, -3, 14, 0, Math.PI * 2); ctx.arc(14, 4, 10, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
    });
}

function drawParticles(dt) {
    for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i]; p.life -= dt;
        if (p.life <= 0) { state.particles.splice(i, 1); continue; }
        p.x += p.vx * dt; p.y += p.vy * dt;
        ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
    }
}

let lastTime = performance.now();
function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const time = now / 1000;
    const w = window.innerWidth, h = window.innerHeight;
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#060b19'); bg.addColorStop(1, '#141e38');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    drawStars(time);
    if (state.mode === 'playing') {
        if (state.scene === 'b612') updateAndDrawB612(dt, time);
        else if (state.scene === 'fox') updateAndDrawFox(dt, time);
        else if (state.scene === 'lamplighter') updateAndDrawLamplighter(dt);
        else if (state.scene === 'king') updateAndDrawKing();
        else if (state.scene === 'businessman') updateAndDrawBusinessman(dt);
        drawParticles(dt);
    }
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Старт игры
document.getElementById('start-btn').addEventListener('click', () => {
    initAudio();
    playTone(['C5', 'E5', 'G5'], '8n');
    startScreen.classList.add('hidden');
    hud.classList.remove('hidden');
    state.mode = 'playing';
    updateMapLabels();
    switchScene('b612');
});

updateMapLabels();
