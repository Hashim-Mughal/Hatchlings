import { Router } from "express";
import { readSave, START } from "../src/game.js";
import { isCode } from "../src/code.js";

const DUPLICATE_KEY = 11000;

// the save code works like a password, so it is sent as a header and not in the address
function checkCode(req, res, next) {
    const code = req.get("x-save-code");
    if (!isCode(code)) return res.status(400).json({ error: "This save code is not valid" });
    req.code = code;
    res.set("Cache-Control", "no-store");
    next();
}

export function savesRouter(getSaves) {
    const router = Router();

    router.get("/", checkCode, async (req, res) => {
        const saves = await getSaves();
        const found = await saves.findOne({ _id: req.code });
        if (!found) return res.status(404).json({ error: "No game was found for this code" });
        res.json({ game: found.game, savedAt: found.savedAt });
    });

    router.put("/", checkCode, async (req, res) => {
        const { game: sent, savedAt: time } = req.body ?? {};
        if (!Number.isInteger(time) || time < 1) return res.status(400).json({ error: "savedAt is missing" });

        // readSave keeps only known fields with possible values
        const game = readSave(JSON.stringify(sent ?? null));
        if (game === START) return res.status(400).json({ error: "The game is not valid" });
        const savedAt = Math.min(time, Date.now() + 60_000);

        // an older game never replaces a newer one from another device
        const saves = await getSaves();
        try {
            await saves.updateOne({ _id: req.code, savedAt: { $lte: savedAt } }, { $set: { game, savedAt } }, { upsert: true });
        } catch (e) {
            if (e.code !== DUPLICATE_KEY) throw e;
            return res.status(409).json({ error: "A newer game is already saved" });
        }
        res.json({ savedAt });
    });

    router.all("/", (req, res) => res.status(405).set("Allow", "GET, PUT").json({ error: "Only GET and PUT are possible" }));
    return router;
}
