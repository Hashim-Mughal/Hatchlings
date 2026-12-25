import { useState } from "react";
import { MONSTERS } from "../monsters.js";
import { dayString, giftCoins } from "../game.js";
import Scene from "./Scene.jsx";
import Forest from "./Forest.jsx";
import Battle from "./Battle.jsx";
import Collection from "./Collection.jsx";
import Badges from "./Badges.jsx";
import SaveCode from "./SaveCode.jsx";

const TABS = { forest: "Forest", battle: "Battle", collection: "Collection", badges: "Badges", save: "Save" };

// dark mode: the same monsters, awake
export default function World({ state, dispatch, cloud, onLeave }) {
    const [tab, setTab] = useState("forest");
    const [chosenId, setChosenId] = useState(null);
    const chosen = state.monsters.find(m => m.id === chosenId) || state.monsters.find(m => m.star) || state.monsters[0];
    const giftReady = state.lastGift !== dayString();
    const nextStreak = state.lastGift === dayString(1) ? state.streak + 1 : 1;

    function open(next) {
        dispatch({ type: "say", text: "" });
        setTab(next);
        scrollTo(0, 0);
    }

    return (
        <main className="world">
            <Scene />
            <header>
                <div>
                    <h1>Hatchlings</h1>
                    <p className="found">{state.found.length} of {Object.keys(MONSTERS).length} found</p>
                </div>
                <div className="purse">
                    {giftReady && <button className="gift" onClick={() => dispatch({ type: "gift", today: dayString(), yesterday: dayString(1) })}>Daily gift: {giftCoins(nextStreak)}</button>}
                    <span className="coins"><i />{state.coins}<span className="sr"> coins</span></span>
                    <button id="leave" className="pill" onClick={onLeave}>Back to light</button>
                </div>
            </header>
            <nav className="tabs">
                {Object.entries(TABS).map(([key, label]) => (
                    <button key={key} aria-current={tab === key ? "page" : undefined} onClick={() => open(key)}>{label}</button>
                ))}
            </nav>
            <p className="message" role="status" key={state.news}>{state.news}</p>
            {tab === "forest" && <Forest state={state} dispatch={dispatch} chosen={chosen} onChoose={setChosenId} onBattle={() => open("battle")} />}
            {tab === "battle" && <Battle monsters={state.monsters} chosen={chosen} onChoose={setChosenId} dispatch={dispatch} />}
            {tab === "collection" && <Collection found={state.found} />}
            {tab === "badges" && <Badges state={state} dispatch={dispatch} />}
            {tab === "save" && <SaveCode {...cloud} />}
        </main>
    );
}
