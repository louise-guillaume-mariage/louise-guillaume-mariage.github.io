// Static world: coordinates, zones and the SVG background (lawn, château, pond, tent, bar, dance floor…).
import { PALETTE } from "./fx.js";

export const W = 2600;
export const H = 1600;

export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const shuffle = (a) => a.map((v) => [Math.random(), v]).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
export const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

export const PHRASES = [
  "Il est où le buffet ?", "Quelqu'un a vu ma tante ?", "Je danse comme personne 💃",
  "Encore un petit verre ?", "Ils sont trop beaux 😭", "C'est quand le dessert ?",
  "J'ai perdu une chaussure.", "Qui a lancé la chenille ?", "Je connais personne mais je kiffe",
  "On fait une photo ?", "Je pleure depuis la cérémonie", "DJ, mets du Céline !",
  "Le bouquet, c'est pour moi.", "Vive les mariés !! 🎉", "J'ai mis trop de paillettes",
  "Je cherche les mariés aussi…", "Il fait chaud ou c'est l'amour ?", "Tchin tchin 🥂",
  "Je suis venu·e pour le fromage", "Qui a pris ma place ?!",
];

// Walkable lawn areas (rough rectangles avoiding the big props).
export const ZONES = [
  { x: 110, y: 720, w: 400, h: 150 },
  { x: 880, y: 760, w: 940, h: 210 },
  { x: 1200, y: 1390, w: 900, h: 170 },
  { x: 1800, y: 1030, w: 640, h: 270 },
  { x: 150, y: 520, w: 380, h: 160 },
  { x: 900, y: 1060, w: 300, h: 250 },
];
export const randomInZones = () => {
  const z = pick(ZONES);
  return { x: rand(z.x, z.x + z.w), y: rand(z.y, z.y + z.h) };
};
export const POND = { cx: 420, cy: 1080, rx: 330, ry: 180 };
const LANTERNS = [];

// ====================================================================================
// Background SVG
// ====================================================================================
const S = 'stroke="#2a2238" stroke-width="3" stroke-linejoin="round"';

function tree(x, y, s = 1) {
  const g = pick(["#2fb34a", "#3cc95a", "#1f9e57", "#56c23a"]);
  const g2 = pick(["#47d06a", "#6ad84a", "#2aa86a"]);
  const fruits = Array.from({ length: 6 }, () =>
    `<circle cx="${rand(-40, 40)}" cy="${rand(-130, -60)}" r="5" fill="${pick(PALETTE)}" stroke="#2a2238" stroke-width="2"/>`).join("");
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="46" ry="12" fill="rgba(0,0,0,.18)"/>
    <rect x="-9" y="-62" width="18" height="64" rx="5" fill="#8b5a2b" ${S}/>
    <circle cx="0" cy="-100" r="50" fill="${g}" ${S}/>
    <circle cx="-34" cy="-74" r="32" fill="${g2}" ${S}/>
    <circle cx="34" cy="-72" r="34" fill="${g2}" ${S}/>
    ${fruits}</g>`;
}

function flowers(n) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = rand(20, W - 20), y = rand(440, H - 10), c = pick(PALETTE);
    s += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)})"><circle r="4.5" fill="${c}"/><circle r="1.8" fill="#fff6b0"/></g>`;
  }
  return s;
}

function bunting(x1, y1, x2, y2, sag = 40) {
  const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 34);
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag;
  let s = `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="#2a2238" stroke-width="2.5"/>`;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2;
    s += `<polygon class="flag" style="animation-delay:${(-Math.random() * 2).toFixed(2)}s" points="${x - 10},${y} ${x + 10},${y} ${x},${y + 22}" fill="${pick(PALETTE)}" stroke="#2a2238" stroke-width="2"/>`;
  }
  return s;
}

