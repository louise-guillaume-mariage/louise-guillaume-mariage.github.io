// RSVP form. Integration seam: submitRsvp() is the only function that talks to "the outside".
// The same form is used in the page section and, when a player clicks "C'est moi !", inside a game dialog.
import { CONFIG } from "./config.js";
import { confetti, fireworks, sfx } from "./fx.js";
import { PLUS_ONE } from "./faces.js";

const LOCAL_KEY = "rsvp-local";

const DIET_LABELS = { aucun: "Je mange de tout", vegetarien: "Végétarien", "sans-porc": "Sans porc" };

export async function submitRsvp(payload) {
  const gf = CONFIG.rsvp.googleForm;
  if (gf) {
    const values = {
      ...payload,
      presence: payload.presence === "oui" ? "Oui" : "Non",
      regimes: payload.regimes.map((r) => DIET_LABELS[r] || r).join(", "),
      nbPersonnes: String(payload.nbPersonnes),
    };
    const body = new URLSearchParams();
    for (const [key, entry] of Object.entries(gf.fields)) body.append(entry, values[key] ?? "");
    // Google Forms sends no CORS headers: the request goes through but its answer can't be read.
    await fetch(gf.action, { method: "POST", mode: "no-cors", body });
    return;
  }
  if (CONFIG.rsvp.endpoint) {
    const res = await fetch(CONFIG.rsvp.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`RSVP endpoint answered ${res.status}`);
    return;
  }
  // Local-only mode: keep answers in the browser so the flow can be tested.
  const all = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
  all.push(payload);
  localStorage.setItem(LOCAL_KEY, JSON.stringify(all));
  console.info("[RSVP] stored locally (no endpoint configured):", payload);
}

let box, home, dialog, form, sync;

const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
// +1 allowed: picked a +1 face in the game, or typed one of the configured names.
function hasPlusOne() {
  const name = norm(form.elements.nom.value);
  return PLUS_ONE.includes(form.elements.avatar.value)
    || CONFIG.rsvp.plusOneNames.some((n) => name.includes(norm(n)));
}

// Open the form in the game dialog, tagged with the face the guest picked.
export function openRsvp(face) {
  form.elements.avatar.value = face || "";
  sync();
  dialog.querySelector(".dlg-face").src = `assets/faces/${face}`;
  dialog.querySelector(".dlg-slot").appendChild(box);
  dialog.showModal();
}

export function initRsvp() {
  box = document.getElementById("rsvpBox");
  home = document.getElementById("rsvpHome");
  dialog = document.getElementById("rsvpDialog");
  form = document.getElementById("rsvpForm");
  const details = form.querySelector(".if-yes");
  const plusOne = form.querySelector(".plus-one");
  const done = document.getElementById("rsvpDone");
  const err = form.querySelector(".form-error");

  // Put the form back in its page section (idempotent: called from several close paths).
  const restore = () => {
    if (box.parentElement === home) return;
    home.appendChild(box);
    form.elements.avatar.value = "";
    sync();
  };
  dialog.addEventListener("close", restore);
  dialog.addEventListener("cancel", restore);
  dialog.querySelector(".dlg-close").addEventListener("click", () => { dialog.close(); restore(); });

  sync = () => {
    const yes = form.elements.presence.value === "oui";
    details.hidden = !yes;
    details.querySelectorAll("input, select, textarea").forEach((i) => (i.disabled = !yes));
    const plus = yes && hasPlusOne();
    plusOne.hidden = !plus;
    plusOne.querySelectorAll("input, select").forEach((i) => (i.disabled = !plus));
    form.elements.accompagnants.disabled = !plus || form.elements.nb.value !== "2";
  };
  form.addEventListener("change", sync);
  form.elements.nom.addEventListener("input", sync);
  sync();

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    err.hidden = true;
    const fd = new FormData(form);
    const payload = {
      nom: fd.get("nom").trim(),
      email: fd.get("email").trim(),
      presence: fd.get("presence"),
      nbPersonnes: fd.get("presence") === "oui" ? Number(fd.get("nb") || 1) : 0,
      accompagnants: fd.get("accompagnants")?.trim() || "",
      regimes: fd.getAll("regime"),
      allergies: fd.get("allergies")?.trim() || "",
      message: fd.get("message").trim(),
      avatar: fd.get("avatar") || "",
      submittedAt: new Date().toISOString(),
    };
    if (!payload.nom) { form.elements.nom.focus(); return; }
    const btn = form.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      await submitRsvp(payload);
      form.hidden = true;
      done.hidden = false;
      const first = payload.nom.split(" ")[0];
      done.querySelector(".done-title").textContent = payload.presence === "oui"
        ? `Youpi ${first} ! On a hâte de danser avec toi 💃`
        : `Snif ${first}… on boira un verre à ta santé 🥲`;
      if (payload.presence === "oui") { fireworks(innerWidth / 2, innerHeight / 3, 5); confetti(innerWidth / 2, innerHeight * 0.7, 160, 1.3); sfx.fanfare(); }
      else sfx.blip();
    } catch (e2) {
      console.error(e2);
      err.hidden = false;
    } finally {
      btn.disabled = false;
    }
  });

  done.querySelector(".again").addEventListener("click", () => {
    const avatar = form.elements.avatar.value;
    form.reset();
    form.elements.avatar.value = avatar;
    sync();
    form.hidden = false;
    done.hidden = true;
  });
}
