import { useEffect, useRef, useState } from "react";
import { EGG_PRICE, FOOD_PRICE, MAX_LEVEL, rollEgg, stageOf, xpNeeded } from "../game.js";
import { burst, lessMotion } from "../effects.js";
import Monster from "./Monster.jsx";
import Egg from "./Egg.jsx";

export default function Forest({ state, dispatch, chosen, onChoose, onBattle }) {
    const [taps, setTaps] = useState(0);
    const [jump, setJump] = useState({ id: null, turn: 0 });
    const egg = useRef(null);
    const herd = useRef(null);
    const stage = stageOf(chosen.level);
    const before = useRef({ id: chosen.id, stage });

    // light burst when the chosen monster evolves
    useEffect(() => {
        const old = before.current;
        before.current = { id: chosen.id, stage };
        if (old.id === chosen.id && stage > old.stage) burst(herd.current.querySelector("[aria-pressed=true]"), "#fff3b0");
    }, [chosen.id, stage]);

    // keep the chosen monster in view, a new one is added at the end of the row
    useEffect(() => {
        const row = herd.current;
        const one = row.querySelector("[aria-pressed=true]").parentElement;
        row.scrollTo({ left: one.offsetLeft - (row.clientWidth - one.offsetWidth) / 2, behavior: lessMotion() ? "auto" : "smooth" });
    }, [chosen.id]);

    function tapEgg() {
        if (taps < 2) {
            setTaps(taps + 1);
            dispatch({ type: "say", text: taps === 0 ? "It moved. Tap again." : "It's nearly out!" });
            return;
        }
        burst(egg.current, "#e9ff7a");
        const newId = "m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
        dispatch({ type: "hatch", roll: rollEgg(state.found), newId });
        setTaps(0);
        onChoose(newId);
    }

    function pick(monster) {
        onChoose(monster.id);
        setJump({ id: monster.id, turn: jump.turn + 1 });
    }

    const need = xpNeeded(chosen.level);
    const top = chosen.level >= MAX_LEVEL;
    return (
        <section className="forest">
            <ul className="herd" ref={herd}>
                <li className="nest">
                    {state.eggs > 0 ? (
                        <button ref={egg} className="egg-button" aria-label="Tap the egg to hatch it" onClick={tapEgg}>
                            <span className={taps ? "hit" : ""} key={taps}><Egg cracks={taps + 1} /></span>
                        </button>
                    ) : (
                        <button className="buy" disabled={state.coins < EGG_PRICE} onClick={() => dispatch({ type: "buyEgg" })}>New egg<b>{EGG_PRICE} coins</b></button>
                    )}
                    {state.eggs > 1 && <span>{state.eggs} eggs</span>}
                </li>
                {state.monsters.map((m, i) => (
                    <li className={`monster stage-${stageOf(m.level)}`} key={m.id} style={{ "--wait": -(i % 5) * 0.7 + "s" }}>
                        <button aria-pressed={m.id === chosen.id} aria-label={m.name} onClick={() => pick(m)}>
                            <span className={jump.id === m.id ? "jump" : ""} key={jump.id === m.id ? jump.turn : 0}><Monster {...m} /></span>
                        </button>
                        <b>{m.name}</b>
                    </li>
                ))}
            </ul>
            <div className="care">
                <div className="care-info">
                    <strong>{chosen.name}</strong> <span>Level {chosen.level}</span>
                    <div className="meter"><div style={{ width: top ? "100%" : `${chosen.xp / need * 100}%` }} /></div>
                    <small>{top ? "Highest level" : `${need - chosen.xp} XP to level ${chosen.level + 1}${[4, 9].includes(chosen.level) ? ", then it evolves" : ""}`}</small>
                </div>
                <button className="solid" disabled={state.coins < FOOD_PRICE || top} onClick={() => dispatch({ type: "feed", id: chosen.id })}>Feed, {FOOD_PRICE} coins</button>
                <button className="outline" onClick={onBattle}>Battle</button>
            </div>
        </section>
    );
}
