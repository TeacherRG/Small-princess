// Маленькие помощники для DOM
import { ICONS } from './icons.js';
import { speak, canSpeak } from '../core/speech.js';
import { t, dirOf } from '../core/i18n.js';

export function el(tag, attrs = {}, kids = []) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
        if (v === null || v === undefined || v === false) continue;
        if (k === 'class') e.className = v; else if (k === 'style') for (const [a, b] of Object.entries(v)) e.style.setProperty(a, b);
        else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
    }
    add(e, kids); return e;
}
function add(e, k) { if (Array.isArray(k)) k.forEach(x => add(e, x)); else if (k !== null && k !== undefined && k !== false) e.append(k); }
export function icon(name, cls = '') { const s = document.createElement('span'); s.className = `ico ${name} ${cls}`; s.innerHTML = ICONS[name] || ''; return s; }
export const btn = (cls, kids, onclick, attrs = {}) => el('button', { type: 'button', class: cls, onclick, ...attrs }, kids);
export const stars = (n, cls = '') => el('span', { class: 'stars ' + cls, role: 'img', 'aria-label': `${t('starsTotal')}: ${n}/3` }, [1, 2, 3].map(i => icon('star', i <= n ? 'on' : 'off')));
export const bar = (a, b) => el('div', { class: 'bar', role: 'progressbar', 'aria-valuenow': a, 'aria-valuemin': 0, 'aria-valuemax': b }, el('i', { style: { width: Math.round(Math.min(1, b ? a / b : 0) * 100) + '%' } }));
// Кнопка озвучки: пока говорит — превращается в «стоп»
export function sayBtn(text, lang, id, { cls = 'say', onplay, label } = {}) {
    return btn(cls + (canSpeak(lang) ? '' : ' mute'), [icon('speaker', 'a'), icon('stop', 'b')], e => { e.stopPropagation(); if (speak(typeof text === 'function' ? text() : text, lang, { id }) !== false) onplay?.(); }, { 'data-speak': id, 'aria-label': label || t('listen') });
}
export const txt = (tag, cls, text, lang) => el(tag, { class: cls, lang, dir: lang ? dirOf(lang) : null }, text);
