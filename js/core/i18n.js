// Локализация: t('путь.к.ключу', {n: 3}). Формы числа пишутся прямо в тексте: {n|звезда|звезды|звёзд}
import ru from '../data/i18n/ru.js';
import he from '../data/i18n/he.js';
import en from '../data/i18n/en.js';

export const DICT = { ru, he, en };
export const LANGS = ['ru', 'he', 'en'];
export const LANG_NAMES = { ru: 'Русский', he: 'עברית', en: 'English' };
let lang = 'ru';
const subs = new Set();

export const getLang = () => lang;
export const dirOf = l => (l === 'he' ? 'rtl' : 'ltr');
export const onLang = fn => { subs.add(fn); return () => subs.delete(fn); };
export function setLang(l) {
    if (!DICT[l]) return;
    lang = l;
    if (typeof document !== 'undefined') {
        document.documentElement.lang = l;
        document.documentElement.dir = dirOf(l);
        document.title = t('gameTitle');
    }
    subs.forEach(fn => fn(l));
}

export function plural(l, n, forms) {
    if (l === 'ru') {
        const a = n % 10, b = n % 100;
        return a === 1 && b !== 11 ? forms[0] : a >= 2 && a <= 4 && (b < 12 || b > 14) ? forms[1] : forms[2];
    }
    return n === 1 ? forms[0] : forms[1];
}
export function raw(path, l = lang) {
    let o = DICT[l];
    for (const k of path.split('.')) { o = o && o[k]; }
    return o;
}
export function format(s, p = {}, l = lang) {
    return s.replace(/\{(\w+)(\|[^}]*)?\}/g, (m, k, forms) => {
        if (!(k in p)) return m;
        return forms ? plural(l, p[k], forms.slice(1).split('|')) : p[k];
    });
}
export function t(path, p, l = lang) {
    const s = raw(path, l);
    if (s === undefined) { console.warn('Нет перевода:', l, path); return path; }
    return typeof s === 'string' ? format(s, p, l) : s;
}
// Язык по умолчанию для новичка — из настроек браузера
export function detectLang() {
    const n = (typeof navigator !== 'undefined' && navigator.languages) || [];
    for (const x of n) { const c = x.slice(0, 2).toLowerCase(); if (c === 'iw') return 'he'; if (DICT[c]) return c; }
    return 'ru';
}
