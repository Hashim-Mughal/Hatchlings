import { useState } from "react";
import { BADGES, BADGE_COINS } from "../game.js";

export default function Badges({ state, dispatch }) {
    const [sure, setSure] = useState(false);
    return (
        <section className="sheet">
            <h2>Badges</h2>
            <p>Each one gives {BADGE_COINS} coins.</p>
            <ul className="badges">
                {BADGES.map(b => {
                    const have = state.badges.includes(b.id);
                    const count = have ? b.goal : Math.min(b.count(state), b.goal);
                    return (
                        <li key={b.id} className={have ? "have" : ""}>
                            <svg viewBox="-3 0 66 66" aria-hidden="true"><path d="M30 3l8 7l11-1l2 11l8 8l-6 9l1 11l-11 3l-6 9l-10-4l-10 4l-6-9l-11-3l1-11l-6-9l8-8l2-11l11 1z" /><path className="tick" d="M19 30l8 8l15-16" /></svg>
                            <div>
                                <b>{b.name}</b>
                                <span>{b.text}</span>
                                <div className="meter"><div style={{ width: `${count / b.goal * 100}%` }} /></div>
                                <small>{have ? "Earned" : `${count} of ${b.goal}`}</small>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <button className="outline" onClick={() => { if (sure) dispatch({ type: "reset" }); setSure(!sure); }}>{sure ? "Yes, delete everything and start again" : "Start again"}</button>
        </section>
    );
}
