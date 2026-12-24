// each type is strong against two others
export const TYPES = {
    fire: { name: "Fire", beats: ["plant", "ice"] },
    water: { name: "Water", beats: ["fire", "rock"] },
    plant: { name: "Plant", beats: ["water", "rock"] },
    electric: { name: "Electric", beats: ["water", "air"] },
    ice: { name: "Ice", beats: ["air", "plant"] },
    rock: { name: "Rock", beats: ["electric", "fire"] },
    air: { name: "Air", beats: ["space", "fire"] },
    space: { name: "Space", beats: ["ice", "electric"] }
};

// every monster is an SVG drawing. parts with the classes ear, tail, glow and lid move in dark mode
const eye = (x, y, r = 11) => `
    <circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>
    <circle cx="${x + 1.5}" cy="${y + 1}" r="${r * 0.6}" fill="#16211f"/>
    <circle cx="${x + 3.5}" cy="${y - 2.5}" r="${r * 0.22}" fill="#fff"/>`;
const eyes = (...list) => `<g class="lid" style="transform-origin:100px ${list[0][1]}px">${list.map(e => eye(...e)).join("")}</g>`;

export const MONSTERS = {
    cindle: {
        name: "Cindle", type: "fire", color: "#ff7a45", top: 26,
        art: `<path class="tail" d="M146 150q38 4 34-34q-3 12-14 12q6-20-8-30q2 26-22 38z" fill="#ffb13d"/>
            <path d="M100 26q8 24 30 40q32 26 26 66q-6 42-56 42t-56-42q-5-32 18-54q2 12 12 16q-4-40 26-68z" fill="#ff7a45"/>
            <path class="glow" d="M100 104q28 20 26 42q-3 24-26 24t-26-24q-2-22 26-42z" fill="#ffd26b"/>
            <path d="M86 138q14 14 28 0l-4 9l-6-4l-4 6l-5-6l-6 4z" fill="#7b2512"/>
            <ellipse cx="78" cy="176" rx="15" ry="8" fill="#d9532a"/><ellipse cx="122" cy="176" rx="15" ry="8" fill="#d9532a"/>
            ${eyes([79, 116], [121, 116])}`
    },
    mossop: {
        name: "Mossop", type: "plant", color: "#6fbf4a", top: 26,
        art: `<path d="M52 104q-6 74 48 74t48-74z" fill="#e6dfc3"/>
            <path d="M22 104q4-70 78-72q74 2 78 72q-78 22-156 0z" fill="#6fbf4a"/>
            <g class="glow" fill="#d8f39a"><circle cx="66" cy="72" r="12"/><circle cx="112" cy="56" r="9"/><circle cx="142" cy="86" r="11"/><circle cx="96" cy="92" r="6"/></g>
            <path class="ear" d="M100 34q-4-24 18-28q4 20-18 28z" fill="#3f8a34"/>
            <path d="M90 154q10 8 20 0" fill="none" stroke="#57503a" stroke-width="4" stroke-linecap="round"/>
            <circle cx="66" cy="148" r="7" fill="#f3b6a0"/><circle cx="134" cy="148" r="7" fill="#f3b6a0"/>
            <ellipse cx="78" cy="180" rx="14" ry="7" fill="#bdb48f"/><ellipse cx="122" cy="180" rx="14" ry="7" fill="#bdb48f"/>
            ${eyes([80, 132, 10], [120, 132, 10])}`
    },
    zizzle: {
        name: "Zizzle", type: "electric", color: "#f4c21f", top: 46,
        art: `<g class="ear"><path d="M72 62l-14-22l12-2l-12-28l28 30l-12 3l12 18z" fill="#3b3560"/><path d="M128 62l14-22l-12-2l12-28l-28 30l12 3l-12 18z" fill="#3b3560"/></g>
            <path d="M100 48l16 10l20-4l4 20l20 10l-6 20l14 18l-16 14l0 20l-20 4l-12 16l-20-6l-20 6l-12-16l-20-4l0-20l-16-14l14-18l-6-20l20-10l4-20l20 4z" fill="#f4c21f"/>
            <path class="glow" d="M106 128l-20 22h12l-6 18l22-24h-12z" fill="#fff6c2"/>
            <path d="M88 120h24l-4 6l-4-6l-4 6l-4-6l-4 6z" fill="#3b3560"/>
            <ellipse cx="80" cy="180" rx="12" ry="7" fill="#3b3560"/><ellipse cx="120" cy="180" rx="12" ry="7" fill="#3b3560"/>
            ${eyes([78, 98, 13], [122, 98, 13])}`
    },
    frostub: {
        name: "Frostub", type: "ice", color: "#5fb8e8", top: 30,
        art: `<g class="glow"><path d="M60 78l-16-44l34 28z" fill="#bdeaff"/><path d="M84 62l16-54l18 54z" fill="#e3f7ff"/><path d="M124 64l32-32l-14 46z" fill="#bdeaff"/></g>
            <path d="M40 132q0-76 60-76t60 76q0 44-60 44t-60-44z" fill="#5fb8e8"/>
            <circle cx="52" cy="82" r="15" fill="#5fb8e8"/><circle cx="148" cy="82" r="15" fill="#5fb8e8"/><circle cx="52" cy="82" r="7" fill="#d7f1fc"/><circle cx="148" cy="82" r="7" fill="#d7f1fc"/>
            <ellipse cx="100" cy="134" rx="30" ry="22" fill="#e8f8ff"/>
            <ellipse cx="100" cy="124" rx="9" ry="6" fill="#1f4c66"/><path d="M100 130v8q-8 8-15 2M100 138q8 8 15 2" fill="none" stroke="#1f4c66" stroke-width="3.5" stroke-linecap="round"/>
            <path d="M91 146l4 10l4-10zM101 146l4 10l4-10z" fill="#fff"/>
            <ellipse cx="70" cy="176" rx="18" ry="9" fill="#3d8fc0"/><ellipse cx="130" cy="176" rx="18" ry="9" fill="#3d8fc0"/>
            ${eyes([74, 104], [126, 104])}`
    },
    nimbun: {
        name: "Nimbun", type: "air", color: "#a58be8", top: 52,
        art: `<g class="ear"><path d="M70 70q-24-54 0-60q20 8 12 56z" fill="#a58be8"/><path d="M130 70q24-54 0-60q-20 8-12 56z" fill="#a58be8"/></g>
            <path d="M48 162a30 30 0 0 1-8-56a34 34 0 0 1 40-42a40 40 0 0 1 56 8a34 34 0 0 1 26 46a26 26 0 0 1-14 44z" fill="#a58be8"/>
            <path class="glow" d="M66 158a18 18 0 0 1 8-30a26 26 0 0 1 48-2a18 18 0 0 1 12 32z" fill="#e2d7ff"/>
            <path d="M92 128q8 9 16 0" fill="none" stroke="#3d2b6b" stroke-width="4" stroke-linecap="round"/>
            ${eyes([80, 108], [120, 108])}`
    },
    oribble: {
        name: "Oribble", type: "space", color: "#e05aa8", top: 40,
        art: `<path class="tail" d="M60 160q-44 10-38-28q10 14 34 6z" fill="#b83c86"/>
            <path d="M46 130q0-78 54-78t54 78q2 48-20 46q-10 0-14-12q-6 14-20 14t-20-14q-4 12-14 12q-22 2-20-46z" fill="#e05aa8"/>
            <ellipse class="glow" cx="100" cy="66" rx="66" ry="13" fill="none" stroke="#ffe08a" stroke-width="7"/>
            <path d="M62 54q38-14 76 0q-6-18-38-20q-32 2-38 20z" fill="#e05aa8"/>
            <path d="M86 146q14 12 28 0" fill="none" stroke="#5c1541" stroke-width="4" stroke-linecap="round"/>
            ${eyes([100, 112, 22])}`
    },
    bubblin: {
        name: "Bubblin", type: "water", color: "#2fa7a0", top: 38,
        art: `<g class="ear" fill="none" stroke="#23807b" stroke-width="11" stroke-linecap="round"><path d="M64 132q-12 24 2 48"/><path d="M88 136q-6 26 2 50"/><path d="M112 136q6 26-2 50"/><path d="M136 132q12 24-2 48"/></g>
            <path d="M34 126q-4-86 66-88q70 2 66 88q-8 16-22 4q-11 14-22 2q-11 12-22 0q-11 12-22 0q-11 12-22-2q-14 12-22-4z" fill="#2fa7a0"/>
            <g class="glow" fill="#b9fff0"><circle cx="70" cy="66" r="10"/><circle cx="94" cy="54" r="5"/><circle cx="136" cy="78" r="7"/></g>
            <path d="M90 114q10 9 20 0" fill="none" stroke="#0c4441" stroke-width="4" stroke-linecap="round"/>
            ${eyes([78, 96], [122, 96])}`
    },
    clampet: {
        name: "Clampet", type: "water", color: "#e4574f", top: 74,
        art: `<g class="tail" fill="#e4574f"><path d="M44 128q-32-10-30-40q-16-28 14-38l-2 24l18-16q14 20-6 34q2 16 18 22z"/></g>
            <g class="ear" fill="#e4574f"><path d="M156 128q32-10 30-40q16-28-14-38l2 24l-18-16q-14 20 6 34q-2 16-18 22z"/></g>
            <path d="M82 104v-28M118 104v-28" stroke="#b63c36" stroke-width="8"/>
            <ellipse cx="100" cy="136" rx="66" ry="40" fill="#e4574f"/><path class="glow" d="M60 154q40 26 80 0q-40 12-80 0z" fill="#ffd0a8"/>
            <path d="M88 138q12 12 24 0z" fill="#6b1a17"/>
            <g fill="#b63c36"><ellipse cx="54" cy="176" rx="12" ry="7"/><ellipse cx="84" cy="182" rx="12" ry="7"/><ellipse cx="116" cy="182" rx="12" ry="7"/><ellipse cx="146" cy="176" rx="12" ry="7"/></g>
            ${eyes([82, 74, 14], [118, 74, 14])}`
    },
    cobbo: {
        name: "Cobbo", type: "rock", color: "#8d8a99", top: 34,
        art: `<path class="tail" d="M42 104l-28 14l-4 30l18 12l18-14z" fill="#75728a"/><path class="ear" d="M158 104l28 14l4 30l-18 12l-18-14z" fill="#75728a"/>
            <path d="M60 46l44-14l42 20l20 52l-12 56l-34 20h-44l-34-24l-8-56z" fill="#8d8a99"/>
            <path d="M104 32l42 20l20 52l-12 56l-34 20q26-70-16-148z" fill="#75728a"/>
            <path d="M60 46l44-14l42 20q-18 14-34 4q-14 14-28 2q-12 8-24-12z" fill="#7dbb58"/>
            <g class="glow" fill="none" stroke="#ffb35c" stroke-width="5" stroke-linejoin="round"><path d="M64 142l14 12l-6 16M132 136l-12 14l10 14"/></g>
            <path d="M84 126h32" stroke="#35333f" stroke-width="6" stroke-linecap="round"/>
            <ellipse cx="78" cy="184" rx="18" ry="8" fill="#5f5c70"/><ellipse cx="124" cy="184" rx="18" ry="8" fill="#5f5c70"/>
            ${eyes([80, 98], [120, 98])}`
    },
    hootle: {
        name: "Hootle", type: "air", color: "#b9794f", top: 44,
        art: `<path d="M48 74l-6-46l36 26zM152 74l6-46l-36 26z" fill="#8f5634"/>
            <path d="M40 112q0-66 60-66t60 66q0 68-60 68t-60-68z" fill="#b9794f"/>
            <path class="tail" d="M42 100q-30 36-6 64q16-14 20-40z" fill="#8f5634"/><path class="ear" d="M158 100q30 36 6 64q-16-14-20-40z" fill="#8f5634"/>
            <path class="glow" d="M66 142q34-28 68 0q-4 34-34 34t-34-34z" fill="#f6dcb4"/>
            <circle cx="76" cy="96" r="25" fill="#f6dcb4"/><circle cx="124" cy="96" r="25" fill="#f6dcb4"/>
            <path d="M91 112h18l-9 16z" fill="#f2a32c"/><path d="M78 182l-8 8M82 182v9M118 182v9M122 182l8 8" stroke="#f2a32c" stroke-width="6" stroke-linecap="round"/>
            ${eyes([77, 96, 17], [123, 96, 17])}`
    },
    thistlo: {
        name: "Thistlo", type: "plant", color: "#2f9b6a", top: 34,
        art: `<g fill="none" stroke="#2f9b6a" stroke-width="24" stroke-linecap="round"><path class="tail" d="M62 132h-24q-8 0-8-10v-22"/><path class="ear" d="M138 118h24q8 0 8-10v-26"/></g>
            <path d="M54 176v-86q0-54 46-54t46 54v86q-46 14-92 0z" fill="#2f9b6a"/>
            <g stroke="#c9f5b5" stroke-width="4" stroke-linecap="round"><path d="M72 62l-5-5M128 62l5-5M66 140l-6 3M134 140l6 3M78 164l-3 6M122 164l3 6M100 158v8"/></g>
            <g class="glow" fill="#ff8fc4"><circle cx="86" cy="30" r="11"/><circle cx="114" cy="30" r="11"/><circle cx="100" cy="18" r="11"/><circle cx="100" cy="34" r="11"/></g><circle cx="100" cy="28" r="7" fill="#ffe07a"/>
            <path d="M88 128q12 12 24 0" fill="none" stroke="#0e4029" stroke-width="4" stroke-linecap="round"/>
            ${eyes([80, 102, 13], [120, 102, 13])}`
    },
    lumora: {
        name: "Lumora", type: "space", color: "#6f6ae0", top: 56,
        art: `<g class="ear"><path d="M92 92q-60-74-84-40q-14 40 34 62q-32 18-14 44q34 20 66-30z" fill="#6f6ae0"/><path d="M108 92q60-74 84-40q14 40-34 62q32 18 14 44q-34 20-66-30z" fill="#6f6ae0"/>
            <g class="glow" fill="#ffd9f4"><circle cx="38" cy="74" r="12"/><circle cx="162" cy="74" r="12"/><circle cx="48" cy="142" r="8"/><circle cx="152" cy="142" r="8"/></g></g>
            <path d="M90 62q-10-34-28-36M110 62q10-34 28-36" fill="none" stroke="#403a9c" stroke-width="5" stroke-linecap="round"/>
            <path d="M66 92q0-36 34-36t34 36q0 22-10 30q4 50-24 62q-28-12-24-62q-10-8-10-30z" fill="#f3e6ff"/>
            <path d="M80 140q20 10 40 0M84 158q16 8 32 0" fill="none" stroke="#b9a3e6" stroke-width="5" stroke-linecap="round"/>
            <path d="M92 114q8 7 16 0" fill="none" stroke="#403a9c" stroke-width="4" stroke-linecap="round"/>
            ${eyes([84, 94, 12], [116, 94, 12])}`
    }
};
