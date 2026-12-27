// Общая основа логики мини-игр: события наружу, результат внутрь. Ни DOM, ни Canvas.
export class GameLogic {
    constructor(cfg, { pace = 1, rnd = Math.random } = {}) { this.cfg = cfg; this.pace = pace; this.rnd = rnd; this.over = null; this.handlers = []; this.time = 0; this.mistakes = 0; this.hard = pace >= 1.8 ? 2 : pace > 1 ? 1 : 0; }
    // Во сколько раз короче паузы и быстрее Рахель: спокойный темп их не растягивает, быстрый оставляет время прочитать
    get brisk() { return Math.max(1, Math.min(1.6, this.pace)); }
    on(fn) { this.handlers.push(fn); }
    emit(type, data = {}) { for (const h of this.handlers) h(type, data); }
    update(dt) { this.time += dt; }
    finish(stars, score = 0) { if (this.over) return; this.over = { win: stars > 0, stars, score }; this.emit('over', this.over); }
    pick(a) { return a[Math.min(a.length - 1, Math.floor(this.rnd() * a.length))]; }
    shuffle(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(this.rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
}
