import { test } from "node:test";
import assert from "node:assert";
import { MONSTERS, TYPES } from "../src/monsters.js";
import { START, addXp, makeRival, maxHp, readSave, reducer, rollEgg, stageOf, strike, typeBonus } from "../src/game.js";

const run = (...actions) => actions.reduce(reducer, START);
const always = value => () => value;

test("12 kinds, and every type is used and beats two real types", () => {
    assert.equal(Object.keys(MONSTERS).length, 12);
    const used = new Set(Object.values(MONSTERS).map(m => m.type));
    for (const [type, { beats }] of Object.entries(TYPES)) {
        assert.ok(used.has(type));
        assert.equal(beats.length, 2);
        beats.forEach(b => { assert.ok(TYPES[b]); assert.ok(!TYPES[b].beats.includes(type)); });
    }
});

test("feeding costs coins and evolves Cindle at level 5", () => {
    const s = run({ type: "feed", id: "m1" });
    assert.equal(s.monsters[0].level, 5);
    assert.equal(stageOf(5), 2);
    assert.ok(s.news.startsWith("Cindle evolved!"));
    assert.deepEqual(s.badges, ["evolve"]);
    assert.equal(s.coins, 40 - 5 + 20);
});

test("nothing can be bought without coins", () => {
    const poor = { ...START, coins: 4 };
    assert.equal(reducer(poor, { type: "feed", id: "m1" }), poor);
    assert.equal(reducer(poor, { type: "buyEgg" }), poor);
});

test("xp can give several levels and stops at 20", () => {
    assert.deepEqual([addXp({ level: 1, xp: 0 }, 65).level, addXp({ level: 1, xp: 0 }, 65).xp], [3, 5]);
    assert.deepEqual(addXp({ level: 20, xp: 0 }, 9999), { level: 20, xp: 0 });
});

test("hatching uses the egg, and only once", () => {
    const hatch = { type: "hatch", newId: "a", roll: { kind: "cobbo", golden: true } };
    const s = run(hatch, hatch);
    assert.equal(s.eggs, 0);
    assert.equal(s.monsters.length, 5);
    assert.ok(s.found.includes("cobbo") && s.badges.includes("golden") && s.badges.includes("hatch"));
});

test("eggs prefer missing kinds", () => {
    assert.ok(!START.found.includes(rollEgg(START.found, always(0)).kind));
    assert.ok(MONSTERS[rollEgg(Object.keys(MONSTERS), always(0.99)).kind]);
});

test("rename trims, ignores empty names; the last monster stays", () => {
    assert.equal(run({ type: "rename", id: "m2", name: "  Bob  " }).monsters[1].name, "Bob");
    assert.equal(run({ type: "rename", id: "m2", name: "   " }).monsters[1].name, "Mossop");
    const s = run(...["m1", "m2", "m3", "m4"].map(id => ({ type: "release", id })));
    assert.equal(s.monsters.length, 1);
    assert.equal(s.coins, 70);
});

test("daily gift once a day, streak grows and resets", () => {
    const a = run({ type: "gift", today: "d1", yesterday: "d0" }, { type: "gift", today: "d1", yesterday: "d0" });
    assert.deepEqual([a.streak, a.coins], [1, 60]);
    const b = reducer(a, { type: "gift", today: "d2", yesterday: "d1" });
    assert.equal(b.streak, 2);
    assert.equal(reducer(b, { type: "gift", today: "d9", yesterday: "d8" }).streak, 1);
});

test("type bonus, guard and missing", () => {
    assert.deepEqual([typeBonus("water", "fire"), typeBonus("fire", "water"), typeBonus("fire", "space")], [1.5, 0.7, 1]);
    const fire = { kind: "cindle", level: 5 }, plant = { kind: "mossop", level: 5 };
    const normal = strike(fire, plant, "hit", false, always(0.5)).damage;
    assert.equal(normal, 27);
    assert.ok(strike(fire, plant, "hit", true, always(0.5)).damage < normal / 2);
    assert.ok(strike(fire, plant, "power", false, always(0.5)).damage > normal);
    assert.ok(strike(fire, plant, "power", false, always(0.9)).missed);
});

test("battles are fair: a plain player wins between 45% and 85%", () => {
    let wins = 0;
    for (let i = 0; i < 4000; i++) {
        const me = { kind: "cindle", level: 4 }, foe = makeRival(4);
        let a = maxHp(4), b = maxHp(foe.level);
        while (a > 0 && b > 0) {
            b -= strike(me, foe, "hit", false).damage;
            if (b > 0) a -= strike(foe, me, Math.random() < 0.3 ? "power" : "hit", false).damage;
        }
        if (a > 0) wins++;
    }
    assert.ok(wins > 1800 && wins < 3400, "won " + wins / 40 + "%");
});

test("a damaged save falls back safely", () => {
    for (const bad of [null, "{x", "[]", '{"monsters":[]}', '{"monsters":[{"kind":"nope","id":1}]}']) assert.equal(readSave(bad), START);
    const s = readSave('{"coins":-5,"mode":"x","monsters":[{"id":"a","kind":"cobbo","level":999}]}');
    assert.deepEqual([s.coins, s.mode, s.monsters[0].level, s.found], [40, "light", 20, ["cobbo"]]);
});