function lanternString(x1, y1, x2, y2, sag = 50) {
  const n = Math.round(Math.hypot(x2 - x1, y2 - y1) / 60);
  const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag;
  let s = `<path d="M${x1} ${y1} Q${cx} ${cy} ${x2} ${y2}" fill="none" stroke="#2a2238" stroke-width="2"/>`;
  for (let i = 1; i < n; i++) {
    const t = i / n;
    const x = (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2;
    const y = (1 - t) ** 2 * y1 + 2 * (1 - t) * t * cy + t * t * y2 + 10;
    const c = pick(PALETTE);
    LANTERNS.push({ x, y, c });
    s += `<ellipse cx="${x}" cy="${y}" rx="9" ry="11" fill="${c}" stroke="#2a2238" stroke-width="2"/>`;
  }
  return s;
}

function chateau() {
  const wins = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 7; c++) {
    if (r === 1 && c === 3) continue;
    wins.push({ x: 1215 + c * 68, y: 285 + r * 90 });
  }
  const stones = Array.from({ length: 40 }, () =>
    `<rect x="${rand(1190, 1680)}" y="${rand(260, 455)}" width="${rand(14, 26)}" height="7" rx="2" fill="#e0a845" opacity=".7"/>`).join("");
  const ivy = Array.from({ length: 50 }, () => {
    const left = Math.random() < 0.5;
    return `<circle cx="${left ? rand(1180, 1250) : rand(1630, 1700)}" cy="${rand(330, 468)}" r="${rand(5, 9)}" fill="${pick(["#3cc95a", "#2fb34a", "#ff4fd8", "#ff3b6b"])}"/>`;
  }).join("");
  const tower = (x) => `
    <rect x="${x}" y="220" width="100" height="252" fill="#f5c862" ${S}/>
    <polygon points="${x - 18},224 ${x + 118},224 ${x + 50},92" fill="#3f4f86" ${S}/>
    <line x1="${x + 50}" y1="92" x2="${x + 50}" y2="52" stroke="#2a2238" stroke-width="4"/>
    <polygon class="flag-wave" points="${x + 52},54 ${x + 98},66 ${x + 52},80" fill="${pick(PALETTE)}" stroke="#2a2238" stroke-width="3"/>
    <rect x="${x + 32}" y="270" width="34" height="48" rx="16" fill="#8fd3ff" stroke="#2a2238" stroke-width="3"/>
    <rect x="${x + 32}" y="360" width="34" height="48" rx="16" fill="#8fd3ff" stroke="#2a2238" stroke-width="3"/>`;
  return {
    svg: `<g class="egg" data-egg="chateau">
      <rect x="1180" y="250" width="520" height="222" fill="#f2c25e" ${S}/>
      ${stones}
      <polygon points="1160,254 1720,254 1650,160 1230,160" fill="#4a5a8a" ${S}/>
      ${[1290, 1400, 1510, 1600].map((x) => `<polygon points="${x},250 ${x + 40},250 ${x + 20},196" fill="#f2c25e" ${S}/><rect x="${x + 12}" y="218" width="16" height="20" fill="#8fd3ff" stroke="#2a2238" stroke-width="2"/>`).join("")}
      <rect x="1300" y="128" width="22" height="40" fill="#c0603a" ${S}/><rect x="1560" y="128" width="22" height="40" fill="#c0603a" ${S}/>
      ${wins.map((w) => `<rect x="${w.x}" y="${w.y}" width="34" height="50" fill="#8fd3ff" stroke="#2a2238" stroke-width="3"/><line x1="${w.x + 17}" y1="${w.y}" x2="${w.x + 17}" y2="${w.y + 50}" stroke="#2a2238" stroke-width="2"/>`).join("")}
      ${tower(1110)}${tower(1670)}
      <path d="M1405 472 L1405 402 Q1440 360 1475 402 L1475 472 Z" fill="#7a3b1f" ${S}/>
      <circle cx="1462" cy="438" r="4" fill="#ffd93b"/>
      <rect x="1385" y="470" width="110" height="10" fill="#d9c79a" ${S}/>
      <rect x="1375" y="478" width="130" height="10" fill="#d9c79a" ${S}/>
      ${ivy}
      <text x="1440" y="246" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="20" fill="#222">COURBEVILLE</text>
    </g>`,
    wins,
  };
}

