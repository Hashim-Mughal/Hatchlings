import { MONSTERS, TYPES } from "../monsters.js";
import Monster from "./Monster.jsx";

export default function Collection({ found }) {
    return (
        <section className="sheet">
            <h2>Collection</h2>
            <ul className="kinds">
                {Object.entries(MONSTERS).map(([kind, { name, type }]) => {
                    const have = found.includes(kind);
                    return (
                        <li key={kind}>
                            <Monster kind={kind} shadow={!have} />
                            <b>{have ? name : "Not found"}</b>
                            <span>{TYPES[type].name}</span>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
