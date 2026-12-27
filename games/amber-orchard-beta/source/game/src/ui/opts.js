// Every setting in the Beta: its tab, group, label, choices and a short line on what it does.
// t: 'bar' (a slider from a to b), 'tog' (on or off) or 'cyc' (a list of choices with names). Produced by Jack Orville Rose Jr
const yn = ['Off', 'On'];
export const TABS = [['graphics', 'Graphics', 'star'], ['sound', 'Sound', 'sound'], ['keys', 'Controls', 'go'], ['help', 'Accessibility', 'q']];
export const OPTS = {
  // ---- graphics
  quality: { tab: 'graphics', g: 'Display', l: 'Quality', t: 'cyc', c: ['auto', 'low', 'medium', 'high', 'ultra'], n: ['Auto', 'Quick', 'Medium', 'High', '4K Ultra'], d: 'Sets every graphics choice below together. Auto watches the frame rate and steps up only when there is room.' },
  res: { tab: 'graphics', g: 'Display', l: 'Resolution', t: 'cyc', c: [.5, .6, .7, .8, .9, 1], n: ['50%', '60%', '70%', '80%', '90%', '100%'], d: 'How many pixels the picture is drawn with, before it is fitted to your screen.' },
  autoRes: { tab: 'graphics', g: 'Display', l: 'Automatic resolution', t: 'tog', d: 'Draws a little smaller when frames run long, and sharper again when there is room.' },
  cap: { tab: 'graphics', g: 'Display', l: 'Frame rate limit', t: 'cyc', c: [0, 60, 30], n: ['Match the screen', '60', '30'], d: 'A lower limit keeps a laptop or phone cooler and its battery longer.' },
  askGfx: { tab: 'graphics', g: 'Display', l: 'Ask about graphics at start', t: 'tog', d: 'Shows the choice of Quick, Medium, High, 4K Ultra or Auto each time the game opens.' },
  fps: { tab: 'graphics', g: 'Display', l: 'Show frame rate', t: 'tog', d: 'A small counter in the corner while you play.' },
  fullscreen: { tab: 'graphics', g: 'Display', l: 'Full screen', t: 'act', d: 'Fill the whole screen. Some phones do not allow it.' },
  aa: { tab: 'graphics', g: 'Detail', l: 'Smoothing of edges', t: 'cyc', c: ['auto', 'off', 'fxaa', 'msaa'], n: ['Auto', 'Off', 'Fast', 'Sharp'], d: 'Takes the stair steps off edges. Sharp costs the most.' },
  aniso: { tab: 'graphics', g: 'Detail', l: 'Texture sharpness at angles', t: 'cyc', c: [1, 4, 8, 16], n: ['Low', 'Medium', 'High', 'Highest'], d: 'Keeps the ground, bark and amber crisp when seen side on.' },
  fur: { tab: 'graphics', g: 'Detail', l: 'Fur detail', t: 'cyc', c: ['auto', 0, 3, 6, 9, 12], n: ['Auto', 'Felt only', 'Short', 'Medium', 'Long', 'Longest'], d: 'How many layers of fur Sable, Bib and Quill have.' },
  view: { tab: 'graphics', g: 'Detail', l: 'View distance', t: 'cyc', c: [.5, .75, 1, 1.3], n: ['Near', 'Middle', 'Far', 'Farthest'], d: 'How many trees, rocks and roots stand in the distance. Changes the next place you enter, or now from the pause menu.' },
  foliage: { tab: 'graphics', g: 'Detail', l: 'Grass and leaves', t: 'cyc', c: [.4, .7, 1, 1.3], n: ['Sparse', 'Some', 'Full', 'Lush'], d: 'How thick the grass and the leaves on the trees are.' },
  shadows: { tab: 'graphics', g: 'Light and effects', l: 'Shadows', t: 'tog', d: 'Sun shadows from Sable, the pests and the machines. Quick has none.' },
  lamps: { tab: 'graphics', g: 'Light and effects', l: 'Lantern light', t: 'tog', d: 'Lanterns light the bark, crates and roots around them.' },
  refl: { tab: 'graphics', g: 'Light and effects', l: 'Reflections', t: 'bar', a: 0, b: 1, d: 'How much each place shows in the amber, the metal and the wet ground.' },
  bloom: { tab: 'graphics', g: 'Light and effects', l: 'Glow', t: 'bar', a: 0, b: 1.5, n2: 6, d: 'The soft glow around the seed, the hearts and the lanterns.' },
  haze: { tab: 'graphics', g: 'Light and effects', l: 'Mist and light shafts', t: 'bar', a: 0, b: 1, d: 'Mist between near and far, and sunbeams where there is a gap for them.' },
  sparks: { tab: 'graphics', g: 'Light and effects', l: 'Sparks and smoke', t: 'cyc', c: [.35, .7, 1], n: ['Few', 'Some', 'All'], d: 'How many sparks, crumbs and puffs fly when things break.' },
  motes: { tab: 'graphics', g: 'Light and effects', l: 'Weather', t: 'bar', a: 0, b: 1, d: 'Pollen, dust, snowy fluff and petals in the air.' },
  bright: { tab: 'graphics', g: 'Picture', l: 'Brightness', t: 'bar', a: .6, b: 1.4, d: 'The middle is how it was made to look.' },
  contrast: { tab: 'graphics', g: 'Picture', l: 'Contrast', t: 'bar', a: .7, b: 1.3, d: 'The difference between light and dark.' },
  sat: { tab: 'graphics', g: 'Picture', l: 'Color strength', t: 'bar', a: 0, b: 1.4, n2: 14, d: 'From gray to rich color.' },
  cvd: { tab: 'graphics', g: 'Comfort', l: 'Color vision help', t: 'cyc', c: ['off', 'rg', 'by'], n: ['Off', 'Red and green', 'Blue and yellow'], d: 'Moves colors you may find hard to tell apart toward ones you can.' },
  hivis: { tab: 'graphics', g: 'Comfort', l: 'High visibility', t: 'tog', d: 'Sets the scenery further back so Sable, the pests, the shots and the pickups stand out.' },
  dim: { tab: 'graphics', g: 'Comfort', l: 'Soften the scenery behind the shots', t: 'bar', a: 0, b: 1, d: 'Darkens the backdrop a little while you play.' },
  shake: { tab: 'graphics', g: 'Comfort', l: 'Screen shake', t: 'bar', a: 0, b: 1, d: 'How much the picture jumps when something big lands.' },
  flash: { tab: 'graphics', g: 'Comfort', l: 'Flashes', t: 'bar', a: 0, b: 1, d: 'Turn this down to soften bright flashes. None flash faster than three times a second.' },
  // ---- sound
  master: { tab: 'sound', g: 'Volume', l: 'Everything', t: 'bar', a: 0, b: 1 },
  music: { tab: 'sound', g: 'Volume', l: 'Music', t: 'bar', a: 0, b: 1 },
  effects: { tab: 'sound', g: 'Volume', l: 'Effects', t: 'bar', a: 0, b: 1, d: 'Shots, bites, breaking amber, pests and machines.' },
  ambience: { tab: 'sound', g: 'Volume', l: 'Background', t: 'bar', a: 0, b: 1, d: 'Wind in the grove, drips, creaks and the hum of the root core.' },
  voices: { tab: 'sound', g: 'Volume', l: 'Voices', t: 'bar', a: 0, b: 1 },
  menus: { tab: 'sound', g: 'Volume', l: 'Menu sounds', t: 'bar', a: 0, b: 1 },
  warnings: { tab: 'sound', g: 'Volume', l: 'Warnings', t: 'bar', a: 0, b: 1, d: 'The sounds that come before an attack. Keep these up.' },
  hum: { tab: 'sound', g: 'Volume', l: 'Seed hum', t: 'bar', a: 0, b: 1, d: 'The hum that rises as the seed charges.' },
  mute: { tab: 'sound', g: 'Muting', l: 'Mute everything', t: 'tog' },
  bgMute: { tab: 'sound', g: 'Muting', l: 'Mute when in the background', t: 'tog', d: 'Goes quiet when you switch to another window or app.' },
  track: { tab: 'sound', g: 'Music', l: 'Soundtrack', t: 'cyc', c: ['new', 'classic'], n: ['New', 'Classic'], d: 'New is the orchard band. Classic is the first version\'s drones and harp.' },
  follow: { tab: 'sound', g: 'Music', l: 'Music follows the action', t: 'tog', d: 'Drums and strings come in as the danger grows.' },
  pauseMusic: { tab: 'sound', g: 'Music', l: 'Music while paused', t: 'tog' },
  mono: { tab: 'sound', g: 'Output', l: 'Mono', t: 'tog', d: 'Both ears hear everything. Good for one earbud.' },
  balance: { tab: 'sound', g: 'Output', l: 'Left and right balance', t: 'bar', a: -1, b: 1 },
  width: { tab: 'sound', g: 'Output', l: 'Stereo width', t: 'bar', a: 0, b: 1.5, n2: 6, d: 'How far left and right sounds move with what makes them.' },
  night: { tab: 'sound', g: 'Output', l: 'Night mode', t: 'tog', d: 'Evens out loud and quiet so nothing wakes the house.' },
  bass: { tab: 'sound', g: 'Output', l: 'Bass', t: 'bar', a: -1, b: 1 },
  treble: { tab: 'sound', g: 'Output', l: 'Treble', t: 'bar', a: -1, b: 1 },
  subs: { tab: 'sound', g: 'Words and cues', l: 'Subtitles', t: 'tog' },
  captions: { tab: 'sound', g: 'Words and cues', l: 'Sound captions', t: 'tog', d: 'Writes important sounds on screen: steam coming, a slab about to fall, a boss waking.' },
  cues: { tab: 'sound', g: 'Words and cues', l: 'On-screen cues for warnings', t: 'tog', d: 'A mark at the edge of the screen on the side a warning came from.' },
  alarm: { tab: 'sound', g: 'Words and cues', l: 'Last blossom alarm', t: 'tog', d: 'A soft chime now and then when you are down to one blossom.' },
  // ---- controls (keys are listed by the menu itself)
  drag: { tab: 'keys', g: 'Touch', l: 'Touch steering', t: 'cyc', c: [0, 1], n: ['Thumb stick', 'Drag anywhere'] },
  sens: { tab: 'keys', g: 'Touch', l: 'Touch speed', t: 'bar', a: .5, b: 2 },
  dead: { tab: 'keys', g: 'Controller', l: 'Stick dead zone', t: 'bar', a: .05, b: .4, n2: 7, d: 'How far the stick moves before Sable does.' },
  rumble: { tab: 'keys', g: 'Controller', l: 'Rumble', t: 'bar', a: 0, b: 1, d: 'Off at the left.' },
  prompts: { tab: 'keys', g: 'Controller', l: 'Button names', t: 'cyc', c: ['auto', 'xbox', 'ps'], n: ['Auto', 'A B X Y', '✕ ○ □ △'], d: 'Pick by hand if the names shown do not match your controller.' },
  // ---- accessibility and help
  auto: { tab: 'help', g: 'Playing', l: 'Touch fires by itself', t: 'tog' },
  hold: { tab: 'help', g: 'Playing', l: 'Fire button', t: 'cyc', c: [0, 1], n: ['Hold', 'Tap on, tap off'] },
  oneHand: { tab: 'help', g: 'Playing', l: 'Always firing', t: 'tog', d: 'Play with one hand: only move and launch.' },
  speed: { tab: 'help', g: 'Playing', l: 'Game speed', t: 'bar', a: .5, b: 1, n2: 5, d: 'Slower is fine. Bites still count.' },
  aim: { tab: 'help', g: 'Playing', l: 'Show where the seed will land', t: 'tog' },
  map: { tab: 'help', g: 'Seeing', l: 'Map along the top', t: 'tog' },
  core: { tab: 'help', g: 'Seeing', l: 'Show my hit area', t: 'tog' },
  safe: { tab: 'help', g: 'Seeing', l: 'Shot colors', t: 'cyc', c: [0, 1], n: ['Ember', 'High contrast'], d: 'Every kind also has its own shape.' },
  textSize: { tab: 'help', g: 'Seeing', l: 'Text size', t: 'cyc', c: [1, 1.15, 1.3], n: ['Normal', 'Large', 'Larger'] },
  motion: { tab: 'help', g: 'Seeing', l: 'Reduce motion', t: 'tog', d: 'Calmer camera, quicker menus and less swaying.' },
  hints: { tab: 'help', g: 'Words', l: 'Hints from Hob', t: 'tog' },
  subSize: { tab: 'help', g: 'Words', l: 'Subtitle size', t: 'cyc', c: [1, 1.25, 1.5], n: ['Normal', 'Large', 'Huge'] },
};
export const yesno = v => yn[v ? 1 : 0];
export function stepOpt(s, k, d) { const o = OPTS[k]; if (!o) return; if (o.t === 'tog') s[k] = s[k] ? 0 : 1; else if (o.t === 'cyc') { const i = o.c.indexOf(s[k]); s[k] = o.c[((i < 0 ? 0 : i) + d + o.c.length) % o.c.length]; } else if (o.t === 'bar') { const n = o.n2 || 10; s[k] = Math.max(o.a, Math.min(o.b, Math.round((s[k] + d * (o.b - o.a) / n) * 1000) / 1000)); } }
export function showOpt(s, k) { const o = OPTS[k]; if (o.t === 'tog') return yesno(s[k]); if (o.t === 'cyc') { const i = o.c.indexOf(s[k]); return o.n[i < 0 ? 0 : i]; } return null; }
export const GRAPHICS = Object.keys(OPTS).filter(k => OPTS[k].tab === 'graphics' && OPTS[k].t !== 'act'), SOUND = Object.keys(OPTS).filter(k => OPTS[k].tab === 'sound');
// what each quality preset sets; changing one of these by hand shows Custom
export const PRESET = { low: { res: .8, aa: 'fxaa', aniso: 4, fur: 0, view: .5, foliage: .4, shadows: 0, sparks: .35, bloom: .7 }, medium: { res: 1, aa: 'fxaa', aniso: 8, fur: 6, view: .75, foliage: .7, shadows: 1, sparks: .7, bloom: 1 }, high: { res: 1, aa: 'msaa', aniso: 8, fur: 9, view: 1, foliage: 1, shadows: 1, sparks: 1, bloom: 1 }, ultra: { res: 1, aa: 'msaa', aniso: 16, fur: 12, view: 1.3, foliage: 1.3, shadows: 1, sparks: 1, bloom: 1.1 } };
