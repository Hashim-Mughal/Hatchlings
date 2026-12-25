import { after, before, beforeEach, test } from "node:test";
import assert from "node:assert";
import { START } from "../src/game.js";
import { cleanCode, isCode, newCode, showCode } from "../src/code.js";
import { createApp } from "../server/app.js";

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
let saves, server, address;

before(async () => {
    server = createApp(async () => saves).listen(0);
    await new Promise(done => server.once("listening", done));
    address = `http://localhost:${server.address().port}/api/save`;
});
beforeEach(() => { saves = fakeSaves(); });
after(() => server.close());

const send = (method, code, body) => fetch(address, {
    method,
    headers: { "x-save-code": code, "Content-Type": "application/json" },
    body: body === undefined || typeof body === "string" ? body : JSON.stringify(body)
});

test("new codes are valid, different and can be typed with dashes", () => {
    const a = newCode();
    assert.ok(isCode(a) && a !== newCode());
    assert.equal(cleanCode(showCode(a).toLowerCase()), a);
    for (const bad of [null, "", "short", "ABCDEFGH2345678O", { $ne: null }]) assert.ok(!isCode(bad));
});

test("a saved game comes back", async () => {
    assert.equal((await send("GET", CODE)).status, 404);
    assert.equal((await send("PUT", CODE, { game: { ...START, coins: 77 }, savedAt: 1000 })).status, 200);
    const back = await (await send("GET", CODE)).json();
    assert.deepEqual([back.game.coins, back.savedAt, back.game.monsters.length], [77, 1000, 4]);
});

test("an older game does not replace a newer one", async () => {
    await send("PUT", CODE, { game: START, savedAt: 2000 });
    assert.equal((await send("PUT", CODE, { game: START, savedAt: 1000 })).status, 409);
});

test("wrong codes and wrong games are refused", async () => {
    assert.equal((await send("GET", "abc")).status, 400);
    for (const body of ["{x", "null", "[]", { savedAt: 1 }, { game: START }, { game: { monsters: [] }, savedAt: 1 }, { game: START, savedAt: { $gt: 0 } }]) {
        assert.equal((await send("PUT", CODE, body)).status, 400);
    }
    assert.equal((await send("PUT", CODE, JSON.stringify("x".repeat(210_000)))).status, 413);
    assert.equal(saves.docs.size, 0);
});

test("unknown fields are not stored", async () => {
    await send("PUT", CODE, { game: { ...START, admin: true, coins: -5 }, savedAt: 5 });
    const { game } = saves.docs.get(CODE);
    assert.ok(!("admin" in game));
    assert.equal(game.coins, START.coins);
});

test("other methods and addresses are refused", async () => {
    assert.equal((await send("DELETE", CODE)).status, 405);
    assert.equal((await fetch(address + "/other")).status, 404);
});

test("a database problem gives 503 and no details", async () => {
    saves = { findOne: async () => { throw new Error("secret details"); } };
    const reply = await send("GET", CODE);
    assert.equal(reply.status, 503);
    assert.ok(!(await reply.text()).includes("secret"));
});
