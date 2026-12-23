// Particles (confetti, fireworks, hearts, bubbles), toasts and tiny synthesized sounds.

export const PALETTE = [
  "#ff3b6b", "#ffb800", "#00c2ff", "#7cff4f", "#b84dff",
  "#ff7a00", "#00e0b0", "#ff4fd8", "#3d5afe", "#ffe600",
];
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const rand = (a, b) => a + Math.random() * (b - a);

const canvas = document.getElementById("fx");
const ctx = canvas.getContext("2d");
let parts = [];
let running = false;
let last = 0;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
addEventListener("resize", resize);
resize();

function spawn(p) {
  parts.push({ rot: 0, vr: 0, g: 600, drag: 0.99, life: 2, size: 8, shape: "rect", ...p, age: 0 });
  if (!running) {
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  }
}

function heartPath(s) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.3);
  ctx.bezierCurveTo(-s, -s * 0.4, -s * 0.4, -s, 0, -s * 0.35);
  ctx.bezierCurveTo(s * 0.4, -s, s, -s * 0.4, 0, s * 0.3);
  ctx.closePath();
}

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const p of parts) {
    p.age += dt;
    p.vy += p.g * dt;
    p.vx *= p.drag;
    p.vy *= p.drag;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vr * dt;
    const a = Math.max(0, 1 - p.age / p.life);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.shape === "rect") ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
    else if (p.shape === "heart") { heartPath(p.size); ctx.fill(); }
    else if (p.shape === "bubble") {
      ctx.strokeStyle = p.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.stroke();
    } else { ctx.beginPath(); ctx.arc(0, 0, p.size, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  parts = parts.filter((p) => p.age < p.life && p.y < innerHeight + 60);
  if (parts.length) requestAnimationFrame(tick);
  else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
}

export function confetti(x, y, n = 90, power = 1) {
  for (let i = 0; i < n; i++) {
    const ang = rand(-Math.PI, 0);
    const sp = rand(200, 650) * power;
    spawn({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, color: pick(PALETTE),
      size: rand(7, 13), vr: rand(-12, 12), life: rand(1.6, 2.8), drag: 0.985 });
  }
}

export function fireworks(x, y, bursts = 5) {
  for (let b = 0; b < bursts; b++) {
    setTimeout(() => {
      const bx = x + rand(-160, 160), by = y + rand(-140, 20);
      const color = pick(PALETTE);
      sfx.pop();
      for (let i = 0; i < 60; i++) {
        const ang = (i / 60) * Math.PI * 2;
        const sp = rand(120, 320);
        spawn({ x: bx, y: by, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: 160,
          color: Math.random() < 0.2 ? "#fff" : color, shape: "dot", size: rand(1.5, 3.2), life: rand(1, 1.7), drag: 0.97 });
      }
    }, b * 280);
  }
}

export function hearts(n = 50) {
  for (let i = 0; i < n; i++) {
    setTimeout(() => spawn({ x: rand(0, innerWidth), y: -20, vx: rand(-30, 30), vy: rand(60, 140), g: 30,
      shape: "heart", color: pick(["#ff3b6b", "#ff4fd8", "#ff7a00", "#b84dff"]), size: rand(8, 16),
      vr: rand(-1, 1), life: 6, drag: 1 }), i * 60);
  }
}

export function bubbles(x, y, n = 35) {
  for (let i = 0; i < n; i++) {
    spawn({ x: x + rand(-20, 20), y, vx: rand(-40, 40), vy: rand(-120, -40), g: -120, shape: "bubble",
      color: pick(["#ffe9a8", "#fff", "#ffd166"]), size: rand(2, 6), life: rand(1.2, 2.4), drag: 0.99 });
  }
}

// ---------- toasts ----------
const toasts = document.getElementById("toasts");
export function toast(html, ms = 3200) {
  const t = document.createElement("div");
  t.className = "toast";
  t.innerHTML = html;
  toasts.appendChild(t);
  setTimeout(() => t.classList.add("out"), ms);
  setTimeout(() => t.remove(), ms + 500);
}

// ---------- sounds (WebAudio, no files) ----------
let ac = null;
export const sound = { muted: localStorage.getItem("muted") === "1" };
function audio() {
  if (sound.muted) return null;
  ac ??= new (window.AudioContext || window.webkitAudioContext)();
  return ac;
}
function tone(freq, dur = 0.15, type = "square", vol = 0.05, slideTo = null, delay = 0) {
  const a = audio();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const o = a.createOscillator();
  const g = a.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(a.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}
export const sfx = {
  pop: () => tone(rand(500, 900), 0.12, "triangle", 0.06, 120),
  blip: () => tone(rand(700, 1100), 0.08, "square", 0.03),
  woof: () => { tone(220, 0.12, "sawtooth", 0.07, 110); tone(200, 0.14, "sawtooth", 0.07, 90, 0.18); },
  quack: () => tone(600, 0.18, "sawtooth", 0.05, 300),
  chime: () => [880, 1109, 1319].forEach((f, i) => tone(f, 0.3, "sine", 0.06, null, i * 0.08)),
  fanfare: () => [523, 659, 784, 1046, 784, 1046].forEach((f, i) => tone(f, 0.22, "square", 0.04, null, i * 0.13)),
};