function pond() {
  const pads = [[300, 1010], [520, 1150], [600, 1020], [250, 1150], [430, 960]];
  const reeds = Array.from({ length: 14 }, (_, i) => {
    const a = Math.PI * (0.9 + i * 0.05);
    const x = POND.cx + Math.cos(a) * POND.rx * 1.0, y = POND.cy + Math.sin(a) * POND.ry * 1.0;
    return `<line x1="${x}" y1="${y}" x2="${x + rand(-6, 6)}" y2="${y - rand(40, 70)}" stroke="#2a7a2a" stroke-width="4"/><ellipse cx="${x}" cy="${y - 60}" rx="4" ry="11" fill="#7a4a1f"/>`;
  }).join("");
  return `<g>
    <ellipse cx="${POND.cx}" cy="${POND.cy + 10}" rx="${POND.rx + 18}" ry="${POND.ry + 16}" fill="#c9b98a" ${S}/>
    <ellipse cx="${POND.cx}" cy="${POND.cy}" rx="${POND.rx}" ry="${POND.ry}" fill="url(#water)" ${S}/>
    ${[0, 1, 2].map((i) => `<ellipse class="ripple" style="animation-delay:${i * 1.3}s" cx="${POND.cx + rand(-150, 150)}" cy="${POND.cy + rand(-60, 60)}" rx="40" ry="14" fill="none" stroke="#fff" stroke-width="3"/>`).join("")}
    ${pads.map(([x, y]) => `<path d="M${x} ${y} m-24 0 a24 14 0 1 0 48 0 a24 14 0 1 0 -48 0" fill="#3cc95a" stroke="#2a2238" stroke-width="3"/><circle cx="${x + 8}" cy="${y - 4}" r="5" fill="#ff4fd8"/>`).join("")}
    ${reeds}
    <rect x="700" y="1060" width="90" height="26" fill="#a06a3a" ${S}/>
  </g>`;
}

function danceFloor() {
  let s = `<rect x="1244" y="1014" width="512" height="312" fill="#222" rx="6"/>`;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 10; c++) {
    s += `<rect class="tile" style="animation-delay:${(-Math.random() * 3).toFixed(2)}s" x="${1250 + c * 50}" y="${1020 + r * 50}" width="50" height="50" fill="${pick(PALETTE)}" stroke="#2a2238" stroke-width="2"/>`;
  }
  // truss + disco ball
  s += `<line x1="1240" y1="1020" x2="1240" y2="840" stroke="#2a2238" stroke-width="8"/><line x1="1760" y1="1020" x2="1760" y2="840" stroke="#2a2238" stroke-width="8"/>
    <line x1="1240" y1="842" x2="1760" y2="842" stroke="#2a2238" stroke-width="6"/>
    <line x1="1500" y1="842" x2="1500" y2="870" stroke="#2a2238" stroke-width="3"/>
    <g class="disco"><circle cx="1500" cy="900" r="30" fill="#d9dde8" ${S}/>
      ${[-20, -10, 0, 10, 20].map((d) => `<line x1="${1500 + d}" y1="872" x2="${1500 + d}" y2="928" stroke="#9aa0b5" stroke-width="2"/><line x1="1472" y1="${900 + d}" x2="1528" y2="${900 + d}" stroke="#9aa0b5" stroke-width="2"/>`).join("")}
      <circle class="sparkle" cx="1490" cy="890" r="6" fill="#fff"/></g>`;
  // DJ booth + speakers
  s += `<rect x="1430" y="955" width="140" height="56" rx="8" fill="#b84dff" ${S}/>
    <text x="1500" y="992" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="22" fill="#ffe600">DJ ♥</text>
    ${[1190, 1770].map((x) => `<g class="speaker" style="transform-origin:${x + 25}px 1000px"><rect x="${x}" y="950" width="50" height="76" rx="6" fill="#333" ${S}/><circle cx="${x + 25}" cy="1004" r="15" fill="#555" stroke="#111" stroke-width="3"/><circle cx="${x + 25}" cy="970" r="8" fill="#555" stroke="#111" stroke-width="3"/></g>`).join("")}`;
  s += lanternString(1240, 845, 1500, 845, 60) + lanternString(1500, 845, 1760, 845, 60);
  return s;
}

function tent() {
  let s = `<rect x="1880" y="640" width="640" height="340" fill="#fff3d6" ${S}/>`;
  for (const x of [1885, 2515]) s += `<line x1="${x}" y1="640" x2="${x}" y2="990" stroke="#2a2238" stroke-width="6"/>`;
  const tables = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const cx = 1990 + c * 210, cy = 760 + r * 150;
    tables.push({ cx, cy });
    s += `<ellipse cx="${cx}" cy="${cy}" rx="66" ry="34" fill="#fff" ${S}/>
      <circle cx="${cx}" cy="${cy - 6}" r="9" fill="${pick(PALETTE)}" stroke="#2a2238" stroke-width="2"/><circle cx="${cx - 10}" cy="${cy}" r="7" fill="${pick(PALETTE)}" stroke="#2a2238" stroke-width="2"/><circle cx="${cx + 10}" cy="${cy}" r="7" fill="${pick(PALETTE)}" stroke="#2a2238" stroke-width="2"/>`;
  }
  s += `<polygon points="1858,646 2542,646 2440,520 1960,520" fill="url(#tentStripes)" ${S}/>
    ${[2010, 2200, 2390].map((x) => `<polygon points="${x - 70},522 ${x + 70},522 ${x},440" fill="url(#tentStripes)" ${S}/><line x1="${x}" y1="440" x2="${x}" y2="410" stroke="#2a2238" stroke-width="3"/><polygon class="flag-wave" points="${x + 2},410 ${x + 34},420 ${x + 2},430" fill="${pick(PALETTE)}" stroke="#2a2238" stroke-width="2"/>`).join("")}
    <path d="M1858 646 ${Array.from({ length: 17 }, (_, i) => `q20 26 40 0`).join(" ")}" fill="#ff3b6b" ${S}/>`;
  s += lanternString(1900, 660, 2200, 660, 50) + lanternString(2200, 660, 2500, 660, 50);
  return { svg: s, tables };
}

