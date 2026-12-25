// all rules of the game. no React in here, so they can be tested alone.
// random choices are made before dispatch, the reducer itself is always predictable
import { MONSTERS, TYPES } from "./monsters.js";

export const EGG_PRICE = 30;
export const FOOD_PRICE = 5;
export const FOOD_XP = 20;
export const RELEASE_COINS = 10;
export const BADGE_COINS = 20;
export const MAX_LEVEL = 20;
const STORAGE_KEY = "hatchlings";

export const START = {
    mode: "light",
    coins: 40,
    eggs: 1,
    wins: 0,
    streak: 0,
    lastGift: "",
    badges: [],
    found: ["cindle", "mossop", "zizzle", "frostub"],
    monsters: [
        { id: "m1", kind: "cindle", name: "Cindle", level: 4, xp: 60, star: true, golden: false },
        { id: "m2", kind: "mossop", name: "Mossop", level: 2, xp: 0, star: false, golden: false },
        { id: "m3", kind: "zizzle", name: "Zizzle", level: 3, xp: 0, star: false, golden: false },
        { id: "m4", kind: "frostub", name: "Frostub", level: 1, xp: 0, star: false, golden: false }
    ],
    news: ""
};

export const BADGES = [
    { id: "hatch", name: "First hatch", goal: 5, count: s => s.found.length, text: "Find 5 kinds" },
    { id: "evolve", name: "Growing up", goal: 5, count: s => Math.max(...s.monsters.map(m => m.level)), text: "Reach level 5" },
    { id: "win", name: "First win", goal: 1, count: s => s.wins, text: "Win a battle" },
    { id: "fighter", name: "Fighter", goal: 10, count: s => s.wins, text: "Win 10 battles" },
    { id: "golden", name: "Golden", goal: 1, count: s => s.monsters.filter(m => m.golden).length, text: "Own a golden monster" },
    { id: "streak", name: "Regular", goal: 3, count: s => s.streak, text: "Visit 3 days in a row" },
    { id: "crowned", name: "Crowned", goal: 10, count: s => Math.max(...s.monsters.map(m => m.level)), text: "Reach level 10" },
    { id: "all", name: "Collector", goal: 12, count: s => s.found.length, text: "Find all 12 kinds" }
];

// ---- monsters ----
export const xpNeeded = level => level * 20;
export const stageOf = level => (level >= 10 ? 3 : level >= 5 ? 2 : 1);
export const maxHp = level => 40 + level * 8;

export function addXp(monster, amount) {
    let { level, xp } = monster;
    xp += amount;
    while (level < MAX_LEVEL && xp >= xpNeeded(level)) {
        xp -= xpNeeded(level);
        level++;
    }
    return { ...monster, level, xp: level === MAX_LEVEL ? 0 : xp };
}

function growthNews(before, after) {
    if (stageOf(after.level) > stageOf(before.level)) return `${after.name} evolved!`;
    if (after.level > before.level) return `${after.name} is now level ${after.level}`;
    return "";
}

// kinds you do not have yet are more likely, so the collection can be finished
export function rollEgg(found, random = Math.random) {
    const all = Object.keys(MONSTERS);
    const missing = all.filter(kind => !found.includes(kind));
    const from = missing.length && random() < 0.75 ? missing : all;
    const kind = from[Math.floor(random() * from.length)];
    return { kind, golden: random() < 1 / 12 };
}

// ---- battles ----
export function typeBonus(attacker, defender) {
    if (TYPES[attacker].beats.includes(defender)) return 1.5;
    if (TYPES[defender].beats.includes(attacker)) return 0.7;
    return 1;
}

export function strike(attacker, defender, move, guarded, random = Math.random) {
    if (move === "power" && random() > 0.65) return { damage: 0, bonus: 1, missed: true };
    const bonus = typeBonus(MONSTERS[attacker.kind].type, MONSTERS[defender.kind].type);
    const base = 8 + attacker.level * 2;
    const damage = base * (0.85 + random() * 0.3) * bonus * (move === "power" ? 1.7 : 1) * (guarded ? 0.4 : 1);
    return { damage: Math.max(1, Math.round(damage)), bonus, missed: false };
}

export function makeRival(level, random = Math.random) {
    const kinds = Object.keys(MONSTERS);
    const kind = kinds[Math.floor(random() * kinds.length)];
    const rivalLevel = Math.min(MAX_LEVEL, Math.max(1, level + [-1, -1, 0, 1][Math.floor(random() * 4)]));
    return { kind, name: MONSTERS[kind].name, level: rivalLevel, golden: false };
}

export const winCoins = rivalLevel => 12 + rivalLevel * 3;

// ---- days ----
export function dayString(daysAgo = 0) {
    const d = new Date();
    d.setDate(d.getDate() - daysAgo);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}

export const giftCoins = streak => 15 + Math.min(streak, 5) * 5;

