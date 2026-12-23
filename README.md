# Site du mariage · 5 juin 2027

Static site (HTML, CSS, vanilla JS modules). No build step and no dependencies. Firebase Hosting serves the `public/` folder as is.

## Run locally

```bash
python3 -m http.server 8000 --directory public
```

Open http://localhost:8000. Any static server works, e.g. `npx serve public`.

A server is needed because ES modules don't load from `file://`, so double-clicking `index.html` won't work.

## Deploy to Firebase Hosting

1. Install the CLI (needs Node): `npm install -g firebase-tools`
2. Log in: `firebase login`
3. Put your project id in `.firebaserc` in place of `<YOUR_FIREBASE_PROJECT_ID>`, or run `firebase use --add`
4. Preview: `firebase emulators:start --only hosting`
5. Deploy: `firebase deploy --only hosting`

## How the game works

1. A start screen offers **Jouer** or **J'ai pas le temps pour ces conneries**, which jumps straight to the form.
2. Goal 1 and 2: find the bride and the groom in the crowd. The **Indice** button helps.
3. Goal 3: find yourself, click on yourself and choose **C'est moi !**. The RSVP form opens in a game dialog, tagged with your face (`avatar` field).
4. Clicking any guest selects them (green diamond, needs in the bottom panel) and opens a pie menu: dance, drink, chat, hug, swim, change outfit. Clicking the ground sends the selected guest there. The speed buttons pause or speed up the party.

## Where things are

| File | What it does |
| --- | --- |
| `public/index.html` | All the text: save the date, programme, venue, RSVP form, game UI |
| `public/js/config.js` | Names, couple faces, dates, RSVP endpoint |
| `public/js/world.js` | Static world: zones, pond, SVG background (château, tent, bar, dance floor…) |
| `public/js/agents.js` | Guests: look, needs, default behaviours, command queue |
| `public/js/scene.js` | The game: population, camera, pie menu, control panel, goals, start screen |
| `public/js/props.js` | Brocoli the dog, the duck, balloon, cake, ring, frog |
| `public/js/treasures.js` | The 12 hidden treasures and the 🗝️ counter |
| `public/js/fx.js` | Confetti, fireworks, hearts, toasts, synthesized sounds |
| `public/js/sections.js` | Countdown, calendar links (Google, .ics), wavy titles |
| `public/js/rsvp.js` | RSVP form and in-game dialog. `submitRsvp()` is the only integration point |
| `public/js/faces.js` | Generated list of guest faces |
| `public/assets/faces/` | `couple-*.jpg` (the two to find) and `g*.jpg` (one per guest) |
| `scripts/extract-faces.swift` | Regenerates face crops from a photo folder (macOS Vision) |

## Optional "90s" look

A second look (dreamy clouds, WordArt titles, Brocoli stickers) sits on top of the default one. Switch with the 🎨 button under the zoom buttons, or with `?look=90s` / `?look=classic` (remembered in localStorage). Default is `classic`.

It lives in `public/js/look.js`, `public/css/look-90s.css`, `public/assets/brocoli-sticker.png` and `public/assets/clouds-90s.svg`. To drop it, delete those four files, the 4 lines under `<!-- optional "90s" look -->` in `index.html`, and the `lookSwitch` button.

## Regenerate the guest faces

One photo per guest, one face per photo:

```bash
swiftc -O scripts/extract-faces.swift -o /tmp/extract-faces
/tmp/extract-faces "$HOME/Desktop/PERSO photos" /tmp/faces 1 192 40
```

Arguments: input folder, output folder, faces per photo, crop size, minimum face size in pixels. Then replace `public/assets/faces/g*.jpg` with the new crops (named `g000.jpg`, `g001.jpg`…) and list them in `public/js/faces.js`.

## RSVP

Answers are posted to a Google Form (`CONFIG.rsvp.googleForm` in `public/js/config.js`), which fills its linked Google Sheet. Field ids (`entry.<id>`) come from the form's "pre-filled link". All questions should be short-answer text so no value gets rejected. The browser can't read Google's reply (no CORS), so the site can't tell whether a submission really landed.

Set `googleForm` to `null` to use `CONFIG.rsvp.endpoint` instead (any URL accepting a JSON `POST`), or to store answers locally in `localStorage` (`rsvp-local` key) when both are `null`. The `avatar` field (face clicked in the game) is only sent to the endpoint or kept locally; the Google Form has no question for it.

## Easter eggs (spoilers)

<details>
<summary>Show the list</summary>

- Find the couple in the crowd (the "Indice" button helps)
- Click the château, the sun (then the moon), a cloud, the champagne tower, the dog, the duck, the frog, the hot-air balloon
- Click the cake until it collapses
- A ring is hidden in the grass (random spot each visit)
- Type `oui` on the keyboard. Konami code for a disco bonus

</details>