function bar() {
  let glasses = "";
  const rows = [4, 3, 2, 1];
  rows.forEach((n, r) => {
    for (let i = 0; i < n; i++) {
      const x = 1000 + i * 18 + r * 9, y = 632 - r * 18;
      glasses += `<path d="M${x} ${y} l16 0 l-6 12 l0 6 l-4 0 l0 -6 z" fill="#ffe9a8" stroke="#2a2238" stroke-width="2"/>`;
    }
  });
  const bottles = Array.from({ length: 9 }, (_, i) =>
    `<rect x="${820 + i * 18}" y="${592 + rand(-6, 4)}" width="10" height="34" rx="3" fill="${pick(PALETTE)}" stroke="#2a2238" stroke-width="2"/>`).join("");
  return `<rect x="810" y="586" width="200" height="50" fill="#a06a3a" ${S}/>${bottles}
    <rect x="800" y="640" width="290" height="62" fill="url(#barStripes)" ${S}/>
    <rect x="880" y="540" width="120" height="40" rx="8" fill="#222"/>
    <text x="940" y="570" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="24" fill="#ffe600">BAR</text>
    ${Array.from({ length: 8 }, (_, i) => `<circle class="bulb" style="animation-delay:${i * 0.15}s" cx="${886 + i * 15.5}" cy="586" r="4" fill="#ffe600"/>`).join("")}
    <g class="egg" data-egg="champagne">${glasses}<rect x="990" y="636" width="96" height="8" fill="#fff" stroke="#2a2238" stroke-width="2"/></g>`;
}

function ceremony() {
  let s = "";
  for (let i = 0; i <= 18; i++) {
    const a = Math.PI + (i / 18) * Math.PI;
    s += `<circle cx="${660 + Math.cos(a) * 95}" cy="${1330 + Math.sin(a) * 95}" r="${rand(10, 15)}" fill="${pick(PALETTE)}" stroke="#2a2238" stroke-width="2"/>`;
  }
  s = `<line x1="565" y1="1330" x2="565" y2="1420" stroke="#fff" stroke-width="10"/><line x1="755" y1="1330" x2="755" y2="1420" stroke="#fff" stroke-width="10"/>` + s;
  const seats = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) {
    const left = c < 3;
    const x = left ? 470 + c * 45 : 735 + (c - 3) * 45, y = 1470 + r * 65;
    seats.push({ x, y });
    s += `<rect x="${x - 14}" y="${y - 22}" width="28" height="26" rx="4" fill="#fff" ${S}/>`;
  }
  return { svg: s, seats };
}

