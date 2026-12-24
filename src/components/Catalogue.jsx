import { useState } from "react";
import { MONSTERS, TYPES } from "../monsters.js";
import Monster from "./Monster.jsx";
import Egg from "./Egg.jsx";
import MonsterDialog from "./MonsterDialog.jsx";

const SORTS = {
    newest: () => 0,
    name: (a, b) => a.name.localeCompare(b.name),
    level: (a, b) => b.level - a.level,
    favourites: (a, b) => b.star - a.star
};

// light mode: only the list, no game
export default function Catalogue({ state, dispatch, onEnter }) {
    const [search, setSearch] = useState("");
    const [sort, setSort] = useState("newest");
    const [openId, setOpenId] = useState(null);

    const word = search.trim().toLowerCase();
    const shown = [...state.monsters].reverse()
        .filter(m => `${m.name} ${MONSTERS[m.kind].name} ${TYPES[MONSTERS[m.kind].type].name}`.toLowerCase().includes(word))
        .sort(SORTS[sort]);
    const open = state.monsters.find(m => m.id === openId);
    const count = state.monsters.length;

    return (
        <>
            <main className="catalogue">
                <header>
                    <div>
                        <h1 tabIndex={-1}>Hatchlings</h1>
                        <p>{count} {count === 1 ? "monster" : "monsters"}</p>
                    </div>
                    <div className="find">
                        <input type="search" placeholder="Search" aria-label="Search by name or type" value={search} onChange={e => setSearch(e.target.value)} />
                        <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
                            <option value="newest">Newest</option>
                            <option value="name">Name</option>
                            <option value="level">Level</option>
                            <option value="favourites">Favourites</option>
                        </select>
                    </div>
                </header>
                <ul className="cards">
                    {shown.map(m => (
                        <li className="card" key={m.id}>
                            <button className="card-open" onClick={() => setOpenId(m.id)}>
                                <Monster {...m} />
                                <strong>{m.name}</strong>
                                <span>{TYPES[MONSTERS[m.kind].type].name}, level {m.level}</span>
                            </button>
                            <button className="star" aria-pressed={m.star} aria-label={`Favourite ${m.name}`} onClick={() => dispatch({ type: "star", id: m.id })}>{m.star ? "★" : "☆"}</button>
                        </li>
                    ))}
                </ul>
                {!shown.length && <p className="empty">No monster matches “{search}”</p>}
            </main>

            {/* the page is torn at the bottom and the dark world shows through */}
            <section className="tear" aria-label="The dark side">
                <div className="tear-inside">
                    <span className="eyes" style={{ left: "12%", top: "52%" }} />
                    <span className="eyes small" style={{ left: "27%", top: "36%" }} />
                    <span className="eyes small" style={{ left: "71%", top: "40%" }} />
                    <span className="eyes" style={{ left: "85%", top: "56%" }} />
                </div>
                <button id="enter" className="egg-button" aria-label="Open the dark world" onClick={onEnter}><Egg /></button>
                <p className="hint">Something is moving in there. Tap the egg.</p>
            </section>

            {open && <MonsterDialog key={open.id} monster={open} canRelease={count > 1} dispatch={dispatch} onClose={() => setOpenId(null)} />}
        </>
    );
}
