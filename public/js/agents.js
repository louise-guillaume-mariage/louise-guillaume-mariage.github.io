// Characters ("sims"): look, DOM, default behaviours and a small command queue
// so the player can tell any guest what to do.
import { PALETTE } from "./fx.js";
import { rand, pick, randomInZones, POND } from "./world.js";

export const NEEDS = [
  { id: "faim", label: "Faim" },
  { id: "confort", label: "Confort" },
  { id: "hygiene", label: "Hygiène" },
  { id: "vessie", label: "Vessie" },
  { id: "energie", label: "Énergie" },
  { id: "fun", label: "Fun" },
  { id: "social", label: "Social" },
  { id: "ambiance", label: "Ambiance" },
];

const HATS = ["party", "top", "flowers", "beret", "cap", "crown", null, null, null, null, null];
const PATTERNS = ["pat-plain", "pat-stripes", "pat-dots", "pat-checks", "pat-zigzag", "pat-hstripes"];

export function randomLook() {
  return {
    top: pick(PALETTE), top2: pick(PALETTE),
    pants: pick(["#3d5afe", "#2a2238", "#7a3b1f", "#00a37a", "#ff7a00", "#b84dff", "#e2e2e2"]),
    pattern: pick(PATTERNS), dress: Math.random() < 0.4, hat: pick(HATS), hatColor: pick(PALETTE),
  };
}

export function applyLook(el, look) {
  // Only swap the look classes, so state classes (mode, flip, selected…) survive an outfit change.
  const cls = ["guest", look.pattern, look.dress && "dress", look.hat && `hat-${look.hat}`, look.cls].filter(Boolean);
  if (el._look) el.classList.remove(...el._look);
  el.classList.add(...cls);
  el._look = cls.filter((c) => c !== "guest");
  el.style.setProperty("--top", look.top);
  el.style.setProperty("--top2", look.top2);
  el.style.setProperty("--pants", look.pants);
  el.style.setProperty("--hat", look.hatColor);
}

export function guestEl(face, look, extra = "") {
  const el = document.createElement("div");
  applyLook(el, look);
  el.style.setProperty("--d", `${rand(0.32, 0.6).toFixed(2)}s`);
  el.style.setProperty("--delay", `${(-Math.random() * 2).toFixed(2)}s`);
  el.dataset.face = face;
  el.innerHTML = `<div class="g-flip"><div class="g-inner">
    <div class="g-shadow"></div>
    <div class="leg l"></div><div class="leg r"></div>
    <div class="g-skirt"></div>
    <div class="g-body"></div>
    <div class="arm l"></div><div class="arm r"></div>
    <div class="g-head"><img src="assets/faces/${face}" alt="" draggable="false"></div>
    <div class="hat"></div>${extra}
  </div></div><div class="plumbob"></div>`;
  return el;
}

const MODES = ["walking", "dancing", "sitting", "idle", "swimming", "drinking", "chatting", "hugging"];

