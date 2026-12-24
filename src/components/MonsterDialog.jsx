import { useEffect, useRef, useState } from "react";
import { MONSTERS, TYPES } from "../monsters.js";
import { RELEASE_COINS } from "../game.js";
import Monster from "./Monster.jsx";

export default function MonsterDialog({ monster, canRelease, dispatch, onClose }) {
    const box = useRef(null);
    const [name, setName] = useState(monster.name);
    const [sure, setSure] = useState(false);
    const { type } = MONSTERS[monster.kind];
    const strong = TYPES[type].beats.map(t => TYPES[t].name.toLowerCase()).join(" and ");

    const pressedOutside = useRef(false);

    useEffect(() => box.current.showModal(), []);

    // close() gives the focus back to the card. the browser's own close event can come late,
    // so the dialog is removed right away
    function close() {
        if (!box.current) return;
        box.current.close();
        onClose();
    }

    function saveName(e) {
        e.preventDefault();
        dispatch({ type: "rename", id: monster.id, name });
        close();
    }

    function release() {
        if (!sure) return setSure(true);
        close();
        dispatch({ type: "release", id: monster.id });
        document.querySelector("h1").focus();
    }

    return (
        <dialog ref={box} className="dialog" aria-label={monster.name} onClose={close}
            onCancel={e => { e.preventDefault(); close(); }}
            onPointerDown={e => { pressedOutside.current = e.target === box.current; }}
            onClick={e => e.target === box.current && pressedOutside.current && close()}>
            <div className="dialog-inside">
                <Monster {...monster} />
                <p>{TYPES[type].name}, level {monster.level}{monster.golden && ", golden"}</p>
                <p className="soft">Strong against {strong}</p>
                <form onSubmit={saveName}>
                    <label>Name
                        <input value={name} maxLength={14} onChange={e => setName(e.target.value)} />
                    </label>
                    <button className="solid" disabled={!name.trim()}>Save</button>
                </form>
                <div className="dialog-end">
                    <button className="danger" disabled={!canRelease} onClick={release}>{sure ? `Yes, release for ${RELEASE_COINS} coins` : "Release"}</button>
                    <button onClick={close}>Close</button>
                </div>
            </div>
        </dialog>
    );
}
