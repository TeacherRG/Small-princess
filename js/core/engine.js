// Единый игровой цикл: update(dt) и render(g) раздельно. Плюс холст с адаптивным разрешением.
export class Engine {
    constructor(canvas) {
        this.canvas = canvas; this.g = canvas.getContext('2d', { alpha: false });
        this.w = 0; this.h = 0; this.insets = { top: 0, bottom: 0, side: 0 };
        this.quality = 1; this.time = 0; this.scene = null; this.paused = false; this.running = false;
        this.reduced = false; this.slow = 0; this.last = 0;
        this.frame = this.frame.bind(this);
        addEventListener('resize', () => this.resize());
        addEventListener('orientationchange', () => this.resize());
        document.addEventListener('visibilitychange', () => (document.hidden ? this.stop() : this.start()));
        this.resize();
    }
    resize() {
        const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2) * this.quality;
        this.w = w; this.h = h; this.dpr = d;
        this.canvas.width = Math.max(1, Math.round(w * d)); this.canvas.height = Math.max(1, Math.round(h * d));
        this.onresize?.();
        this.layout();
        if (this.scene && !this.running) this.draw();
    }
    setInsets(top, bottom, side = 0) { // side: +справа, −слева
        const i = this.insets; if (Math.abs(top - i.top) < 1 && Math.abs(bottom - i.bottom) < 1 && Math.abs(side - i.side) < 1) return;
        this.insets = { top, bottom, side }; this.layout();
    }
    // Свободная область между панелями: сцены размещают в ней всё важное
    view() {
        const { w, h } = this, { top, bottom, side } = this.insets, ph = Math.max(160, h - top - bottom);
        return { w, h, top, bottom, ph, side: Math.abs(side), cx: (w - side) / 2, cy: top + ph / 2, u: Math.min(w / 390, ph / 480, 1.9), wide: w > h, reduced: this.reduced };
    }
    layout() { this.scene?.layout?.(this.view()); }
    setScene(s) {
        if (this.scene !== s) this.scene?.destroy?.();
        this.scene = s; this.layout();
    }
    start() { if (this.running || document.hidden) return; this.running = true; this.last = performance.now(); requestAnimationFrame(this.frame); }
    stop() { this.running = false; }
    frame(now) {
        if (!this.running) return;
        const real = (now - this.last) / 1000, dt = Math.min(0.05, Math.max(0, real)); this.last = now;
        this.time += dt;
        this.scene?.animate?.(dt, this.time); this.ontick?.(dt, this.time);
        if (!this.paused) this.scene?.update?.(dt, this.time);
        this.draw();
        // Если кадры стабильно тяжёлые — мягко снижаем разрешение, а не плавность
        if (real < 0.5) { this.slow = this.slow * 0.97 + (real > 0.028 ? 0.03 : 0); if (this.slow > 0.7 && this.quality > 0.55) { this.quality -= 0.15; this.slow = 0; this.resize(); } }
        requestAnimationFrame(this.frame);
    }
    draw() {
        const g = this.g;
        g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
        g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
        this.scene?.render?.(g, this.time);
    }
}
