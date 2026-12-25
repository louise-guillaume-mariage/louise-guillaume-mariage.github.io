// The game: a living wedding party. Find the couple, find yourself, play with the guests.
import { FACES } from "./faces.js";
import { CONFIG } from "./config.js";
import { confetti, fireworks, hearts, bubbles, toast, sfx } from "./fx.js";
import { unlock } from "./treasures.js";
import { W, H, rand, pick, shuffle, reduced, PHRASES, POND, buildBackground, buildLights } from "./world.js";
import { NEEDS, Agent, Walker, Conga, Swimmer, guestEl, randomLook, applyLook, say } from "./agents.js";
import { initProps } from "./props.js";
import { openRsvp } from "./rsvp.js";

// Made-up party gibberish for the "Discuter" action.
const GIBBERISH = ["Blabadou !", "Zoubi flan ?", "Mariaj fobla !", "Chaboum toutou", "Flinflan !", "Nuptio nuptio !", "Guizmo ?", "Ploufi plouf", "Tralalouche !", "Bisoubi ?"];
const LOADING = ["Repassage du costume…", "Gonflage des ballons…", "Négociation avec le DJ…", "Réticulation des cotillons…",
  "Recherche de Brocoli…", "Placement de tata loin de tonton…", "Mise au frais du champagne…"];

