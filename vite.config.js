import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// npm run dev starts the Express API together with the frontend
function expressApi(env) {
    const use = async server => {
        if (env.MONGODB_URI) process.env.MONGODB_URI ??= env.MONGODB_URI;
        const { default: app } = await import("./api/index.js");
        server.middlewares.use((req, res, next) => (req.url.startsWith("/api/") ? app(req, res) : next()));
    };
    return { name: "express-api", configureServer: use, configurePreviewServer: use };
}

export default defineConfig(({ mode }) => ({
    plugins: [react(), expressApi(loadEnv(mode, process.cwd(), "MONGODB_"))]
}));
