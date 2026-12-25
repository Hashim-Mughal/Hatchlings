import express from "express";
import { savesRouter } from "./saves.js";

// getSaves returns the MongoDB collection. the tests pass their own
export function createApp(getSaves) {
    const app = express();
    app.disable("x-powered-by");
    app.use(express.json({ limit: "200kb" }));
    app.use("/api/save", savesRouter(getSaves));
    app.use((req, res) => res.status(404).json({ error: "This address does not exist" }));

    app.use((error, req, res, next) => {
        if (res.headersSent) return next(error);
        if (error.type === "entity.too.large") return res.status(413).json({ error: "The game is too large" });
        if (error.status >= 400 && error.status < 500) return res.status(400).json({ error: "The request is not valid JSON" });
        console.error("Save API:", error.message);
        res.status(503).json({ error: "The database is not available" });
    });
    return app;
}
