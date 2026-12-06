import { setBackgroundScene } from "./background.js?v=8eba900599215921";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export async function fadeOut(element) {
  if (reduced.matches) return;
  try {
    await element.animate(
      [
        { opacity: 1, filter: "blur(0px)" },
        { opacity: 0, filter: "blur(6px)" },
      ],
      { duration: 180, easing: "ease-in", fill: "forwards" },
    ).finished;
  } catch {}
}
export function reveal(element) {
  for (const animation of element.getAnimations()) animation.cancel();
  if (!reduced.matches)
    element.animate(
      [
        { opacity: 0, transform: "translateY(12px)", filter: "blur(5px)" },
        { opacity: 1, transform: "translateY(0)", filter: "blur(0px)" },
      ],
      { duration: 650, easing: "cubic-bezier(.2,.7,.2,1)" },
    );
}
export function applyDisplay(scene) {
  setBackgroundScene(scene);
  const display = scene.display || {};
  document.body.dataset.mode = ["bust", "portrait", "fullbody"].includes(
    display.mode,
  )
    ? display.mode
    : "bust";
  const palette =
    Array.isArray(display.palette) &&
    display.palette.length === 2 &&
    display.palette.every((c) => /^#[\da-f]{6}$/i.test(c))
      ? display.palette
      : ["#57305d", "#b67948"];
  document.documentElement.style.setProperty("--scene-primary", palette[0]);
  document.documentElement.style.setProperty("--scene-secondary", palette[1]);
  document.body.classList.toggle("edge-fade", display.edgeFade !== false);
}
