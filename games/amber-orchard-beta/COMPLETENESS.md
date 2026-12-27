# Amber Orchard Beta: how complete it is

Counted from the first version's code and data, then checked in the running Beta. Version 0.9, checked on Dec 27, 2026.
Produced by Jack Orville Rose Jr

**Level reached: 2, Playable.** Start to finish works and nothing from the first version is missing, but some items are only Built or Can't test (below), so it is not yet level 3.

| Status | Meaning |
| --- | --- |
| Verified | Seen working in the running game, with evidence noted |
| Built | Finished, not yet proven |
| Can't test | Needs a real phone, a real controller, a graphics card or ears |

## Scores by group

| Group | Verified | Built | Can't test | Total |
| --- | --- | --- | --- | --- |
| Places (5 played, title, ending) | 7 (100%) | 0 | 0 | 7 |
| Walls, bosses, pests, rules and modes | 61 of 62 (98%) | 1 | 0 | 62 |
| Story, text and jokes | 51 (100%) | 0 | 0 | 51 |
| Music and sound | 4 of 7 (57%) | 0 | 3 | 7 |
| Menus and screens | 14 of 16 (87%) | 0 | 2 | 16 |
| Graphics settings | 26 of 26 (100%) | 0 | 0 | 26 |
| Sound settings | 23 of 23 (100%) | 0 | 0 | 23 |
| Controls | 2 of 6 (33%) | 0 | 4 | 6 |
| Saves | 3 of 4 (75%) | 1 | 0 | 4 |

## Evidence

- **Places:** pictures of all seven at the start and at each boss, from the same camera as the first version's pictures.
- **Start to finish:** a robot flew story mode from the Outer Grove to the end: 40 of 40 walls broken, all 10 bosses beaten, the ending scene, the results screen and the initials screen, in 31 minutes of game time, with no console errors. The robot was kept from dying (it tests that every place can be finished, not that a person can).
- **Rules and numbers:** the simulation and the tables (`sim.js`, `wall.js`, `bosses.js`, `tables.js`) are byte for byte the first version's, so speed 14, seed speed 21, shot every 0.125 s, hit radius 0.26 and the scoring are the same.
- **Story and text:** the 8 scenes, 43 radio lines and all screens use the first version's words. Changed words: the title screen adds "Beta 0.9", and the Settings line now reads "Graphics, sound, controls, accessibility". No human characters were in the first version (every character was already a plush animal), so no lines were changed for that.
- **Graphics settings:** each one changed by script, with the picture compared before and after (or, for ones that only show during an event, the event run and measured: shake 0.8 to 0, flashes 0.13 to 0, fur layers 12 to 1, sun shadows on to off, texture sharpness 16 to 1, lantern light 2.5 to 0, sparks 40 asked to 14 made), then saved and read back.
- **Sound settings:** each one changed by script and the sound graph checked (volume nodes, tone filters, night-mode compressor, balance, mono path, soundtrack swap), then saved and read back. Captions, cues and the last-blossom alarm were triggered and seen.
- **Saves:** the Beta writes `amberorchardbeta.*` and copies the first version's `amberorchard.*` in once on first start; the first version's keys are never written. Every setting survived a reload.
- **Loudness:** new music measures about -17 LUFS with peaks near -7 dBFS, the same loudness as the classic music. No clipping.
- **Download:** with Quick chosen, the title is ready after 5.2 MB (24 files) and the first place plays after 5.9 MB; music follows. The folder is 43 MB, no file over 5 MB.

## Not yet Verified

- **Built:** the controller remap screen with a non-standard pad; old saves from the Windows program (the Windows program keeps its own saves).
- **Can't test here:** a real controller (Xbox, PlayStation, Switch), a real iPhone and iPad, touch play on a phone held both ways, the frame rate (this computer has no graphics card, so the pictures were drawn in software and no frame rate could be measured), and how the new soundtrack sounds (it was measured, not heard).
- **View distance** changes the number of trees, rocks and roots, so in the Hollow Tree, which has none, it shows no difference.

## Bugs kept from the first version

None found.

## Five-minute checks for you

1. Controller: open Settings, Controls, Test my controller. Press every button and move both sticks; each should light. Then play the Outer Grove and pause by pulling the controller out.
2. iPhone or iPad: open the game, pick Quick, play the first wall sideways, lock the phone, come back. Your place should still be there.
3. Listen: Settings, Sound, Sound test. Start with Outer Grove and Hollow Tree, then the warnings.

## Next three things

1. Run the checks above on a real controller, phone and graphics card.
2. Give the Hollow Tree and Root Core more 3D detail near the play (roots and lanterns in front).
3. Make the cloud sea in Blossom Sky softer at its edges.
