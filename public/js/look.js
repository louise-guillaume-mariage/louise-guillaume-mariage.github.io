// "90s" look (dreamy clouds, WordArt titles, Brocoli stickers), drawn on top of css/style.css by css/look-90s.css.
(() => {
  document.documentElement.classList.add("look-90s");
  document.addEventListener("DOMContentLoaded", () => {
    const sticker = (cls) => `<img class="y2k-dog ${cls}" src="assets/brocoli-sticker.png" alt="" aria-hidden="true">`;
    document.querySelector(".start-win")?.insertAdjacentHTML("beforeend", sticker("l") + sticker("r"));
    document.getElementById("save-the-date")?.insertAdjacentHTML("beforeend", sticker("l") + sticker("r"));
    document.getElementById("rsvp")?.insertAdjacentHTML("beforeend", sticker("r"));
  });
})();
