# ABC Towers

ABC Towers, also known as **Радужная тропинка** (Rainbow Trail), is a
Russian-language browser game for children ages 4–6. A unicorn or dragon
accompanies the player through short activities for early reading, logic, and
problem-solving.

[Play ABC Towers](https://gomelevskiy.github.io/abc-towers/)

## The game

- Explore 13 districts and 91 campaign levels. Match letters, combine syllables,
  count and compare, plan routes, and build simple programs with sequences and
  conditions.
- Earn stars, grow your companion, and unlock outfits. The wardrobe in the
  companion’s home lets the player choose any unlocked outfit. Seven starter
  pieces are available right away, along with thirteen district rewards to earn.
- Find nine activities in the toy box, including mazes and shortest paths, spot
  the difference, letter and syllable practice, and 16 coloring pictures.
- Hold the gear on the map for three seconds to open the parent menu. It includes
  a session timer, parent hints, victory sounds, and save controls. New games
  default to 20 minutes. When the time is up, the companion rests and an adult
  can resume the current activity from the parent menu. Existing timer choices
  are kept.

## Save and continue

Progress is saved automatically in the browser, including stars, the companion,
unlocked outfits, settings, and coloring pictures. Reloading or updating the
game at the same address keeps the save in that browser. The first screen after
reopening is the map or a reward waiting to be claimed.

To move a save from localhost to the published game or to another browser,
open the parent menu on the original address and download a save under
**Сохранение игры → Скачать**. Open the game at the new address, choose an egg
if prompted, and select **Загрузить** in the same menu. Review the prompt before
replacing the current progress. Keep a copy of the JSON file if you plan to
clear browser data or change devices. Saves stay on the device until you
transfer them.

## Run locally

Use Node.js 20 or later.

```sh
npm ci
npm run dev
```

Open the address printed by Vite. Use the same address each time to keep playing
with the same browser save.

```sh
npm test
npm run build
npm run preview
```

The GitHub Actions workflow tests the project and publishes the static build to
GitHub Pages. For a new repository, select **GitHub Actions** under
**Settings → Pages → Build and deployment**.

## Copyright and use

Copyright © 2026 Alexej Gomelevskij. All rights reserved. See [LICENSE](LICENSE)
for the terms of use.
