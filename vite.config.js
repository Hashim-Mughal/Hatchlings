import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// Vercel runs the files in api by itself. this does the same for npm run dev
function localApi(env) {
    const use = server => {
        if (env.MONGODB_URI) process.env.MONGODB_URI ??= env.MONGODB_URI;
        server.middlewares.use("/api/save", async (req, res) => {
            const handlers = await import("./api/save.js");
            const handler = handlers[req.method];
            if (!handler) { res.statusCode = 405; return res.end(); }
            const chunks = [];
            for await (const chunk of req) chunks.push(chunk);
            const body = req.method === "GET" ? undefined : Buffer.concat(chunks);
            const reply = await handler(new Request("http://localhost/api/save", { method: req.method, headers: req.headers, body }));
            res.writeHead(reply.status, Object.fromEntries(reply.headers));
            res.end(await reply.text());
        });
    };
    return { name: "local-api", configureServer: use, configurePreviewServer: use };
}

export default defineConfig(({ mode }) => ({
    plugins: [react(), localApi(loadEnv(mode, process.cwd(), "MONGODB_"))]
}));
