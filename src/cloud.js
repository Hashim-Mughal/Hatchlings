import { useCallback, useEffect, useRef, useState } from "react";
import { isCode, newCode } from "./code.js";
import { readSave } from "./game.js";

const CODE_KEY = "hatchlings-code";
const TIME_KEY = "hatchlings-saved-at";
const WAIT = 800;

const read = key => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* the game still works without it */ } };

function firstCode() {
    const saved = read(CODE_KEY);
    if (isCode(saved)) return saved;
    const code = newCode();
    write(CODE_KEY, code);
    return code;
}

const ask = (method, code, body, extra) => fetch("/api/save", { method, headers: { "x-save-code": code, "Content-Type": "application/json" }, body, ...extra });

// keeps the game in MongoDB. localStorage stays the first copy, so the game also works offline
export function useCloudSave(state, dispatch) {
    const [code, setCode] = useState(firstCode);
    const [status, setStatus] = useState("saving");
    const savedAt = useRef(Number(read(TIME_KEY)) || 0);
    const latest = useRef(state);
    const sentAt = useRef(0);
    const ready = useRef(false);
    const waiting = useRef(null);
    const loaded = useRef(false);

    const setTime = time => { savedAt.current = time; write(TIME_KEY, time); };

    const show = useCallback((answer, news) => {
        const game = readSave(JSON.stringify(answer.game));
        loaded.current = true;
        setTime(answer.savedAt);
        sentAt.current = answer.savedAt;
        dispatch({ type: "load", game, news });
    }, [dispatch]);

    const send = useCallback(async (forCode, extra) => {
        clearTimeout(waiting.current);
        waiting.current = null;
        try {
            const { news, ...game } = latest.current;
            sentAt.current = savedAt.current;
            const reply = await ask("PUT", forCode, JSON.stringify({ game, savedAt: savedAt.current }), extra);
            if (reply.status === 409) {
                const newer = await ask("GET", forCode);
                if (newer.ok) show(await newer.json(), "Loaded your newer game");
                setStatus(newer.ok ? "saved" : "offline");
                return;
            }
            setStatus(reply.ok ? "saved" : "offline");
        } catch {
            setStatus("offline");
        }
    }, [show]);

    // when the page opens: take the online game if it is newer than the one in this browser
    useEffect(() => {
        let stopped = false;
        ready.current = false;
        const before = savedAt.current;
        (async () => {
            try {
                const reply = await ask("GET", code);
                if (stopped) return;
                if (reply.ok) {
                    const answer = await reply.json();
                    if (stopped) return;
                    if (answer.savedAt > before) show(answer, "");
                    if (answer.savedAt <= before && savedAt.current > answer.savedAt) await send(code);
                    else setStatus("saved");
                } else if (reply.status === 404) {
                    if (!savedAt.current) setTime(Date.now());
                    await send(code);
                } else setStatus("offline");
            } catch {
                if (!stopped) setStatus("offline");
            }
            if (stopped) return;
            ready.current = true;
            // something changed while the first requests were running
            if (savedAt.current > sentAt.current && savedAt.current > before) await send(code);
        })();
        return () => { stopped = true; };
    }, [code, send, show]);

    // after a change: wait a moment, so quick taps become one request
    useEffect(() => {
        const old = latest.current;
        latest.current = state;
        if (old === state || sameGame(old, state)) return;
        if (loaded.current) { loaded.current = false; return; }
        setTime(Date.now());
        // the first request is still running and sends this change itself
        if (!ready.current) return;
        setStatus("saving");
        clearTimeout(waiting.current);
        waiting.current = setTimeout(() => send(code), WAIT);
    }, [state, code, send]);

    // closing the page must not lose the last change
    useEffect(() => {
        const leave = () => { if (waiting.current) send(code, { keepalive: true }); };
        addEventListener("pagehide", leave);
        return () => removeEventListener("pagehide", leave);
    }, [code, send]);

    const openCode = useCallback(async other => {
        try {
            const reply = await ask("GET", other);
            const answer = await reply.json();
            if (!reply.ok) return answer.error;
            clearTimeout(waiting.current);
            waiting.current = null;
            write(CODE_KEY, other);
            show(answer, "Welcome back!");
            setCode(other);
            return "";
        } catch {
            return "The server cannot be reached";
        }
    }, [show]);

    return { code, status, openCode };
}

// messages and the light or dark mode are not worth a request
function sameGame(a, b) {
    return Object.keys(b).every(key => key === "news" || key === "mode" || a[key] === b[key]);
}
