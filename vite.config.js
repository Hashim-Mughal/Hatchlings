import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// browsers block module scripts on file://, so the build uses a normal script.
// that way dist/index.html opens with a double click
const openWithoutServer = {
    name: "open-without-server",
    enforce: "post",
    transformIndexHtml: {
        order: "post",
        handler: html => html.replace(/<script type="module" crossorigin/g, "<script defer").replace(/<link rel="stylesheet" crossorigin/g, '<link rel="stylesheet"')
    }
};

export default defineConfig({
    base: "./",
    plugins: [react(), openWithoutServer],
    build: { modulePreload: false, rollupOptions: { output: { format: "iife" } } }
});
