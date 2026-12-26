// Единый ввод: Pointer Events + клавиатура. Сцена получает down/move/up/cancel и key.
export class Input {
    constructor(canvas, engine, blocked) {
        this.engine = engine; this.blocked = blocked; this.pid = null; this.keys = new Set();
        const xy = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
        canvas.addEventListener('pointerdown', e => {
            if (this.pid !== null || blocked() || (e.pointerType === 'mouse' && e.button !== 0)) return;
            this.pid = e.pointerId; try { canvas.setPointerCapture(e.pointerId); } catch { /* указатель уже отпущен */ }
            this.send('down', ...xy(e));
        });
        canvas.addEventListener('pointermove', e => { if (e.pointerId === this.pid) this.send('move', ...xy(e)); });
        canvas.addEventListener('pointerup', e => { if (e.pointerId === this.pid) { this.pid = null; this.send('up', ...xy(e)); } });
        const cancel = () => this.release();
        canvas.addEventListener('pointercancel', cancel);
        canvas.addEventListener('lostpointercapture', e => { if (e.pointerId === this.pid) cancel(); });
        addEventListener('blur', cancel);
        document.addEventListener('visibilitychange', cancel);
        addEventListener('keydown', e => {
            if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || blocked()) return;
            // Пробел и Enter на кнопке остаются за кнопкой
            if ((e.code === 'Space' || e.code === 'Enter') && document.activeElement?.closest?.('button,input')) return;
            this.keys.add(e.code);
            if (engine.scene?.key?.(e.code, true)) e.preventDefault();
        });
        addEventListener('keyup', e => { if (this.keys.delete(e.code)) engine.scene?.key?.(e.code, false); });
    }
    send(type, x, y) { if (type !== 'down' || !this.blocked()) this.engine.scene?.pointer?.(type, x, y); }
    // Потеря фокуса, пауза, открытое окно — всё удерживаемое отпускаем
    release() {
        this.pid = null; const s = this.engine.scene;
        s?.pointer?.('cancel', 0, 0);
        for (const k of this.keys) s?.key?.(k, false);
        this.keys.clear();
    }
}
// Кнопка с удержанием (прогулка по планете)
export function holdButton(el, on, off) {
    let active = false;
    const end = () => { if (active) { active = false; off(); } };
    el.addEventListener('pointerdown', e => { active = true; try { el.setPointerCapture(e.pointerId); } catch { /* */ } on(); });
    for (const n of ['pointerup', 'pointercancel', 'lostpointercapture', 'blur']) el.addEventListener(n, end);
    el.addEventListener('contextmenu', e => e.preventDefault());
    return end;
}