export function initScene() {
  const scene = document.getElementById("scene");
  const viewport = document.getElementById("viewport");
  const world = document.getElementById("world");
  const bg = buildBackground();
  world.insertAdjacentHTML("beforeend", bg.svg);
  world.insertAdjacentHTML("beforeend", `<div class="night-veil"></div>`);
  world.insertAdjacentHTML("beforeend", buildLights(bg.wins));

  // ---------- population: every guest face appears exactly once ----------
  const agents = [];
  const pool = shuffle(FACES);
  const nextFace = () => pool.shift();
  const add = (a) => (agents.push(a), a);
  const still = (x, y, mode, look = randomLook(), extra = "") => {
    const f = nextFace();
    return f && add(new Agent(world, guestEl(f, look, extra), x, y, mode));
  };
  const spawn = (make) => { const f = nextFace(); return f && add(make(f)); };

  for (let i = 0; i < 18; i++) still(rand(1270, 1730), rand(1090, 1318), "dancing");
  still(1500, 985, "dancing", { ...randomLook(), hat: "cap", cls: "dj" }, '<div class="headphones"></div>');
  for (const t of bg.tables) for (const [dx, dy] of [[-48, -6], [48, -6], [-22, -22], [24, -22]]) still(t.cx + dx, t.cy + dy, "sitting");
  still(930, 645, "sitting", { ...randomLook(), hat: "top", cls: "bartender" });
  for (let i = 0; i < 4; i++) still(rand(820, 1080), rand(730, 760), "idle");
  for (const s of bg.seats) still(s.x, s.y, "sitting");
  still(600, 690, "idle", { ...randomLook(), hat: "beret" }, '<div class="prop">🥖</div>');
  still(830, 690, "idle", { ...randomLook(), hat: "beret" });
  still(700, 700, "idle");
  for (const x of [2270, 2330, 2390]) still(x, 1470, "dancing", { ...randomLook(), hat: pick(["party", "crown", "flowers"]) }, '<div class="prop">🕶️</div>');
  const tr = bg.trees[1];
  still(tr[0] + 4, tr[1] - 92, "sitting", { ...randomLook(), cls: "in-tree" });
  for (let i = 0; i < 3; i++) spawn((f) => new Swimmer(world, guestEl(f, randomLook())));
  for (let i = 0; i < 8; i++) spawn((f) => new Conga(world, guestEl(f, randomLook()), i));
  // Decoys first (white dress, black top hat), then everybody left wanders.
  spawn((f) => new Walker(world, guestEl(f, { ...randomLook(), dress: true, top: "#fff", top2: "#fff", pattern: "pat-plain", hat: null })));
  spawn((f) => new Walker(world, guestEl(f, { ...randomLook(), dress: false, top: "#2a2238", top2: "#2a2238", pants: "#2a2238", pattern: "pat-plain", hat: "top", hatColor: "#2a2238" })));
  while (pool.length) spawn((f) => new Walker(world, guestEl(f, randomLook())));

  const bride = add(new Walker(world, guestEl(CONFIG.couple.bride,
    { top: "#fff", top2: "#fff", pants: "#fff", pattern: "pat-plain", dress: true, hat: "veil", cls: "bride" }, '<div class="bouquet"></div>'), rand(15, 25)));
  const groom = add(new Walker(world, guestEl(CONFIG.couple.groom,
    { top: "#1d1d2e", top2: "#1d1d2e", pants: "#1d1d2e", pattern: "pat-plain", dress: false, hat: "top", hatColor: "#1d1d2e", cls: "groom" }, '<div class="bowtie"></div>'), rand(15, 25)));
  bride.role = "La mariée";
  groom.role = "Le marié";

  const props = initProps(world, add);
  const byEl = new Map(agents.map((a) => [a.el, a]));

  // ---------- simulation state ----------
  const sim = { speed: 1, t: 0, clock: 15 * 60 + 30, money: 2027 };
  let selected = null;

  // ---------- panning / zoom ----------
  const view = { s: 1, x: 0, y: 0 };
  const minScale = () => Math.max(viewport.clientWidth / W, viewport.clientHeight / H);
  const clamp = () => {
    view.s = Math.min(1.8, Math.max(minScale(), view.s));
    view.x = Math.min(0, Math.max(viewport.clientWidth - W * view.s, view.x));
    view.y = Math.min(0, Math.max(viewport.clientHeight - H * view.s, view.y));
  };
  const apply = () => { clamp(); world.style.transform = `translate3d(${view.x}px,${view.y}px,0) scale(${view.s})`; };
  const centerOn = (wx, wy) => { view.x = viewport.clientWidth / 2 - wx * view.s; view.y = viewport.clientHeight / 2 - wy * view.s; apply(); };
  const zoomAt = (f, cx = viewport.clientWidth / 2, cy = viewport.clientHeight / 2) => {
    const wx = (cx - view.x) / view.s, wy = (cy - view.y) / view.s;
    view.s *= f; clamp();
    view.x = cx - wx * view.s; view.y = cy - wy * view.s; apply();
  };
  const toWorld = (clientX, clientY) => {
    const r = viewport.getBoundingClientRect();
    return { x: (clientX - r.left - view.x) / view.s, y: (clientY - r.top - view.y) / view.s };
  };
  // On phones, start fully zoomed out (whole height visible, sky to cake) so the top of the map is reachable.
  const reset = () => { view.s = innerWidth < 700 ? minScale() : Math.max(minScale(), 0.72); centerOn(1450, 900); };
  reset();
  addEventListener("resize", apply);

  let interacted = false, drag = null, moved = false;
  const stopDrift = () => (interacted = true);
  viewport.addEventListener("pointerdown", (e) => {
    stopDrift();
    drag = { x: e.clientX, y: e.clientY, vx: view.x, vy: view.y, id: e.pointerId };
    moved = false;
  });
  addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) > 6) { moved = true; viewport.classList.add("dragging"); closePie(); }
    if (moved) {
      view.x = drag.vx + dx;
      // On touch, vertical swipes scroll the page (touch-action: pan-y) unless zoomed in.
      if (e.pointerType !== "touch" || viewport.classList.contains("zoomed")) view.y = drag.vy + dy;
      apply();
    }
  });
  const endDrag = () => { drag = null; viewport.classList.remove("dragging"); };
  addEventListener("pointerup", endDrag);
  addEventListener("pointercancel", endDrag);
  viewport.addEventListener("wheel", (e) => {
    if (e.ctrlKey) { e.preventDefault(); stopDrift(); zoomAt(Math.exp(-e.deltaY * 0.01), e.offsetX, e.offsetY); return; }
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); stopDrift(); view.x -= e.deltaX; apply(); }
  }, { passive: false });
  const syncZoomClass = () => viewport.classList.toggle("zoomed", view.s > minScale() * 1.15 && innerWidth < 700);
  document.getElementById("zoomIn").onclick = () => { stopDrift(); zoomAt(1.25); syncZoomClass(); };
  document.getElementById("zoomOut").onclick = () => { stopDrift(); zoomAt(0.8); syncZoomClass(); };
  document.getElementById("zoomReset").onclick = () => { reset(); syncZoomClass(); };

  // ---------- goals ----------
  const goals = document.getElementById("goals");
  goals.querySelector('[data-goal="bride"] img').src = `assets/faces/${CONFIG.couple.bride}`;
  goals.querySelector('[data-goal="groom"] img').src = `assets/faces/${CONFIG.couple.groom}`;
  const done = new Set();
  const check = (g) => goals.querySelector(`[data-goal="${g}"]`).classList.add("ok");
  function foundCouple(agent) {
    const who = agent === bride ? "bride" : "groom";
    if (done.has(who)) return;
    done.add(who);
    agent.el.classList.add("found");
    check(who);
    say(world, agent, who === "bride" ? "Trouvée ! 💍" : "Démasqué ! 🎩");
    const r = agent.el.getBoundingClientRect();
    confetti(r.left + r.width / 2, r.top, 60);
    if (done.has("bride") && done.has("groom")) {
      setTimeout(() => {
        fireworks(innerWidth / 2, innerHeight / 3, 7);
        sfx.fanfare();
        toast("🎉 <b>Les mariés sont retrouvés !</b> Maintenant, trouve-toi dans la foule et clique sur « C'est moi ! ».", 6000);
        unlock("maries");
      }, 500);
    }
  }
  goals.querySelector(".hint-btn").onclick = () => {
    const target = !done.has("bride") ? bride : !done.has("groom") ? groom : null;
    if (!target) return toast("Les mariés sont déjà retrouvés. À toi de te trouver maintenant ! 🔍");
    stopDrift();
    view.s = Math.max(view.s, 1);
    centerOn(target.x, target.y - 50);
    target.el.classList.add("hinted");
    setTimeout(() => target.el.classList.remove("hinted"), 2500);
  };
  goals.querySelector(".win-min").onclick = () => goals.classList.toggle("min");

  // ---------- sim panel (selected guest, needs, clock, speed) ----------
  const panel = document.getElementById("simPanel");
  const spFace = panel.querySelector(".sp-face");
  const spName = panel.querySelector(".sp-name");
  const spNeeds = panel.querySelector(".sp-needs");
  const spClock = panel.querySelector(".sp-clock");
  const spMoney = panel.querySelector(".sp-money b");
  // fold the panel away so it doesn't cover the bottom of the map (the ceremony)
  const spMin = panel.querySelector(".sp-min");
  spMin.onclick = () => {
    const min = panel.classList.toggle("min");
    spMin.textContent = min ? "▴" : "_";
    spMin.setAttribute("aria-expanded", String(!min));
    spMin.setAttribute("aria-label", min ? "Ouvrir le panneau" : "Réduire le panneau");
  };
  spNeeds.innerHTML = NEEDS.map((n) => `<div class="need" data-need="${n.id}"><span>${n.label}</span><i><b></b></i></div>`).join("");
  const needBars = Object.fromEntries(NEEDS.map((n) => [n.id, spNeeds.querySelector(`[data-need="${n.id}"] b`)]));
  const paintNeeds = () => {
    if (!selected) return;
    for (const n of NEEDS) {
      const v = selected.needs[n.id];
      needBars[n.id].style.width = `${v}%`;
      needBars[n.id].style.background = `hsl(${(v * 1.2).toFixed(0)} 85% 48%)`;
    }
    panel.style.setProperty("--mood", `hsl(${(selected.mood() * 1.2).toFixed(0)} 90% 50%)`);
  };
  function select(a) {
    if (selected) selected.el.classList.remove("selected");
    selected = a;
    a.el.classList.add("selected");
    panel.classList.add("has-sim");
    spFace.src = `assets/faces/${a.el.dataset.face}`;
    spName.textContent = a.role || "Invité·e mystère";
    paintNeeds();
  }
  panel.querySelectorAll("[data-speed]").forEach((b) => b.addEventListener("click", () => {
    sim.speed = Number(b.dataset.speed);
    panel.querySelectorAll("[data-speed]").forEach((x) => x.classList.toggle("on", x === b));
    scene.classList.toggle("sim-paused", sim.speed === 0);
    sfx.blip();
  }));
  const earn = (a, n = Math.round(rand(10, 60))) => {
    sim.money += n;
    spMoney.textContent = sim.money.toLocaleString("fr-FR");
    say(world, { x: a.x + 30, y: a.y - 10 }, `+§${n}`, "money");
  };

  // ---------- pie menu ----------
  const pie = document.getElementById("pie");
  const pieItems = pie.querySelector(".pie-items");
  function closePie() { pie.hidden = true; }
  const ACTIONS = {
    moi: { label: "C'est moi ! ✉️ Répondre", main: true, run: (a) => {
      check("me");
      sfx.chime();
      say(world, a, "C'est moi !! 🙋");
      openRsvp(a.el.dataset.face);
    } },
    danser: { label: "Danser", run: (a) => a.command([
      { type: "walk", x: rand(1280, 1720), y: rand(1100, 1310) },
      { type: "pose", mode: "dancing", dur: 8, onEnd: (s) => s.boost({ fun: 35, energie: -10 }) }]) },
    boire: { label: "Boire un verre", run: (a) => a.command([
      { type: "walk", x: rand(830, 1060), y: rand(726, 752) },
      { type: "pose", mode: "drinking", dur: 5, onStart: (s) => say(world, s, "Glou glou 🥂"), onEnd: (s) => s.boost({ faim: 25, vessie: -20, fun: 10 }) }]) },
    discuter: { label: "Discuter", run: (a) => a.command([
      { type: "pose", mode: "chatting", dur: 5, tick: (s, dt) => {
        s._chat = (s._chat || 0) - dt;
        if (s._chat <= 0) { s._chat = 1.3; say(world, s, pick(GIBBERISH)); }
      }, onEnd: (s) => s.boost({ social: 30 }) }]) },
    calin: { label: "Faire un câlin", run: (a) => {
      const other = agents.filter((o) => o !== a && o.el.classList.contains("guest"))
        .sort((p, q) => Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y))[0];
      if (!other) return;
      const hug = (s) => { say(world, s, "♥", "love"); s.boost({ social: 25, fun: 10 }); };
      a.command([{ type: "walk", x: other.x - 26, y: other.y }, { type: "pose", mode: "hugging", dur: 3, onStart: hug }]);
      other.command([{ type: "pose", mode: "idle", dur: Math.hypot(other.x - a.x, other.y - a.y) / 80 }, { type: "pose", mode: "hugging", dur: 3, onStart: hug }]);
    } },
    nager: { label: "Piquer une tête", run: (a) => {
      const ang = rand(0, Math.PI * 2);
      a.command([
        { type: "walk", x: POND.cx + Math.cos(ang) * POND.rx * 1.05, y: POND.cy + 40 + Math.sin(ang) * POND.ry * 1.05 },
        { type: "walk", mode: "swimming", speed: 40, x: POND.cx + rand(-150, 150), y: POND.cy + 40 + rand(-60, 60) },
        { type: "pose", mode: "swimming", dur: 6, onStart: (s) => say(world, s, "Plouf !"), onEnd: (s) => s.boost({ hygiene: 45, confort: -10 }) },
      ]);
    } },
    tenue: { label: "Changer de tenue", run: (a) => {
      applyLook(a.el, randomLook());
      a.el.classList.remove("spin"); void a.el.offsetWidth; a.el.classList.add("spin");
      const r = a.el.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + r.height / 2, 40);
      a.boost({ ambiance: 25 });
    } },
    feliciter: { label: "Féliciter", main: true, run: (a) => {
      say(world, a, pick(["Merci !! 🥹", "Tu viens danser ?", "On t'aime !"]));
      hearts(30);
      sfx.fanfare();
      a.boost({ social: 40, fun: 20 });
    } },
  };
  function openPie(a, clientX, clientY) {
    const keys = a === bride || a === groom
      ? ["feliciter", "danser", "discuter", "calin", "boire"]
      : ["moi", "danser", "boire", "discuter", "calin", "nager", "tenue"];
    const sr = scene.getBoundingClientRect();
    const px = Math.min(sr.width - 170, Math.max(170, clientX - sr.left));
    const py = Math.min(sr.height - 140, Math.max(150, clientY - sr.top));
    pie.style.left = `${px}px`;
    pie.style.top = `${py}px`;
    pie.querySelector(".pie-face").src = `assets/faces/${a.el.dataset.face}`;
    pieItems.innerHTML = "";
    keys.forEach((k, i) => {
      const ang = -Math.PI / 2 + (i / keys.length) * Math.PI * 2;
      const b = document.createElement("button");
      b.className = `pie-item${ACTIONS[k].main ? " main" : ""}`;
      b.textContent = ACTIONS[k].label;
      b.style.setProperty("--x", `${Math.cos(ang) * 125}px`);
      b.style.setProperty("--y", `${Math.sin(ang) * 95}px`);
      b.style.animationDelay = `${i * 30}ms`;
      b.onclick = (e) => {
        e.stopPropagation();
        closePie();
        sfx.blip();
        ACTIONS[k].run(a);
        if (k !== "moi") earn(a);
      };
      pieItems.appendChild(b);
    });
    pie.hidden = false;
  }
  document.addEventListener("pointerdown", (e) => { if (!pie.hidden && !pie.contains(e.target)) closePie(); }, true);
  addEventListener("keydown", (e) => { if (e.key === "Escape") closePie(); });

  // ---------- clicks in the world ----------
  world.addEventListener("click", (e) => {
    if (moved) return;
    const g = e.target.closest(".guest");
    const egg = e.target.closest("[data-egg]");
    const r = e.target.getBoundingClientRect();
    const sx = r.left + r.width / 2, sy = r.top + r.height / 2;
    if (g) {
      const a = byEl.get(g);
      if (a === bride || a === groom) foundCouple(a);
      select(a);
      sfx.pop();
      return openPie(a, e.clientX, e.clientY);
    }
    if (egg) {
      const id = egg.dataset.egg;
      if (id === "chateau") { fireworks(sx, sy - 120, 6); unlock("chateau"); }
      else if (id === "sun" || id === "moon") toggleNight(world, id === "sun");
      else if (id === "cloud") { hearts(60); sfx.chime(); unlock("cloud"); }
      else if (id === "champagne") { bubbles(sx, sy, 50); sfx.pop(); setTimeout(sfx.pop, 120); toast("🥂 Pop ! Champagne pour tout le monde."); unlock("champagne"); }
      else props.click(id, egg, sx, sy);
      return;
    }
    // Empty ground: send the selected guest there.
    if (selected) {
      const p = toWorld(e.clientX, e.clientY);
      if (p.y < 440) return;
      selected.command([{ type: "walk", x: p.x, y: p.y }, { type: "pose", mode: "idle", dur: 2 }]);
      say(world, { x: p.x, y: p.y + 60 }, "✦", "goto");
    }
  });

  // ---------- start screen ----------
  const start = document.getElementById("start");
  const msg = start.querySelector(".load-msg");
  const bar = start.querySelector(".load-bar i");
  let step = 0;
  const loadTimer = setInterval(() => {
    step++;
    msg.textContent = pick(LOADING);
    bar.style.width = `${Math.min(100, step * 22)}%`;
    if (step >= 5) finishLoading();
  }, 450);
  function finishLoading() {
    clearInterval(loadTimer);
    bar.style.width = "100%";
    start.classList.add("ready");
  }
  start.addEventListener("click", (e) => { if (!start.classList.contains("ready") && !e.target.closest("a")) finishLoading(); });
  const closeStart = () => { start.classList.add("gone"); setTimeout(() => (start.hidden = true), 400); };
  document.getElementById("play").onclick = () => {
    closeStart();
    sfx.chime();
    toast("🔍 Clique sur les invités pour jouer avec eux. Trouve les mariés… puis trouve-toi !", 5000);
  };
  document.querySelectorAll(".skip-game").forEach((a) => a.addEventListener("click", closeStart));

  // ---------- keyboard eggs ----------
  let buf = "";
  const KONAMI = "ArrowUpArrowUpArrowDownArrowDownArrowLeftArrowRightArrowLeftArrowRightba";
  addEventListener("keydown", (e) => {
    if (e.target.closest("input, textarea, select, dialog")) return;
    buf = (buf + e.key).slice(-80);
    if (buf.toLowerCase().endsWith("oui")) {
      buf = "";
      danceParty(agents, "💍 « OUI ! » Tout le monde danse !");
      confetti(innerWidth / 2, innerHeight, 160, 1.4);
      unlock("oui");
    }
    if (buf.endsWith(KONAMI)) { buf = ""; danceParty(agents, "🕹️ Code secret ! Mode disco activé."); toggleNight(world, true); }
  });

  // ---------- main loop ----------
  let visible = true, last = performance.now(), needsTick = 0, chatTick = 3;
  new IntersectionObserver(([en]) => {
    visible = en.isIntersecting;
    scene.classList.toggle("paused", !visible);
  }).observe(scene);
  const t0 = performance.now();
  const baseX = view.x;
  const fmt = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(Math.floor(m) % 60).padStart(2, "0")}`;
  function loop(now) {
    const real = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (visible) {
      const dt = real * sim.speed;
      sim.t += dt * 1000;
      sim.clock = (sim.clock + dt) % (24 * 60);
      for (const a of agents) a.update(dt, sim.t);
      if (!interacted && !reduced) { view.x = baseX + Math.sin((now - t0) / 9000) * 380; apply(); }
      chatTick -= dt;
      if (chatTick <= 0) {
        chatTick = rand(2.5, 5);
        const a = pick(agents);
        if (a.el.classList.contains("guest") && !a.cmds.length) say(world, a, pick(PHRASES));
      }
      needsTick -= real;
      if (needsTick <= 0) { needsTick = 0.5; paintNeeds(); spClock.textContent = `Sam. 5 juin 2027 · ${fmt(sim.clock)}`; }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
}

let nightTimer = null;
function toggleNight(world, on) {
  world.classList.toggle("night", on);
  if (on) {
    unlock("sun");
    toast("🌙 La nuit tombe… que la fête commence !");
    clearInterval(nightTimer);
    nightTimer = setInterval(() => {
      if (!document.getElementById("scene").classList.contains("paused")) {
        const r = document.getElementById("viewport").getBoundingClientRect();
        fireworks(r.left + Math.random() * r.width, r.top + r.height * 0.25, 1);
      }
    }, 2500);
  } else {
    clearInterval(nightTimer);
    toast("☀️ Bonjour ! Qui a ramené des croissants ?");
  }
}

function danceParty(agents, msg) {
  toast(msg);
  sfx.fanfare();
  for (const a of agents) {
    if (!a.el.classList.contains("guest")) continue;
    a.el.classList.add("party");
    a.frozen = true;
  }
  setTimeout(() => agents.forEach((a) => { a.el.classList.remove("party"); a.frozen = false; }), 9000);
}

