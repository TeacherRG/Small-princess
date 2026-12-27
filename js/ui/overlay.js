// Стек окон: фокус, Escape, клавиша Tab внутри окна, перерисовка при смене языка
import { el, btn, icon } from './dom.js';
import { t } from '../core/i18n.js';

export class Overlays {
    constructor(root, onchange) { this.root = root; this.stack = []; this.onchange = onchange; document.addEventListener('keydown', e => this.key(e), true); }
    get top() { return this.stack.at(-1); }
    // make() возвращает содержимое; title — функция, чтобы заголовок переводился
    open({ make, cls = '', title = null, label = null, closable = true, onClose = null, id = '' }) {
        const o = { id, node: el('div', { class: 'overlay ' + cls, role: 'dialog', 'aria-modal': 'true', tabindex: '-1' }), closable, back: document.activeElement };
        o.build = () => {
            const y = o.node.querySelector('.scroll')?.scrollTop || 0, body = make(o); const name = title ? title() : label?.(); if (name) o.node.setAttribute('aria-label', name);
            o.node.replaceChildren(...(title ? [el('section', { class: 'panel paper' }, [el('header', { class: 'panel-head' }, [el('h2', {}, name), closable ? btn('round ghost close', icon('close'), () => o.close(), { 'aria-label': t('close') }) : null]), el('div', { class: 'scroll' }, body)])] : [body].flat()));
            const s = o.node.querySelector('.scroll'); if (s) s.scrollTop = y;
        };
        o.refresh = () => { const i = [...o.node.querySelectorAll('button,input')].indexOf(document.activeElement); o.node.classList.add('still'); o.build(); if (i >= 0) o.node.querySelectorAll('button,input')[i]?.focus({ preventScroll: true }); };
        o.close = v => { const i = this.stack.indexOf(o); if (i < 0) return; this.stack.splice(i, 1); o.node.classList.add('out'); setTimeout(() => o.node.remove(), 220); this.sync(); if (o.back?.isConnected) o.back.focus?.({ preventScroll: true }); onClose?.(v); };
        this.stack.push(o); o.build(); this.root.append(o.node); this.sync();
        (o.node.querySelector('[autofocus]') || o.node).focus({ preventScroll: true });
        return o;
    }
    sync() { this.stack.forEach((o, i) => { o.node.inert = i < this.stack.length - 1; }); this.onchange(this.stack.length > 0); }
    closeAll() { for (const o of [...this.stack].reverse()) { this.stack.pop(); o.node.remove(); } this.sync(); }
    refresh() { this.stack.forEach(o => o.refresh()); }
    key(e) {
        const o = this.top; if (!o) return;
        if (e.key === 'Escape') { if (o.closable) { e.preventDefault(); e.stopPropagation(); o.close(); } return; }
        if (e.key !== 'Tab') return;
        const f = [...o.node.querySelectorAll('button:not(:disabled),input')].filter(x => x.offsetParent); if (!f.length) return;
        const a = document.activeElement; if (e.shiftKey && (a === f[0] || a === o.node)) { e.preventDefault(); f.at(-1).focus(); } else if (!e.shiftKey && a === f.at(-1)) { e.preventDefault(); f[0].focus(); }
    }
}
