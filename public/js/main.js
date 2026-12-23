import { initScene } from "./scene.js";
import { initHud } from "./treasures.js";
import { initSections } from "./sections.js";
import { initRsvp } from "./rsvp.js";

initHud();
initSections();
initRsvp();
initScene();

console.log(
  "%c🔍 Tiens, un·e curieux·se ! Il y a 12 trésors cachés sur ce site. Indice : tapez « oui ».",
  "font-size:14px;background:#ffe600;color:#222;padding:6px 10px;border:2px solid #222;border-radius:8px",
);
