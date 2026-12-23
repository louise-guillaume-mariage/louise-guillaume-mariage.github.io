// Animals and clickable props (dog Brocoli, duck, balloon, cake, ring, frog).
import { PALETTE, confetti, hearts, toast, sfx } from "./fx.js";
import { unlock } from "./treasures.js";
import { pick, randomInZones } from "./world.js";
import { Walker, Swimmer, say } from "./agents.js";

export function initProps(world, add) {
  const dogEl = document.createElement("div");
  dogEl.className = "critter dog";
  dogEl.dataset.egg = "dog";
  dogEl.innerHTML = `<svg viewBox="0 0 70 50" width="70" height="50">
    <path class="tail" d="M10 22 q-10 -14 -4 -20" stroke="#2a2238" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="30" cy="28" rx="22" ry="12" fill="#c8843f" stroke="#2a2238" stroke-width="3"/>
    <rect x="14" y="34" width="6" height="14" fill="#c8843f" stroke="#2a2238" stroke-width="2.5"/><rect x="38" y="34" width="6" height="14" fill="#c8843f" stroke="#2a2238" stroke-width="2.5"/>
    <circle cx="54" cy="18" r="12" fill="#c8843f" stroke="#2a2238" stroke-width="3"/>
    <ellipse cx="50" cy="10" rx="5" ry="9" fill="#7a3b1f" stroke="#2a2238" stroke-width="2.5" transform="rotate(-25 50 10)"/>
    <circle cx="58" cy="16" r="2.5" fill="#222"/><circle cx="66" cy="20" r="3" fill="#222"/>
    <path d="M24 18 l12 0" stroke="#ff3b6b" stroke-width="5"/></svg>`;
  const dog = add(new Walker(world, dogEl, 90));
  dog.place = function () {
    this.el.style.transform = `translate3d(${this.x - 35}px,${this.y - 48}px,0)`;
    this.el.style.zIndex = 100 + Math.round(this.y);
  };

  const duckEl = document.createElement("div");
  duckEl.className = "critter duck";
  duckEl.dataset.egg = "duck";
  duckEl.innerHTML = `<svg viewBox="0 0 60 44" width="60" height="44">
    <ellipse cx="26" cy="30" rx="22" ry="12" fill="#ffe600" stroke="#2a2238" stroke-width="3"/>
    <circle cx="44" cy="14" r="11" fill="#ffe600" stroke="#2a2238" stroke-width="3"/>
    <path d="M53 14 l9 3 l-9 3 z" fill="#ff7a00" stroke="#2a2238" stroke-width="2"/><circle cx="46" cy="11" r="2.5" fill="#222"/>
    <path d="M14 28 q10 8 20 0" stroke="#2a2238" stroke-width="2.5" fill="none"/></svg>`;
  const duck = add(new Swimmer(world, duckEl));
  duck.el.classList.remove("swimming", "idle");
  duck.r = 0.8; duck.v = 0.12;
  duck.place = function () {
    this.el.style.transform = `translate3d(${this.x - 30}px,${this.y - 50}px,0)`;
    this.el.style.zIndex = 100 + Math.round(this.y);
  };

  const balloon = document.createElement("div");
  balloon.className = "balloon";
  balloon.dataset.egg = "balloon";
  balloon.innerHTML = `<svg viewBox="0 0 160 240" width="160" height="240">
    <defs><clipPath id="env"><path d="M80 6 C 150 6, 160 90, 112 150 L 48 150 C 0 90, 10 6, 80 6 Z"/></clipPath></defs>
    <g clip-path="url(#env)">${PALETTE.slice(0, 8).map((c, i) => `<rect x="${i * 20}" y="0" width="20" height="160" fill="${c}"/>`).join("")}</g>
    <path d="M80 6 C 150 6, 160 90, 112 150 L 48 150 C 0 90, 10 6, 80 6 Z" fill="none" stroke="#2a2238" stroke-width="4"/>
    <line x1="52" y1="150" x2="58" y2="190" stroke="#2a2238" stroke-width="3"/><line x1="108" y1="150" x2="102" y2="190" stroke="#2a2238" stroke-width="3"/>
    <rect x="52" y="190" width="56" height="40" rx="5" fill="#a06a3a" stroke="#2a2238" stroke-width="4"/></svg>
    <div class="banner">Vive les mariés ! ♥</div>`;
  world.appendChild(balloon);

  const cake = document.createElement("div");
  cake.className = "cake";
  cake.dataset.egg = "cake";
  cake.innerHTML = `<div class="tier" style="--c:#ff4fd8"></div><div class="tier" style="--c:#fff"></div><div class="tier" style="--c:#ffe600"></div><div class="topper">💍</div>`;
  world.appendChild(cake);

  const ring = document.createElement("div");
  ring.className = "ring";
  ring.dataset.egg = "ring";
  ring.textContent = "💍";
  const rp = randomInZones();
  ring.style.left = `${rp.x}px`;
  ring.style.top = `${rp.y}px`;
  world.appendChild(ring);

  const frog = document.createElement("div");
  frog.className = "frog";
  frog.dataset.egg = "frog";
  frog.textContent = "🐸";
  world.appendChild(frog);

  return {
    click(id, el, sx, sy) {
      if (id === "dog") {
        el.classList.remove("spin"); void el.offsetWidth; el.classList.add("spin");
        sfx.woof();
        say(world, dog, pick(["Wouf ! Moi c'est Brocoli 🐶", "Brocoli n'a pas mangé les alliances, promis.", "Une saucisse pour Brocoli ?"]));
        unlock("dog");
      } else if (id === "duck") {
        sfx.quack();
        say(world, duck, "Coin coin, félicitations.");
        el.classList.remove("spin"); void el.offsetWidth; el.classList.add("spin");
        unlock("duck");
      } else if (id === "balloon") {
        if (el.classList.contains("fly")) return;
        el.classList.add("fly");
        sfx.fanfare();
        setTimeout(() => el.classList.remove("fly"), 9000);
        unlock("balloon");
      } else if (id === "cake") {
        const tiers = el.querySelectorAll(".tier").length;
        if (tiers >= 8) {
          confetti(sx, sy, 120);
          sfx.pop();
          toast("🎂 Boum ! La pièce montée s'est effondrée. Personne n'a rien vu.");
          el.querySelectorAll(".tier").forEach((t, i) => i > 2 && t.remove());
          unlock("cake");
          return;
        }
        const t = document.createElement("div");
        t.className = "tier";
        t.style.setProperty("--c", pick(PALETTE));
        el.querySelector(".topper").before(t);
        sfx.blip();
      } else if (id === "ring") {
        confetti(sx, sy, 80);
        toast("💍 Ouf ! Vous avez retrouvé l'alliance. Le témoin vous doit un verre.");
        el.remove();
        unlock("ring");
      } else if (id === "frog") {
        el.classList.add("kissed");
        el.textContent = "🤴";
        hearts(20);
        toast("🐸 Un bisou et… pouf ! Un prince. (Déjà pris, désolé.)");
        setTimeout(() => { el.textContent = "🐸"; el.classList.remove("kissed"); }, 4000);
        unlock("frog");
      }
    },
  };
}
