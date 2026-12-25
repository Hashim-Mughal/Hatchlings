import { useState } from "react";
import { cleanCode, isCode, showCode } from "../code.js";

const STATUS = {
    saving: "Saving...",
    saved: "Saved online",
    offline: "Saved in this browser only, the server cannot be reached"
};

export default function SaveCode({ code, status, openCode }) {
    const [text, setText] = useState("");
    const [problem, setProblem] = useState("");
    const [busy, setBusy] = useState(false);

    async function open(e) {
        e.preventDefault();
        const other = cleanCode(text);
        if (!isCode(other)) return setProblem("A save code has 16 letters and numbers");
        setBusy(true);
        const error = await openCode(other);
        setBusy(false);
        setProblem(error);
        if (!error) setText("");
    }

    return (
        <section className="sheet save-code">
            <h2>Your save code</h2>
            <output>{showCode(code)}</output>
            <p role="status">{STATUS[status]}</p>
            <p>Use it to play on another device. Keep it private, anyone with the code can open your game.</p>
            <form onSubmit={open}>
                <label>Code from another device
                    <input value={text} maxLength={24} autoComplete="off" spellCheck="false" onChange={e => setText(e.target.value)} />
                </label>
                <button className="outline" disabled={busy || !text.trim()}>Open game</button>
            </form>
            {problem && <p className="problem" role="alert">{problem}</p>}
        </section>
    );
}