export class Agent {
  constructor(world, el, x, y, mode = "idle") {
    this.el = el; this.x = x; this.y = y;
    this.home = { x, y };
    this.defaultMode = mode;
    this.cmds = [];
    this.needs = Object.fromEntries(NEEDS.map((n) => [n.id, rand(35, 95)]));
    this.setMode(mode);
    world.appendChild(el);
    this.place();
  }
  setMode(m) {
    if (this.mode === m) return;
    this.el.classList.remove(...MODES);
    this.el.classList.add(m);
    this.mode = m;
  }
  place() {
    this.el.style.transform = `translate3d(${(this.x - 20).toFixed(1)}px,${(this.y - 96).toFixed(1)}px,0)`;
    this.el.style.zIndex = 100 + Math.round(this.y);
  }
  face(dx) { if (Math.abs(dx) > 0.01) this.el.classList.toggle("flip", dx < 0); }
  stepTo(p, dt, speed) {
    const dx = p.x - this.x, dy = p.y - this.y, d = Math.hypot(dx, dy);
    if (d < 3) return true;
    const s = Math.min(d, speed * dt);
    this.x += (dx / d) * s; this.y += (dy / d) * s;
    this.face(dx); this.place();
    return false;
  }
  // Where this agent naturally belongs at time t (null = anywhere).
  anchor() { return this.home; }
  behave() {}
  command(list) { this.cmds = list; this.returning = false; }
  update(dt, t) {
    if (this.frozen) return;
    for (const n of NEEDS) this.needs[n.id] = Math.max(0, this.needs[n.id] - dt * 0.4);
    if (this.cmds.length) return this.runCmd(dt, t);
    if (this.returning) {
      const a = this.anchor(t);
      if (!a || this.stepTo(a, dt, 70)) { this.returning = false; this.setMode(this.defaultMode); this.resume?.(); }
      return;
    }
    this.behave(dt, t);
  }
  runCmd(dt) {
    const c = this.cmds[0];
    if (c.type === "walk") {
      this.setMode(c.mode || "walking");
      if (this.stepTo(c, dt, c.speed || 80)) this.cmds.shift();
    } else if (c.type === "pose") {
      if (!c.started) { c.started = true; c.left = c.dur; this.setMode(c.mode); c.onStart?.(this); }
      c.left -= dt;
      c.tick?.(this, dt);
      if (c.left <= 0) { this.cmds.shift(); c.onEnd?.(this); }
    }
    if (!this.cmds.length) { this.returning = true; this.setMode("walking"); }
  }
  mood() {
    const v = Object.values(this.needs);
    return v.reduce((a, b) => a + b, 0) / v.length;
  }
  boost(delta) {
    for (const [k, v] of Object.entries(delta)) this.needs[k] = Math.max(0, Math.min(100, this.needs[k] + v));
  }
}

export class Walker extends Agent {
  constructor(world, el, speed = rand(22, 45)) {
    const p = randomInZones();
    super(world, el, p.x, p.y, "idle");
    this.speed = speed; this.wait = rand(0, 3); this.target = null;
  }
  anchor() { return null; }
  resume() { this.wait = rand(0.5, 2); this.setMode("idle"); }
  behave(dt) {
    if (this.wait > 0) {
      this.wait -= dt;
      if (this.wait <= 0) { this.target = randomInZones(); this.setMode("walking"); }
      return;
    }
    if (this.stepTo(this.target, dt, this.speed)) { this.wait = rand(0.5, 4); this.setMode("idle"); }
  }
}

const congaPos = (t, i) => {
  const th = t * 0.00012 - i * 0.1;
  return { x: 1500 + Math.cos(th) * 430, y: 1180 + Math.sin(th) * 335 };
};
export class Conga extends Agent {
  constructor(world, el, i) {
    super(world, el, 0, 0, "walking");
    this.el.classList.add("conga");
    this.i = i;
  }
  anchor(t) { return congaPos(t, this.i); }
  behave(dt, t) {
    const p = congaPos(t, this.i);
    this.face(p.x - this.x);
    this.x = p.x; this.y = p.y; this.place();
  }
}

export class Swimmer extends Agent {
  constructor(world, el) {
    super(world, el, POND.cx, POND.cy, "swimming");
    this.a = rand(0, 6.28); this.r = rand(0.2, 0.65);
    this.v = rand(0.05, 0.15) * (Math.random() < 0.5 ? -1 : 1);
  }
  pos() { return { x: POND.cx + Math.cos(this.a) * POND.rx * this.r, y: POND.cy + 40 + Math.sin(this.a) * POND.ry * this.r }; }
  anchor() { return this.pos(); }
  behave(dt) {
    this.a += this.v * dt;
    const p = this.pos();
    this.face(p.x - this.x); this.x = p.x; this.y = p.y; this.place();
  }
}

export function say(world, agent, text, cls = "") {
  if (!agent) return;
  const b = document.createElement("div");
  b.className = `bubble ${cls}`;
  b.textContent = text;
  b.style.left = `${agent.x}px`;
  b.style.top = `${agent.y - 112}px`;
  world.appendChild(b);
  setTimeout(() => b.remove(), 2600);
}
