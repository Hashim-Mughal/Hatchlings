import { savesCollection } from "../server/db.js";
import { getSave, putSave } from "../server/saves.js";

async function run(action, request) {
    try {
        return await action(request, await savesCollection());
    } catch (e) {
        console.error("Save API:", e.message);
        return Response.json({ error: "The database is not available" }, { status: 503 });
    }
}

export const GET = request => run(getSave, request);
export const PUT = request => run(putSave, request);
