import { test } from "node:test";
import assert from "node:assert";
import { START } from "../src/game.js";
import { cleanCode, isCode, newCode, showCode } from "../src/code.js";
import { getSave, putSave } from "../server/saves.js";

// a small stand-in for the MongoDB collection
function fakeSaves() {
    const docs = new Map();
    return {
        docs,
        findOne: async ({ _id }) => docs.get(_id) ?? null,
        updateOne: async ({ _id, savedAt }, { $set }) => {
            const old = docs.get(_id);
            if (old && old.savedAt > savedAt.$lte) throw Object.assign(new Error("duplicate"), { code: 11000 });
            docs.set(_id, { _id, ...$set });
        }
    };
}
const CODE = "ABCDEFGH23456789";
const request = (method, code, body) => new Request("http://x/api/save", { method, headers: { "x-save-code": code }, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body) });

test("new codes are valid, different and can be typed with dashes", () => {
    const a = newCode();
    assert.ok(isCode(a) && a !== newCode());
    assert.equal(cleanCode(showCode(a).toLowerCase()), a);
    for (const bad of [null, "", "short", "ABCDEFGH2345678O", { $ne: null }]) assert.ok(!isCode(bad));
});

test("a saved game comes back", async () => {
    const saves = fakeSaves();
    assert.equal((await getSave(request("GET", CODE), saves)).status, 404);
    assert.equal((await putSave(request("PUT", CODE, { game: { ...START, coins: 77 }, savedAt: 1000 }), saves)).status, 200);
    const back = await (await getSave(request("GET", CODE), saves)).json();
    assert.deepEqual([back.game.coins, back.savedAt, back.game.monsters.length], [77, 1000, 4]);
});

test("an older game does not replace a newer one", async () => {
    const saves = fakeSaves();
    await putSave(request("PUT", CODE, { game: START, savedAt: 2000 }), saves);
    assert.equal((await putSave(request("PUT", CODE, { game: START, savedAt: 1000 }), saves)).status, 409);
});

test("wrong codes and wrong games are refused", async () => {
    const saves = fakeSaves();
    assert.equal((await getSave(request("GET", "abc"), saves)).status, 400);
    for (const body of ["{x", "null", "[]", { savedAt: 1 }, { game: START }, { game: { monsters: [] }, savedAt: 1 }, { game: START, savedAt: { $gt: 0 } }]) {
        assert.equal((await putSave(request("PUT", CODE, body), saves)).status, 400);
    }
    assert.equal((await putSave(request("PUT", CODE, "x".repeat(200_001)), saves)).status, 413);
    assert.equal(saves.docs.size, 0);
});

test("unknown fields are not stored", async () => {
    const saves = fakeSaves();
    await putSave(request("PUT", CODE, { game: { ...START, admin: true, coins: -5 }, savedAt: 5 }), saves);
    const { game } = saves.docs.get(CODE);
    assert.ok(!("admin" in game));
    assert.equal(game.coins, START.coins);
});
