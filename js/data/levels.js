// Маршрут путешествия и настройки уровней. level 6 — свободная игра.
export const PLANETS = ['b612', 'king', 'businessman', 'lamplighter', 'fox'];
export const LEVELS_PER_PLANET = 5;
export const ENDLESS = 6;
export const MAX_STARS = PLANETS.length * LEVELS_PER_PLANET * 3;

export const LEVELS = {
    b612: {
        1: { goals: { water: 2, pull: 3 }, spawn: 5, grow: 22 },
        2: { goals: { pull: 5, bloom: 2 }, spawn: 4.6, grow: 21, flowers: 0.45 },
        3: { goals: { shelter: 2, pull: 4, water: 2 }, spawn: 4.6, grow: 20, flowers: 0.2, wind: 12 },
        4: { goals: { clean: 3, pull: 5, bloom: 2 }, spawn: 4, grow: 19, flowers: 0.35, volcano: true },
        5: { goals: { water: 3, shelter: 2, clean: 2, talk: 2, pull: 6 }, spawn: 3.8, grow: 18, flowers: 0.2, wind: 16, volcano: true, talk: true },
        6: { endless: true, goals: {}, spawn: 3.8, grow: 17, flowers: 0.15 }
    },
    fox: {
        1: { phases: [{ type: 'mood', need: 4, moods: ['curious', 'wary'] }] },
        2: { phases: [{ type: 'mood', need: 6, moods: ['curious', 'wary', 'sad'] }] },
        3: { phases: [{ type: 'ritual', lens: [2, 3, 4] }] },
        4: { phases: [{ type: 'mood', need: 5, moods: ['curious', 'wary', 'sad', 'playful'] }, { type: 'ritual', lens: [3, 4] }] },
        5: { phases: [{ type: 'mood', need: 6, moods: ['curious', 'wary', 'sad', 'playful'] }, { type: 'ritual', lens: [3, 4, 5] }], finale: true },
        6: { endless: true, phases: [{ type: 'ritual', lens: null }] }
    },
    lamplighter: {
        1: { bpm: 76, bars: 14, gap: 2 },
        2: { bpm: 80, bars: 18, gap: 2, bells: 0.35 },
        3: { bpm: 92, bars: 24, gap: 2, bells: 0.3, doubles: 0.4 },
        4: { bpm: 84, echo: [3, 3, 4, 4, 5] },
        5: { bpm: 84, bpmEnd: 116, bars: 30, gap: 2, bells: 0.3, doubles: 0.35 },
        6: { endless: true, bpm: 84, bpmEnd: 150, bars: 400, gap: 2, bells: 0.25, doubles: 0.3, lives: 5 }
    },
    king: {
        1: { n: 5, types: ['decree'], skill: 1 },
        2: { n: 6, types: ['pattern', 'odd'], skill: 1 },
        3: { n: 5, types: ['situation'], skill: 1 },
        4: { n: 6, types: ['logic', 'order'], skill: 1 },
        5: { n: 7, types: ['decree', 'pattern', 'odd', 'situation', 'logic', 'order'], skill: 2 },
        6: { endless: true, n: Infinity, types: ['decree', 'pattern', 'odd', 'situation', 'logic', 'order'], skill: 1, lives: 3 }
    },
    businessman: {
        1: { missions: [{ type: 'count', n: 4 }, { type: 'count', n: 7 }], junk: 0.2 },
        2: { missions: [{ type: 'sort', n: 6, colors: ['gold', 'blue'] }, { type: 'sort', n: 8, colors: ['gold', 'blue', 'pink'] }] },
        3: { missions: [{ type: 'useful', n: 12 }], junk: 0.5 },
        4: { missions: [{ type: 'sum', target: 5 }, { type: 'sum', target: 7 }, { type: 'sum', target: 10 }, { type: 'sum', target: 12 }] },
        5: { missions: [{ type: 'count', n: 9 }, { type: 'sort', n: 8, colors: ['gold', 'blue', 'pink'] }, { type: 'sum', target: 13 }, { type: 'free', n: 12 }], junk: 0.25 },
        6: { endless: true, missions: [{ type: 'rush', time: 45 }], junk: 0.24 }
    }
};
// Темп: спокойно / обычно / быстро / очень быстро. Быстрые темпы ещё и усложняют задания (GameLogic.hard)
export const PACE = [0.72, 1, 1.45, 1.9];
export const AGES = [5, 6, 7, 8, 9, 10, 11, 12];
export const paceForAge = a => (a <= 6 ? 0 : a <= 8 ? 1 : a <= 10 ? 2 : 3);

// Коллекция: предмет, планета, как получить (номер уровня или secret), кадр атласа
export const ITEMS = [
    ['can', 'b612', 1], ['dome', 'b612', 3], ['rosebloom', 'b612', 5, 'rose_bloom'], ['sheepbox', 'b612', 'secret'],
    ['scroll', 'king', 1], ['scepter', 'king', 3], ['crownitem', 'king', 5], ['mouse', 'king', 'secret'],
    ['star_gold', 'businessman', 1], ['ledger', 'businessman', 3], ['key', 'businessman', 5], ['hat', 'businessman', 'secret'],
    ['lantern', 'lamplighter', 1], ['bell', 'lamplighter', 3], ['jar', 'lamplighter', 5], ['owl', 'lamplighter', 'secret'],
    ['wheat', 'fox', 1], ['apple', 'fox', 3], ['heartscarf', 'fox', 5], ['hen', 'fox', 'secret']
].map(([id, planet, how, sprite]) => ({ id, planet, how, sprite: sprite || id }));
export const SECRET = Object.fromEntries(ITEMS.filter(i => i.how === 'secret').map(i => [i.planet, i.id]));

// Достижения: проверка по сохранению p и сводке s (см. core/progress.js)
export const ACHIEVEMENTS = [
    ['weeder', (p) => [p.stats.pulled, 10]], ['tamer', (p) => [p.stats.tamed, 1]], ['lamp5', (p) => [p.stats.lampStreak, 5]], ['wise3', (p) => [p.stats.kingStreak, 3]], ['stars7', (p) => [p.stats.freed, 7]],
    ['gardener', (p) => [p.stats.bloomed, 10]], ['carer', (p) => [p.stats.watered, 20]], ['patient', (p) => [p.stats.still, 10]], ['memory', (p) => [p.stats.ritual, 5]], ['rhythm', (p) => [p.stats.lampStreak, 20]],
    ['thinker', (p) => [p.stats.riddles, 25]], ['counter', (p) => [p.stats.freed, 100]], ['reader', (p) => [Object.keys(p.pages).length, 5]], ['words10', (p, s) => [s.words, 10]], ['words30', (p, s) => [s.words, 30]],
    ['finder', (p, s) => [s.secrets, 3]], ['collector', (p, s) => [s.items, ITEMS.length]], ['explorer', (p, s) => [s.visited, 5]], ['artist', (p) => [p.sky.pts.length, 10]], ['brave', (p) => [p.stats.comeback, 1]],
    ['stars30', (p, s) => [s.stars, 30]], ['shine', (p, s) => [s.finished, 5]]
];
// Задания дня: счётчик в stats и цель
export const QUESTS = [['water', 'watered', 3], ['pull', 'pulled', 6], ['riddles', 'riddles', 4], ['freed', 'freed', 12], ['lamps', 'lamps', 15], ['trust', 'trust', 4], ['heard', 'heard', 5], ['pages', 'pagesRead', 2], ['skystars', 'skystars', 3], ['quiz', 'quiz', 4]];
export const QUEST_DUST = 5;