export function buildBackground() {
  const ch = chateau();
  const tn = tent();
  const cer = ceremony();
  const stars = Array.from({ length: 90 }, () =>
    `<circle class="star" style="animation-delay:${(-Math.random() * 3).toFixed(2)}s" cx="${rand(0, W)}" cy="${rand(0, 330)}" r="${rand(1, 2.6)}" fill="#fff"/>`).join("");
  const clouds = [[120, 70, 0.9], [60, 150, 1.2], [180, 260, 0.8], [90, 40, 1]].map(([dur, y, s], i) =>
    `<g class="cloud-move" style="animation-duration:${dur}s;animation-delay:${-i * dur / 3.3}s"><g class="egg" data-egg="cloud" transform="translate(0 ${y}) scale(${s})">
      <ellipse cx="0" cy="0" rx="80" ry="34" fill="#fff" ${S}/><circle cx="-30" cy="-20" r="32" fill="#fff" ${S}/><circle cx="25" cy="-28" r="38" fill="#fff" ${S}/>
      <ellipse cx="0" cy="4" rx="76" ry="28" fill="#fff"/><circle cx="-22" cy="-6" r="4" fill="#222"/><circle cx="20" cy="-6" r="4" fill="#222"/><path d="M-8 6 q8 8 16 0" fill="none" stroke="#2a2238" stroke-width="3"/>
    </g></g>`).join("");
  const vines = Array.from({ length: 14 }, (_, i) =>
    `<path d="M${-100 + i * 60} 470 Q ${500 + i * 40} ${300 + i * 6} ${1100 + i * 30} ${300 + i * 9}" fill="none" stroke="#3f8a2b" stroke-width="5" stroke-dasharray="6 12"/>`).join("") +
    Array.from({ length: 14 }, (_, i) =>
      `<path d="M${1750 + i * 20} ${320 + i * 9} Q ${2100 + i * 30} ${300 + i * 6} ${2700} ${340 + i * 10}" fill="none" stroke="#3f8a2b" stroke-width="5" stroke-dasharray="6 12"/>`).join("");
  const village = Array.from({ length: 9 }, (_, i) => {
    const x = 120 + i * 70 + rand(-10, 10), y = 300 - Math.sin(i / 3) * 30;
    return `<rect x="${x}" y="${y}" width="40" height="30" fill="#f2c25e" stroke="#2a2238" stroke-width="2.5"/><polygon points="${x - 4},${y} ${x + 44},${y} ${x + 20},${y - 18}" fill="#e2663a" stroke="#2a2238" stroke-width="2.5"/>`;
  }).join("") + `<rect x="430" y="210" width="26" height="70" fill="#f2c25e" stroke="#2a2238" stroke-width="2.5"/><polygon points="424,212 462,212 443,170" fill="#e2663a" stroke="#2a2238" stroke-width="2.5"/>`;

  const trees = [[60, 480, 1], [560, 470, 0.9], [2560, 470, 1.1], [2470, 1200, 1], [80, 1360, 1.1], [1000, 1580, 0.9],
    [2130, 1580, 1], [2580, 1580, 1.2], [880, 470, 0.8], [1880, 470, 0.7], [40, 900, 0.9], [2560, 900, 1]];

  return {
    tables: tn.tables, seats: cer.seats, wins: ch.wins, trees,
    svg: `<svg class="bg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop id="skyTop" offset="0" stop-color="#5ec8ff"/><stop id="skyBottom" offset="1" stop-color="#c8f1ff"/></linearGradient>
      <pattern id="lawn" width="96" height="48" patternUnits="userSpaceOnUse"><rect width="96" height="48" fill="#5dbb47"/><path d="M0 24 L48 0 L96 24 L48 48 Z" fill="#66c64f"/><path d="M0 24 L48 0 L96 24 L48 48 Z" fill="none" stroke="#4fa53c" stroke-width="1.5"/></pattern>
      <radialGradient id="water" cx=".4" cy=".35"><stop offset="0" stop-color="#7fe7ff"/><stop offset="1" stop-color="#1e9be0"/></radialGradient>
      <pattern id="tentStripes" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="20" height="40" fill="#ff4fd8"/><rect x="20" width="20" height="40" fill="#fff"/></pattern>
      <pattern id="barStripes" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="15" height="30" fill="#ffb800"/><rect x="15" width="15" height="30" fill="#00c2ff"/></pattern>
    </defs>
    <rect width="${W}" height="420" fill="url(#sky)"/>
    <g class="stars">${stars}</g>
    <g class="egg sun" data-egg="sun" transform="translate(2380 110)">
      <g class="rays">${Array.from({ length: 12 }, (_, i) => `<line x1="0" y1="-70" x2="0" y2="-95" stroke="#ffb800" stroke-width="8" stroke-linecap="round" transform="rotate(${i * 30})"/>`).join("")}</g>
      <circle r="58" fill="#ffd93b" ${S}/><circle cx="-18" cy="-10" r="6" fill="#222"/><circle cx="18" cy="-10" r="6" fill="#222"/>
      <path d="M-22 14 q22 22 44 0" fill="none" stroke="#2a2238" stroke-width="5" stroke-linecap="round"/>
      <circle cx="-32" cy="8" r="8" fill="#ff7a9c" opacity=".6"/><circle cx="32" cy="8" r="8" fill="#ff7a9c" opacity=".6"/>
    </g>
    ${clouds}
    <path d="M0 330 Q 300 230 700 300 T 1400 290 T 2100 280 T ${W} 300 L ${W} 480 L 0 480 Z" fill="#9bd46a" ${S}/>
    ${village}
    <path d="M0 380 Q 500 300 1000 370 T 2000 350 T ${W} 360 L ${W} 480 L 0 480 Z" fill="#b8e06a" ${S}/>
    ${vines}
    <rect y="420" width="${W}" height="${H - 420}" fill="url(#lawn)"/>
    ${flowers(420)}
    <path d="M1395 488 C 1380 620, 1520 700, 1460 820 C 1430 900, 1480 960, 1470 1010 L 1540 1010 C 1550 960, 1510 900, 1540 820 C 1600 690, 1460 620, 1485 488 Z" fill="#eadbb3" stroke="#c9b98a" stroke-width="4"/>
    <rect x="560" y="556" width="300" height="116" rx="20" fill="#e8d6a8" ${S}/>
    ${[[610, 600], [660, 630], [740, 610], [790, 640]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#9aa0b5" stroke="#2a2238" stroke-width="2.5"/>`).join("")}<circle cx="720" cy="625" r="5" fill="#ff3b6b" stroke="#2a2238" stroke-width="2"/>
    ${ch.svg}
    ${pond()}
    ${tn.svg}
    ${bar()}
    ${danceFloor()}
    ${cer.svg}
    <g transform="translate(2240 1330)">
      <rect width="180" height="130" fill="url(#tentStripes)" ${S}/><rect x="30" y="20" width="120" height="96" fill="#222"/>
      <rect x="-10" y="-34" width="200" height="38" rx="8" fill="#ffe600" ${S}/>
      <text x="90" y="-8" text-anchor="middle" font-family="'Press Start 2P', monospace" font-size="20" fill="#222">PHOTOMATON</text>
    </g>
    <rect x="1040" y="1410" width="140" height="50" rx="6" fill="#fff" ${S}/>
    ${bunting(560, 470, 880, 470, 50)}${bunting(1760, 500, 1880, 640, 30)}${bunting(60, 380, 560, 380, 60)}${bunting(1000, 1500, 2130, 1500, 60)}
    ${trees.map(([x, y, s]) => tree(x, y, s)).join("")}
  </svg>`,
  };
}

export function buildLights(wins) {
  const beams = PALETTE.slice(0, 6).map((c, i) => {
    const a = -60 + i * 24;
    return `<polygon class="beam" style="animation-delay:${i * 0.3}s;transform-origin:1500px 900px" points="1500,900 ${1500 + Math.sin(a * Math.PI / 180) * 520 - 40},1330 ${1500 + Math.sin(a * Math.PI / 180) * 520 + 40},1330" fill="${c}" opacity=".35"/>`;
  }).join("");
  const fireflies = Array.from({ length: 40 }, () =>
    `<circle class="firefly" style="animation-delay:${(-Math.random() * 4).toFixed(2)}s" cx="${rand(0, W)}" cy="${rand(450, H)}" r="3" fill="#fff79a"/>`).join("");
  return `<svg class="lights" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
    <defs><filter id="glow" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="8"/></filter></defs>
    <g class="egg moon" data-egg="moon" transform="translate(2380 110)">
      <circle r="58" fill="#fff6c8" stroke="#2a2238" stroke-width="4"/><circle cx="20" cy="-18" r="10" fill="#e8dfa6"/><circle cx="-22" cy="20" r="7" fill="#e8dfa6"/>
      <path d="M-26 -6 q8 6 16 0 M10 -6 q8 6 16 0" stroke="#2a2238" stroke-width="4" fill="none" stroke-linecap="round"/>
      <text x="40" y="-40" font-size="26" font-family="'Press Start 2P', monospace" fill="#fff">z</text>
    </g>
    ${wins.map((w) => `<rect x="${w.x - 4}" y="${w.y - 4}" width="42" height="58" fill="#ffd86b" filter="url(#glow)"/><rect x="${w.x}" y="${w.y}" width="34" height="50" fill="#ffe9a0"/>`).join("")}
    ${beams}
    ${LANTERNS.map((l) => `<circle cx="${l.x}" cy="${l.y}" r="20" fill="${l.c}" filter="url(#glow)"/><ellipse cx="${l.x}" cy="${l.y}" rx="9" ry="11" fill="${l.c}"/>`).join("")}
    ${fireflies}
  </svg>`;
}

