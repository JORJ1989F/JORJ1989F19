# Amber Orchard Beta: what was rebuilt

Version 0.9. The Beta of Amber Orchard, made from the first version in `JORJ1989F08/games/amber-orchard/`, which stays as it was.
Produced by Jack Orville Rose Jr

## The game, counted from the first version's code

| What | Count |
| --- | --- |
| Places (maps) | 5 played (Outer Grove, Resin Wall, Hollow Tree, Root Core, Blossom Sky), plus the title and the ending: **7 scenes** |
| Walls of living amber | 40 (8 a place) |
| Great machines (bosses) | 5: Old Press, The Dam Keeper, The Grandfather, The Boilerman, The Great Heart |
| Smaller bosses | 5: The Grader, Quill, The Weevil, Quill again, The Frost Fan |
| Pests | 10: snip, puffer, patcher, warden, lobber, borer, glim, spinner, bobbin, jar |
| Dusts (weapons) and charms | 4 dusts, 6 charms |
| Difficulties and modes | 4 difficulties; story, endless, boss rush, score attack, practice, two players |
| Bites (goals) | 40 |
| Story | 8 scenes and 43 radio lines, 70 spoken lines |
| Sound | 145 effect files, 8 background beds, 18 classic music files |

Rules that make it feel right, unchanged: speed 14, seed speed 21, shot every 0.125 s, hit radius 0.26, sap needed 6.5, heart beat warning 0.8 s, invulnerable 2 s after a hit (`src/data/tables.js`, RULES). The simulation (`src/game/sim.js`, `wall.js`, `bosses.js`) and the tables were not changed, so speeds, timings, damage and scoring are the same numbers.

Controls, unchanged: arrows, WASD, mouse, left thumb or a controller to fly; Space, left button or A to fire; K, right button or X to launch the seed; Esc to pause. Two players on one keyboard or two controllers.

Saves: three slots, an autosave and a backup copy, now under `amberorchardbeta.*` so the Beta never overwrites the first version. On its first start the Beta copies the first version's progress in once and leaves the old save alone.

## The look

Same sunlit, misty, plush-toy orchard, now with a real 3D world around the play instead of flat ground and painted fronts:

- **Outer Grove:** a meadow you could walk on, thousands of grass blades that bend in the wind, eleven apple trees grown from rules with moving leaves and apples, crates, a ladder, a lantern, falling leaves and birds.
- **Resin Wall:** broken rock ground with cracks and moss, boulders, light shafts in the gap, dust in the air.
- **Hollow Tree:** a plank floor with seams, grain and knots, beams, crates of apples, seven hanging lanterns (three of them really light the wood around them) and a shaft of light from the window.
- **Root Core:** wet stone that reflects, arching roots, two glowing teal pools with ripples, fireflies.
- **Blossom Sky:** a sea of soft cloud below the orchard, lit warm on top and cool beneath, petals and birds.
- **The ending (spring):** a blossom meadow with a swing, petals and fireflies.

The painted skies and distant layers from the first version stay as the horizon. Everything near the play is new 3D, built in code (`src/gfx/set.js`), lit by each place's sun, sky and lanterns.

## Light plan

| Place | Time and weather | Key | Fill | Local lights | Fog | Eye goes to |
| --- | --- | --- | --- | --- | --- | --- |
| Outer Grove | late afternoon, warm haze | low sun from the left, gold | warm sky over olive ground | one lantern | gold, low | the amber and the moth |
| Resin Wall | cold bright day | high white sun from the right | pale blue sky over gray rock | one lantern | blue-gray | the amber against the rock |
| Hollow Tree | indoors, one window | window light from above | warm lantern bounce | three lanterns that light wood | brown dust | the amber in the lantern pools |
| Root Core | underground, teal | glow from above | teal over black stone | two lanterns, glowing pools | teal mist | the amber against the dark |
| Blossom Sky | dusk above the clouds | low pink sun | pink sky over white cloud | none | rose | the amber over the clouds |
| Ending | spring morning | soft sun | pink and green | none | light | the friends flying |

Night laps (endless mode) dim and cool all of it, as before.

## Menus

PS2-era style was kept from the first version: loud, themed, every panel a slab of amber with bites out of it, square corners. Choice screens show a picture of each choice. New: a graphics chooser before loading, settings in four tabs (Graphics, Sound, Controls, Accessibility) with groups and a line on what the focused setting does, a controller test screen, sound captions and edge cues.

## Settings

26 graphics settings and 23 sound settings. Each one is listed with its choices and what it does in `src/ui/opts.js`; presets set the detail ones together and show "Custom" when one is changed by hand.

## Sound

A new soundtrack, arranged from the same tunes for a small orchard band: strings and a hummed choir hold the chords, a wooden flute carries the tune, celesta and harp ring the patterns, pizzicato bass walks under it, and frame drums and a big drum come in as the danger grows. The loops are twice as long as before (60 to 83 seconds a place): the second time round the tune moves up and a cello answers it. The first version's music is kept as "Classic" in Settings. Made by `source/audio/music_beta.py`.
