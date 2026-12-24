import { memo, useState } from "react";

const Mushroom = ({ x, y, size, color }) => (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
        <path d="M-7 0q3-40-2-70h18q-5 30-2 70z" fill="#1d5a56" />
        <path d="M-46-66q4-50 46-50t46 50q-46 16-92 0z" fill={color} />
        <circle cx="-16" cy="-88" r="6" fill="#fff" opacity="0.5" /><circle cx="14" cy="-96" r="5" fill="#fff" opacity="0.5" />
    </g>
);
const Trunk = ({ x, w }) => <path d={`M${x} 0h${w}q-10 300 ${w * 0.7} 700h-${w * 2.4}q${w * 0.8}-400 ${w * 0.7}-700z`} fill="#041012" />;

// the forest behind everything in dark mode
function Scene() {
    const [flies] = useState(() => Array.from({ length: 20 }, () => ({
        left: Math.random() * 96 + "%", top: 15 + Math.random() * 65 + "%", animationDelay: -Math.random() * 9 + "s"
    })));
    return (
        <div className="scene" aria-hidden="true">
            <svg viewBox="0 0 1400 700" preserveAspectRatio="xMidYMax slice">
                <Trunk x={90} w={70} /><Trunk x={330} w={34} /><Trunk x={1050} w={38} /><Trunk x={1250} w={80} />
                <Mushroom x={95} y={600} size={1.7} color="#d14f9b" /><Mushroom x={180} y={612} size={0.8} color="#ff8a5c" />
                <Mushroom x={1310} y={600} size={1.9} color="#4fb7e0" /><Mushroom x={1215} y={612} size={0.8} color="#d14f9b" />
                <path d="M0 610q350-50 700-30t700 20v100h-1400z" fill="#0b2e2d" />
            </svg>
            {flies.map((style, i) => <span className="fly" style={style} key={i} />)}
        </div>
    );
}
export default memo(Scene);
