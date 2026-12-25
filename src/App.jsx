import { useEffect, useLayoutEffect, useReducer } from "react";
import { flushSync } from "react-dom";
import { useCloudSave } from "./cloud.js";
import { load, reducer, save } from "./game.js";
import { lessMotion } from "./effects.js";
import Catalogue from "./components/Catalogue.jsx";
import World from "./components/World.jsx";

export default function App() {
    const [state, dispatch] = useReducer(reducer, undefined, load);

    const cloud = useCloudSave(state, dispatch);

    useEffect(() => save(state), [state]);
    useLayoutEffect(() => { document.documentElement.dataset.mode = state.mode; }, [state.mode]);

    // the other mode opens as a circle around the button that was pressed
    function switchMode(mode, e) {
        const box = e.currentTarget.getBoundingClientRect();
        const x = box.left + box.width / 2, y = box.top + box.height / 2;
        const change = () => {
            flushSync(() => dispatch({ type: "mode", mode }));
            scrollTo(0, 0);
        };
        const focus = () => document.getElementById(mode === "dark" ? "leave" : "enter")?.focus({ preventScroll: true });
        if (!document.startViewTransition || lessMotion()) {
            change();
            focus();
            return;
        }
        const size = Math.hypot(innerWidth, innerHeight);
        const move = document.startViewTransition(change);
        move.ready.then(() => document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${size}px at ${x}px ${y}px)`] },
            { duration: 800, easing: "ease-in", pseudoElement: "::view-transition-new(root)" }
        )).catch(() => {});
        move.finished.then(focus);
    }

    return state.mode === "light"
        ? <Catalogue state={state} dispatch={dispatch} onEnter={e => switchMode("dark", e)} />
        : <World state={state} dispatch={dispatch} cloud={cloud} onLeave={e => switchMode("light", e)} />;
}
