export const lessMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// small pieces fly out from the middle of an element
export function burst(element, color) {
    if (!element || lessMotion()) return;
    const box = element.getBoundingClientRect();
    for (let i = 0; i < 36; i++) {
        const bit = document.createElement("span");
        bit.className = "bit";
        bit.style.left = box.left + box.width / 2 + "px";
        bit.style.top = box.top + box.height / 2 + "px";
        bit.style.background = i % 3 ? color : "#3c8580";
        document.body.append(bit);
        const angle = Math.random() * 7, far = 90 + Math.random() * 230;
        bit.animate([
            { transform: "none", opacity: 1 },
            { transform: `translate(${Math.cos(angle) * far}px, ${Math.sin(angle) * far}px) rotate(500deg) scale(0.3)`, opacity: 0 }
        ], { duration: 950, easing: "ease-out" }).onfinish = () => bit.remove();
    }
}
