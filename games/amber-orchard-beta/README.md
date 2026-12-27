# Amber Orchard Beta

Sable is a plush hawk moth who has flown nine hundred miles for breakfast. The machine heart of a dying orchard is locked inside living amber. Chew a tunnel, charge the seed, line it up, launch. The Beta rebuilds the five places in real 3D around the same game.

Produced by Jack Orville Rose Jr

- **Play:** open `index.html` from a web server (GitHub Pages does this). It first asks which graphics level to use: Quick, Medium, High, 4K Ultra or Auto.
- **Fly:** arrow keys, WASD, mouse, left thumb or a controller. **Fire:** Space, left button, A. **Launch the seed:** K, right button, X, or the second touch button. **Pause:** Esc.
- **Modes:** story, endless, boss rush, score attack, practice, and two players on one screen.
- **Saves:** its own, so the first version's saves are left alone. Progress from the first version is copied in on the first start.

`assets/` is the built game; `plates/`, `env/`, `tex/`, `models/`, `audio/` and `ui/` are what it loads. `source/` holds the game, the music and sound makers and the art scripts. To rebuild, copy those folders into `source/game/public/`, then run `npm install` and `npx vite build` in `source/game`.

What was rebuilt and why is in `REMASTER.md`; what is checked and what is not is in `COMPLETENESS.md`. Credits and licenses are in `LICENSES.txt`. Nothing is loaded from anywhere else.
