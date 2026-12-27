// Режиссёр: какая сцена на экране, что открыто поверх, когда игра стоит на паузе
import { Engine } from './core/engine.js';
import { Input } from './core/input.js';
import { store, save, flush, reset as resetStore, load } from './core/store.js';
import { t, setLang, getLang, detectLang, raw } from './core/i18n.js';
import { onReward, planetOpen, finishLevel, visit, ensureQuests, count, skyChanged } from './core/progress.js';
import { need, loadCore, loadRest } from './core/assets.js';
import { initAudio, setVolumes, playTheme, ambience, sfx, suspendAudio } from './core/audio.js';
import { configureSpeech, stopSpeaking } from './core/speech.js';
import { PLANETS, PACE, LEVELS_PER_PLANET, ENDLESS } from './data/levels.js';
import { Session, ASSETS, THEME } from './games/session.js';
import { TitleScene, MapScene, SkyScene, PLANET_IMG } from './render/scenes.js';
import { Overlays } from './ui/overlay.js';
import { Hud } from './ui/hud.js';
import { el, icon } from './ui/dom.js';
import * as S from './ui/screens.js';

const $ = s => document.querySelector(s);
export class App {
    constructor() {
        this.engine = new Engine($('#game')); this.live = new Set(); this.failed = new Set(); this.session = null; this.scene = 'boot'; this.busy = false; this.ui = $('#ui'); this.sec = 0;
        this.hud = new Hud($('#hud-root'), this.engine, this); this.ov = new Overlays($('#overlays'), open => { this.ui.inert = open; $('#hud-root').inert = open; this.sync(); });
        this.input = new Input($('#game'), this.engine, () => this.busy || !!this.ov.top);
        this.engine.ontick = (dt, time) => { for (const p of this.live) { if (p.c.isConnected) { p.seen = true; p.draw(time); } else if (p.seen || (p.age = (p.age || 0) + dt) > 2) this.live.delete(p); } if (this.session && !this.engine.paused) { store.data.playSec += dt; this.sec += dt; if (this.sec > 10) { this.sec = 0; save(); } } };
        const mq = matchMedia('(prefers-reduced-motion: reduce)'); mq.addEventListener?.('change', () => this.applySettings()); this.mq = mq;
        addEventListener('pointerdown', () => initAudio(), true); addEventListener('keydown', () => initAudio(), true); // звук разрешён только после касания
        document.addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && !b.closest('.controls') && !b.dataset.speak) sfx('tap'); });
        document.addEventListener('visibilitychange', () => { suspendAudio(document.hidden); if (document.hidden) { stopSpeaking(); this.pause(); flush(); } });
        addEventListener('blur', () => this.pause()); addEventListener('pagehide', flush);
        addEventListener('keydown', e => { if (e.key === 'Escape' && !this.ov.top) { if (this.session) this.pause(); else if (this.scene === 'sky') this.toMap(); } });
        configureSpeech({ onState: id => document.querySelectorAll('[data-speak]').forEach(b => b.classList.toggle('on', b.dataset.speak === id)), onMissing: () => this.hud.toast(t('speechNone'), 'bad') });
        onReward((kind, id) => { if (kind === 'ach') { this.hud.reward('ach', 'star_gold', t('gotAch'), t('ach.' + id)[0]); sfx('unlock'); } else this.hud.reward('quest', 'jar', t('quests.toast'), t('quests.reward', { n: 5 })); });
    }
    async boot() {
        load(); setLang(store.data.lang || detectLang()); if (!store.data.lang) { store.data.lang = getLang(); this.fixPair(); } this.applySettings(); const box = $('#boot'), line = box.querySelector('p'), fillEl = box.querySelector('.bar i'); line.textContent = t('loading');
        try { await Promise.all([loadCore(k => { fillEl.style.width = k * 100 + '%'; }), document.fonts ? Promise.race([Promise.all(['700 20px Rubik', '400 20px Alice', '400 20px "Suez One"'].map(f => document.fonts.load(f, 'Аא'))), new Promise(r => setTimeout(r, 2500))]).catch(() => {}) : null]); }
        catch { line.textContent = t('loadError'); const b = el('button', { type: 'button', class: 'btn gold', onclick: () => location.reload() }, t('retry')); box.append(b); return; }
        ensureQuests(); this.showTitle(); this.engine.start(); box.classList.add('out'); setTimeout(() => box.remove(), 500); loadRest();
    }

    // --- Настройки ---
    get reduced() { return store.data.settings.motion ?? this.mq.matches; }
    applySettings() { const s = store.data.settings; setVolumes({ music: s.music, sfx: s.sfx, mute: s.mute }); configureSpeech({ volume: s.mute ? 0 : s.voice }); this.engine.reduced = this.reduced; document.documentElement.classList.toggle('reduced', this.reduced); if (this.session) { this.session.reduced = this.reduced; this.session.fx.reduced = this.reduced; } this.engine.layout(); this.soundIcon(); }
    // Пара чтения всегда содержит язык интерфейса; выбрать другую можно в книге
    fixPair() { const s = store.data.settings, l = getLang(); if (s.pair !== 'single' && !s.pair.includes(l)) s.pair = l === 'en' ? 'ru-en' : 'ru-he'; }
    soundIcon() { const m = store.data.settings.mute; document.querySelectorAll('.sound').forEach(b => { b.replaceChildren(icon(m ? 'soundOff' : 'soundOn')); b.setAttribute('aria-label', t(m ? 'soundOn' : 'soundOff')); }); }
    toggleSound() { const s = store.data.settings; s.mute = !s.mute; if (s.mute) stopSpeaking(); save(); this.applySettings(); }
    setPace() { const l = this.session?.logic; if (l && this.session.planet !== 'lamplighter') l.pace = PACE[store.data.settings.difficulty]; }
    setLang(l) { if (l === getLang()) return; stopSpeaking(); setLang(l); store.data.lang = l; this.fixPair(); save(); this.draw(); if (this.session) { this.session.relang(); this.hud.show(this.levelName()); this.soundIcon(); } this.ov.refresh(); this.engine.layout(); }

    // --- Экраны ---
    draw() {
        const m = { title: S.titleScreen, map: S.mapScreen, sky: a => S.skyScreen(a, this.engine.scene) }[this.scene]; this.ui.replaceChildren(...(m ? [m(this)] : []));
        if (this.scene === 'map' || this.scene === 'sky') { const top = this.ui.querySelector('.map-top').getBoundingClientRect().bottom, foot = this.ui.querySelector('.map-nav,.sky-bar').getBoundingClientRect().top; this.hud.toasts.style.setProperty('--top', top + 'px'); this.engine.setInsets(top, innerHeight - foot); this.engine.layout(); }
    }
    refreshMap() { if (this.scene === 'map') this.draw(); }
    showTitle() { this.scene = 'title'; this.engine.setInsets(0, 0); this.engine.setScene(new TitleScene()); this.draw(); playTheme('title'); ambience('wind'); this.engine.onresize = null; }
    async begin() { if (this.busy) return; initAudio(); if (!store.data.settings.age) await S.askAge(this); if (!store.data.seen.start) { await S.story(this, 'story.start'); store.data.seen.start = 1; save(); } this.toMap(); }
    async toMap() {
        await this.wipe(async () => {
            await need(['sky_map', ...Object.values(PLANET_IMG)]); this.endSession(); this.scene = 'map'; const place = (pts, R) => this.ui.querySelectorAll('.planet-btn').forEach((b, i) => { b.style.left = pts[i][0] + 'px'; b.style.top = pts[i][1] + 'px'; b.style.setProperty('--r', R + 'px'); });
            const sc = new MapScene(place); this.engine.setScene(sc); this.draw(); this.ui.onpointerover = e => { sc.hot = +(e.target.closest?.('.planet-btn')?.dataset.i ?? -1); }; playTheme('title'); ambience('space');
        });
        const d = store.data; if (!d.seen.all && PLANETS.every(id => d.levels[id][LEVELS_PER_PLANET])) { d.seen.all = 1; save(); sfx('win'); await S.story(this, 'outro.all'); }
    }
    planet(id) { if (this.busy) return; if (!planetOpen(id)) { const i = PLANETS.indexOf(id); sfx('soft'); this.hud.toast(t('openAfter', { p: t(`planet.${PLANETS[i - 1]}.name`) })); return; } S.planetSheet(this, id); }
    panel(id) { if (id === 'sky') return this.toSky(); ({ diary: S.diaryPanel, items: S.itemsPanel, quests: S.questsPanel, words: a => S.bookPanel(a, 'b612', true), settings: S.settingsPanel })[id](this); }
    async toSky() { await this.wipe(async () => { await need(['sky_night']); this.scene = 'sky'; this.engine.setScene(new SkyScene(this)); this.draw(); }); }
    skyEdit(kind) { if (kind === 'empty') { sfx('soft'); this.hud.toast(t('sky.empty')); return; } sfx(kind === 'undo' ? 'drop' : kind === 'link' ? 'glass' : 'star'); skyChanged(kind === 'add' ? 1 : 0); this.draw(); }

    // --- Уровень ---
    levelName() { const { planet, level } = this.session; return [t(`planet.${planet}.name`), level === ENDLESS ? t('endless') : raw(`planet.${planet}.levels`)[level - 1][0]]; }
    async play(planet, level, { quick = false } = {}) {
        if (this.busy) return; const sc = this.engine.scene;
        if (sc instanceof MapScene && this.scene === 'map') { this.busy = true; this.ui.inert = true; if (!this.reduced) await sc.flyTo(PLANETS.indexOf(planet)); this.ui.inert = false; this.busy = false; }
        await this.wipe(async () => {
            await need(ASSETS[planet]); this.endSession(); this.scene = 'game'; this.ui.replaceChildren(); this.hud.node.hidden = false; this.hud.clear(); visit(planet); count('plays');
            const s = this.session = new Session({ planet, level, hud: this.hud, reduced: this.reduced, onOver: r => this.finish(s, r) }); this.hud.show(this.levelName()); this.soundIcon(); this.engine.setScene(s); this.hud.measure(); this.engine.layout(); playTheme(THEME[planet][0]); ambience(THEME[planet][1]);
        });
        const s = this.session, d = store.data; if (!s) return; this.sync();
        if (!d.seen[planet]) { d.seen[planet] = 1; save(); await S.story(this, 'story.' + planet); }
        if (s.closed) return; if (!quick) await S.levelCard(this, planet, level); if (!s.closed) { s.begin(); this.sync(); }
    }
    async finish(s, over) {
        if (s !== this.session) return; const { planet, level } = s, key = planet + level; if (over.win) { if (this.failed.delete(key)) count('comeback'); } else this.failed.add(key);
        s.finished = true; this.hud.controls('plain'); const r = finishLevel(planet, level, over); stopSpeaking(); if (r.items.length || r.planet) setTimeout(() => sfx('unlock'), 700);
        if (over.win && level === LEVELS_PER_PLANET && !store.data.seen['out_' + planet]) { store.data.seen['out_' + planet] = 1; save(); await S.story(this, 'outro.' + planet); } if (s === this.session) S.resultScreen(this, planet, level, over, r);
    }
    endSession() { this.session?.destroy(); this.session = null; this.hud.clear(); this.hud.show(null); this.engine.setInsets(0, 0); stopSpeaking(); }
    pause() { const s = this.session; if (!s || !s.begun || s.logic.over || s.finished || this.ov.top || this.busy) return; stopSpeaking(); S.pauseMenu(this, s.planet, s.level); }
    resumed() { this.sync(); }
    // Игра идёт, только когда поверх неё ничего нет
    sync() { this.engine.paused = !!this.ov.top && !!this.session; if (this.ov.top) { this.input.release(); this.session?.view.release?.(); } }
    reset() { resetStore(); this.failed.clear(); store.data.lang = getLang(); this.fixPair(); this.applySettings(); save(); ensureQuests(); this.ov.closeAll(); this.hud.toast(t('settings.resetDone')); this.toMap(); }

    async wipe(fn) {
        if (this.busy) return; this.busy = true; const w = $('#wipe'), ms = this.reduced ? 140 : 380; w.classList.add('on'); await new Promise(r => setTimeout(r, ms));
        try { await fn(); } catch (e) { console.error(e); this.hud.toast(t('loadError'), 'bad'); if (!this.session && this.scene === 'game') { this.scene = 'title'; this.showTitle(); } }
        await new Promise(r => setTimeout(r, 60)); w.classList.remove('on'); this.busy = false;
    }
}