// ---- every change to the saved game goes through here ----
function change(state, action) {
    const edit = (id, how) => state.monsters.map(m => (m.id === id ? how(m) : m));
    const one = state.monsters.find(m => m.id === action.id);

    switch (action.type) {
        case "mode":
            return { ...state, mode: action.mode, news: "" };
        case "say":
            return { ...state, news: action.text };
        case "hatch": {
            if (state.eggs < 1) return state;
            const { kind, golden } = action.roll;
            const isNew = !state.found.includes(kind);
            const { name } = MONSTERS[kind];
            return {
                ...state,
                eggs: state.eggs - 1,
                found: isNew ? [...state.found, kind] : state.found,
                monsters: [...state.monsters, { id: action.newId, kind, name, level: 1, xp: 0, star: false, golden }],
                news: golden ? `A golden ${name}!` : isNew ? `${name} hatched!` : `Another ${name} hatched`
            };
        }
        case "buyEgg":
            if (state.coins < EGG_PRICE) return state;
            return { ...state, coins: state.coins - EGG_PRICE, eggs: state.eggs + 1, news: "Tap the egg" };
        case "feed": {
            if (!one || state.coins < FOOD_PRICE || one.level >= MAX_LEVEL) return state;
            const fed = addXp(one, FOOD_XP);
            return { ...state, coins: state.coins - FOOD_PRICE, monsters: edit(one.id, () => fed), news: growthNews(one, fed) || `${one.name} liked that` };
        }
        case "star":
            return { ...state, monsters: edit(action.id, m => ({ ...m, star: !m.star })) };
        case "rename": {
            const name = action.name.trim().slice(0, 14);
            return name ? { ...state, monsters: edit(action.id, m => ({ ...m, name })) } : state;
        }
        case "release":
            if (!one || state.monsters.length < 2) return state;
            return { ...state, coins: state.coins + RELEASE_COINS, monsters: state.monsters.filter(m => m !== one), news: `${one.name} went home` };
        case "battleEnd": {
            if (!one) return state;
            const grown = addXp(one, action.won ? 25 : 8);
            return {
                ...state,
                wins: state.wins + (action.won ? 1 : 0),
                coins: state.coins + (action.won ? winCoins(action.rivalLevel) : 3),
                monsters: edit(one.id, () => grown),
                news: growthNews(one, grown)
            };
        }
        case "gift": {
            if (state.lastGift === action.today) return state;
            const streak = state.lastGift === action.yesterday ? state.streak + 1 : 1;
            return { ...state, streak, lastGift: action.today, coins: state.coins + giftCoins(streak), news: `Day ${streak}: ${giftCoins(streak)} coins` };
        }
        case "load":
            return { ...action.game, mode: state.mode, news: action.news };
        case "reset":
            return { ...START, mode: state.mode };
        default:
            return state;
    }
}

export function reducer(state, action) {
    const next = change(state, action);
    if (next === state) return state;
    const earned = BADGES.filter(b => !next.badges.includes(b.id) && b.count(next) >= b.goal);
    if (!earned.length) return next;
    return {
        ...next,
        badges: [...next.badges, ...earned.map(b => b.id)],
        coins: next.coins + earned.length * BADGE_COINS,
        news: [next.news, ...earned.map(b => `Badge: ${b.name}`)].filter(Boolean).join("  ·  ")
    };
}

// ---- saving ----
const whole = (value, min, fallback) => (Number.isInteger(value) && value >= min ? value : fallback);

// a damaged or old save must never stop the page from opening
export function readSave(text) {
    try {
        const saved = JSON.parse(text);
        if (!saved || !Array.isArray(saved.monsters)) return START;
        const monsters = saved.monsters.filter(m => m && MONSTERS[m.kind] && m.id).map(m => ({
            id: String(m.id), kind: m.kind, name: String(m.name || MONSTERS[m.kind].name).slice(0, 14),
            level: Math.min(whole(m.level, 1, 1), MAX_LEVEL), xp: whole(m.xp, 0, 0), star: m.star === true, golden: m.golden === true
        }));
        if (!monsters.length) return START;
        const list = value => (Array.isArray(value) ? value : []);
        return {
            mode: saved.mode === "dark" ? "dark" : "light",
            coins: whole(saved.coins, 0, START.coins),
            eggs: whole(saved.eggs, 0, 0),
            wins: whole(saved.wins, 0, 0),
            streak: whole(saved.streak, 0, 0),
            lastGift: String(saved.lastGift || ""),
            badges: list(saved.badges).filter(id => BADGES.some(b => b.id === id)),
            found: [...new Set([...list(saved.found).filter(k => MONSTERS[k]), ...monsters.map(m => m.kind)])],
            monsters,
            news: ""
        };
    } catch {
        return START;
    }
}

export function load() {
    try { return readSave(localStorage.getItem(STORAGE_KEY)); } catch { return START; }
}

export function save(state) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { console.warn("The game could not be saved", e); }
}
