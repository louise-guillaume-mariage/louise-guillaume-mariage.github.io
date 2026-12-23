// Hidden treasures: tracked in localStorage, shown in the floating HUD.
import { confetti, fireworks, toast, sfx, sound } from "./fx.js";

const LIST = [
  { id: "maries", label: "Les mariés retrouvés", hint: "Deux têtes connues se cachent dans la foule…" },
  { id: "chateau", label: "Feu d'artifice au château", hint: "Le château a l'air un peu trop calme." },
  { id: "sun", label: "La nuit tombe", hint: "Quelqu'un peut éteindre la lumière ?" },
  { id: "cloud", label: "Pluie d'amour", hint: "Un nuage bien chargé…" },
  { id: "dog", label: "Brocoli, le chien de la fête", hint: "Brocoli court partout, celui-là." },
  { id: "cake", label: "Pièce montée XXL", hint: "On peut toujours rajouter un étage." },
  { id: "duck", label: "Le canard du lac", hint: "Coin." },
  { id: "ring", label: "L'alliance perdue", hint: "Quelque chose brille dans l'herbe…" },
  { id: "balloon", label: "Montgolfière", hint: "Tout le monde à bord !" },
  { id: "champagne", label: "Pyramide de champagne", hint: "Le bar mérite une visite." },
  { id: "frog", label: "Le prince grenouille", hint: "Un bisou sur le lac ?" },
  { id: "oui", label: "Le mot magique", hint: "Tapez au clavier ce qu'on dit à la mairie." },
];
const KEY = "treasures-v1";
const found = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));

const hud = document.getElementById("hud");
const count = hud.querySelector(".hud-count");
const panel = hud.querySelector(".hud-panel");
const list = hud.querySelector(".hud-list");

function render() {
  count.textContent = `${found.size}/${LIST.length}`;
  list.innerHTML = LIST.map((t) => found.has(t.id)
    ? `<li class="ok">✅ ${t.label}</li>`
    : `<li>❓ <span>${t.hint}</span></li>`).join("");
}

export function unlock(id) {
  if (found.has(id)) return false;
  found.add(id);
  localStorage.setItem(KEY, JSON.stringify([...found]));
  render();
  const t = LIST.find((x) => x.id === id);
  hud.classList.remove("bump"); void hud.offsetWidth; hud.classList.add("bump");
  toast(`🗝️ <b>Trésor trouvé !</b> ${t.label} <small>(${found.size}/${LIST.length})</small>`);
  sfx.chime();
  if (found.size === LIST.length) {
    setTimeout(() => {
      sfx.fanfare();
      fireworks(innerWidth / 2, innerHeight / 3, 10);
      confetti(innerWidth / 2, innerHeight, 250, 1.6);
      toast("🏆 <b>Tous les trésors !</b> Vous êtes officiellement témoin d'honneur du chaos.", 7000);
    }, 900);
  }
  return true;
}

export function initHud() {
  render();
  hud.querySelector(".hud-btn").addEventListener("click", () => panel.toggleAttribute("hidden"));
  hud.querySelector(".hud-reset").addEventListener("click", () => {
    found.clear();
    localStorage.removeItem(KEY);
    render();
  });
  const mute = hud.querySelector(".hud-mute");
  const paint = () => (mute.textContent = sound.muted ? "🔇 Son coupé" : "🔊 Son activé");
  paint();
  mute.addEventListener("click", () => {
    sound.muted = !sound.muted;
    localStorage.setItem("muted", sound.muted ? "1" : "0");
    paint();
  });
}
