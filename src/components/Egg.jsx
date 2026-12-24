const CRACKS = [
    ["M100 58l-12 20l18 14l-14 20l12 14"],
    ["M92 112l-26 6l-10 18", "M106 92l24 4l12-14"],
    ["M104 126l22 12l6 24", "M66 118l-18-14", "M130 96l22 14"]
];

// more cracks show with every tap
export default function Egg({ cracks = 1 }) {
    return (
        <svg className="egg-art" viewBox="0 0 200 220" aria-hidden="true">
            <ellipse cx="100" cy="206" rx="58" ry="8" fill="#02090a" opacity="0.6" />
            <path d="M100 14q64 60 64 116q0 74-64 74t-64-74q0-56 64-116z" fill="#24595a" />
            <path d="M100 14q64 60 64 116q0 74-64 74q-10 0-20-3q56-12 54-78q-2-54-42-101z" fill="#184244" />
            <g fill="#3c8580"><ellipse cx="66" cy="150" rx="13" ry="16" /><circle cx="78" cy="78" r="8" /><circle cx="126" cy="168" r="10" /></g>
            <g className="crack" fill="none" stroke="#e9ff7a" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
                {CRACKS.slice(0, cracks).flat().map(d => <path key={d} d={d} />)}
            </g>
        </svg>
    );
}
