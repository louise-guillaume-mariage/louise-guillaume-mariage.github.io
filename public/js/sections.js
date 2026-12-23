// Save the date (countdown + calendar links) and small decorative behaviours.
import { CONFIG } from "./config.js";
import { confetti, sfx } from "./fx.js";

export function initSections() {
  document.querySelectorAll("[data-couple]").forEach((el) => (el.textContent = CONFIG.coupleNames));

  // Wavy letters: each character gets its own span so it can bounce.
  document.querySelectorAll(".wavy").forEach((el) => {
    el.innerHTML = [...el.textContent].map((c, i) =>
      c === " " ? " " : `<span style="--i:${i}">${c}</span>`).join("");
  });

  // Countdown
  const start = new Date(CONFIG.eventStart).getTime();
  const box = document.getElementById("countdown");
  const set = (k, v) => (box.querySelector(`[data-k="${k}"]`).textContent = String(v).padStart(2, "0"));
  const tick = () => {
    const ms = start - Date.now();
    if (ms <= 0) { box.innerHTML = `<p class="today">C'est aujourd'hui !!! 🎉</p>`; return; }
    set("j", Math.floor(ms / 86400000));
    set("h", Math.floor(ms / 3600000) % 24);
    set("m", Math.floor(ms / 60000) % 60);
    set("s", Math.floor(ms / 1000) % 60);
  };
  tick();
  setInterval(tick, 1000);

  // Calendar links
  const utc = (iso) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const title = `Mariage ${CONFIG.coupleNames} 💍`;
  const loc = `${CONFIG.venue.name}, ${CONFIG.venue.address}`;
  const g = new URL("https://calendar.google.com/calendar/render");
  g.searchParams.set("action", "TEMPLATE");
  g.searchParams.set("text", title);
  g.searchParams.set("dates", `${utc(CONFIG.eventStart)}/${utc(CONFIG.eventEnd)}`);
  g.searchParams.set("location", loc);
  document.getElementById("gcal").href = g.toString();

  document.getElementById("ics").addEventListener("click", () => {
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//mariage//FR", "BEGIN:VEVENT",
      `UID:mariage-${utc(CONFIG.eventStart)}@mariage`, `DTSTAMP:${utc(new Date().toISOString())}`,
      `DTSTART:${utc(CONFIG.eventStart)}`, `DTEND:${utc(CONFIG.eventEnd)}`,
      `SUMMARY:${title}`, `LOCATION:${loc.replace(/,/g, "\\,")}`, "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
    a.download = "mariage-5-juin-2027.ics";
    a.click();
    URL.revokeObjectURL(a.href);
  });

  // Little confetti pop on the big date
  document.querySelectorAll(".pop-on-click").forEach((el) => el.addEventListener("click", (e) => {
    confetti(e.clientX, e.clientY, 50);
    sfx.pop();
  }));
}
