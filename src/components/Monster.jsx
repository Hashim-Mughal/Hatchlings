import { MONSTERS } from "../monsters.js";
import { stageOf } from "../game.js";

const WING = "M58 118Q-4 28-14 104Q0 98 8 112Q22 104 32 122Q44 118 56 140z";

// level 5 adds wings and level 10 adds a crown
export default function Monster({ kind, level = 1, golden = false, shadow = false }) {
    const { art, color, top } = MONSTERS[kind];
    const stage = stageOf(level);
    const className = ["monster-art", golden && "golden", shadow && "shadow"].filter(Boolean).join(" ");
    return (
        <svg className={className} viewBox="-20 -20 240 220" aria-hidden="true" style={{ "--glow": color }}>
            {stage > 1 && (
                <g fill={color} stroke="#ffffff" strokeOpacity="0.55" strokeWidth="4" strokeLinejoin="round">
                    <path className="wing left" d={WING} />
                    <g transform="translate(200 0) scale(-1 1)"><path className="wing" d={WING} /></g>
                </g>
            )}
            {/* the drawings are constants from monsters.js, never user text */}
            <g dangerouslySetInnerHTML={{ __html: art }} />
            {stage > 2 && <path transform={`translate(0 ${top - 34})`} d="M72 4l13 13l15-21l15 21l13-13l-5 34h-46z" fill="#ffd34d" stroke="#b87a00" strokeWidth="3" strokeLinejoin="round" />}
        </svg>
    );
}
