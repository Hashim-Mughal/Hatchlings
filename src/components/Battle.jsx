import { useEffect, useRef, useState } from "react";
import { MONSTERS, TYPES } from "../monsters.js";
import { makeRival, maxHp, strike, typeBonus, winCoins } from "../game.js";
import { burst } from "../effects.js";
import Monster from "./Monster.jsx";

function tell(name, move, hit) {
    if (hit.missed) return `${name} missed!`;
    const extra = hit.bonus > 1 ? " It hits hard!" : hit.bonus < 1 ? " It barely hurts." : "";
    return `${name} hits for ${hit.damage}.${extra}`;
}

function Fighter({ monster, hp, side, hit }) {
    const full = maxHp(monster.level);
    return (
        <div className={`fighter ${side}`}>
            <div className="fighter-info">
                <strong>{monster.name}</strong> <span>{TYPES[MONSTERS[monster.kind].type].name}, level {monster.level}</span>
                <div className={`meter health ${hp / full < 0.3 ? "low" : ""}`}><div style={{ width: `${hp / full * 100}%` }} /></div>
                <small>{hp} / {full}</small>
            </div>
            <div className={["body", hit?.side === side && !hit.missed && "hurt", hit && hit.side !== side && "lunge", hp === 0 && "down"].filter(Boolean).join(" ")} key={hit?.turn}>
                <Monster {...monster} />
                {hit?.side === side && <b className="damage">{hit.missed ? "Miss" : `-${hit.damage}`}</b>}
            </div>
        </div>
    );
}

export default function Battle({ monsters, chosen, onChoose, dispatch }) {
    const [fight, setFight] = useState(null);
    const arena = useRef(null);

    function start() {
        dispatch({ type: "say", text: "" });
        const rival = makeRival(chosen.level);
        const bonus = typeBonus(MONSTERS[chosen.kind].type, MONSTERS[rival.kind].type);
        setFight({
            me: chosen, rival, myHp: maxHp(chosen.level), rivalHp: maxHp(rival.level), turn: 0, now: "me", guard: false, hit: null,
            log: `A wild ${rival.name} appears.` + (bonus > 1 ? " You have the stronger type." : bonus < 1 ? " Careful, its type is stronger." : "")
        });
    }

    function act(move) {
        if (fight.now !== "me") return;
        if (move === "guard") {
            const healed = Math.min(maxHp(fight.me.level), fight.myHp + 6 + fight.me.level);
            setFight({ ...fight, myHp: healed, guard: true, now: "rival", hit: null, turn: fight.turn + 1, log: `${fight.me.name} guards and rests.` });
            return;
        }
        const hit = strike(fight.me, fight.rival, move, false);
        const rivalHp = Math.max(0, fight.rivalHp - hit.damage);
        const won = rivalHp === 0;
        setFight({
            ...fight, rivalHp, guard: false, now: won ? "won" : "rival", turn: fight.turn + 1, hit: { ...hit, side: "rival", turn: fight.turn + 1 },
            log: won ? `You won ${winCoins(fight.rival.level)} coins!` : tell(fight.me.name, move, hit)
        });
        if (won) {
            burst(arena.current, "#ffd34d");
            dispatch({ type: "battleEnd", id: fight.me.id, won: true, rivalLevel: fight.rival.level });
        }
    }

    // the rival answers after a short pause
    useEffect(() => {
        if (fight?.now !== "rival") return;
        const timer = setTimeout(() => {
            const move = Math.random() < 0.3 ? "power" : "hit";
            const hit = strike(fight.rival, fight.me, move, fight.guard);
            const myHp = Math.max(0, fight.myHp - hit.damage);
            const lost = myHp === 0;
            setFight({
                ...fight, myHp, guard: false, now: lost ? "lost" : "me", turn: fight.turn + 1, hit: { ...hit, side: "me", turn: fight.turn + 1 },
                log: lost ? `${fight.me.name} needs a rest. You still learned something.` : tell(fight.rival.name, move, hit)
            });
            if (lost) dispatch({ type: "battleEnd", id: fight.me.id, won: false, rivalLevel: fight.rival.level });
        }, 1000);
        return () => clearTimeout(timer);
    }, [fight, dispatch]);

    if (!fight) {
        const { type } = MONSTERS[chosen.kind];
        return (
            <section className="sheet">
                <h2>Who will fight?</h2>
                <ul className="picks">
                    {monsters.map(m => (
                        <li key={m.id}><button aria-pressed={m.id === chosen.id} onClick={() => onChoose(m.id)}><Monster {...m} /><b>{m.name}</b><span>Level {m.level}</span></button></li>
                    ))}
                </ul>
                <div className="sheet-end">
                    <p>{TYPES[type].name} is strong against {TYPES[type].beats.map(t => TYPES[t].name.toLowerCase()).join(" and ")}.</p>
                    <button className="solid" onClick={start}>Find a rival</button>
                </div>
            </section>
        );
    }

    const over = fight.now === "won" || fight.now === "lost";
    return (
        <section className="arena" ref={arena}>
            <div className="ring">
                <Fighter monster={fight.me} hp={fight.myHp} side="me" hit={fight.hit} />
                <Fighter monster={fight.rival} hp={fight.rivalHp} side="rival" hit={fight.hit} />
            </div>
            <p className="log" role="status">{fight.log}</p>
            <div className="moves">
                {over ? (
                    <>
                        <button className="solid" onClick={start}>Fight again</button>
                        <button className="outline" onClick={() => setFight(null)}>Change monster</button>
                    </>
                ) : (
                    <>
                        <button className="solid" disabled={fight.now !== "me"} onClick={() => act("hit")}>Hit<small>Always lands</small></button>
                        <button className="solid" disabled={fight.now !== "me"} onClick={() => act("power")}>Power hit<small>Stronger, can miss</small></button>
                        <button className="solid" disabled={fight.now !== "me"} onClick={() => act("guard")}>Guard<small>Heal and block</small></button>
                        <button className="outline" onClick={() => setFight(null)}>Run</button>
                    </>
                )}
            </div>
        </section>
    );
}
