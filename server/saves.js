import { readSave, START } from "../src/game.js";
import { isCode } from "../src/code.js";

const MAX_SIZE = 200_000;
const DUPLICATE_KEY = 11000;

const answer = (status, body) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

// the save code works like a password, so it is sent as a header and not in the address
function codeFrom(request) {
    const code = request.headers.get("x-save-code");
    return isCode(code) ? code : null;
}

export async function getSave(request, saves) {
    const code = codeFrom(request);
    if (!code) return answer(400, { error: "This save code is not valid" });
    const found = await saves.findOne({ _id: code });
    if (!found) return answer(404, { error: "No game was found for this code" });
    return answer(200, { game: found.game, savedAt: found.savedAt });
}

export async function putSave(request, saves) {
    const code = codeFrom(request);
    if (!code) return answer(400, { error: "This save code is not valid" });

    const text = await request.text();
    if (text.length > MAX_SIZE) return answer(413, { error: "The game is too large" });
    let body;
    try { body = JSON.parse(text); } catch { return answer(400, { error: "The request is not valid JSON" }); }
    if (!Number.isInteger(body?.savedAt) || body.savedAt < 1) return answer(400, { error: "savedAt is missing" });

    // readSave keeps only known fields with possible values
    const game = readSave(JSON.stringify(body.game ?? null));
    if (game === START) return answer(400, { error: "The game is not valid" });
    const savedAt = Math.min(body.savedAt, Date.now() + 60_000);

    // an older game never replaces a newer one from another device
    try {
        await saves.updateOne({ _id: code, savedAt: { $lte: savedAt } }, { $set: { game, savedAt } }, { upsert: true });
    } catch (e) {
        if (e.code === DUPLICATE_KEY) return answer(409, { error: "A newer game is already saved" });
        throw e;
    }
    return answer(200, { savedAt });
}
