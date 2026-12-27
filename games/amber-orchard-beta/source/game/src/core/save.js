// Three save slots, autosave and a backup copy. The Beta keeps its own saves (amberorchardbeta.*), and on its
// first start copies in progress from the first version, leaving that save as it was. Produced by Jack Orville Rose Jr
import { GOALS, BOSS } from '../data/tables.js';
const VERSION = 1; const PFX = 'amberorchardbeta.', OLD = 'amberorchard.'; const app = globalThis.amberorchard; const mem = {};
const read = async n => { try { if (app) return await app.load(n); const s = localStorage.getItem(PFX + n) ?? null; if (s) return JSON.parse(s); const b = localStorage.getItem(PFX + n + '.bak'); return b ? JSON.parse(b) : null; } catch { try { return JSON.parse(localStorage.getItem(PFX + n + '.bak')); } catch { return mem[n] || null; } } };
const write = async (n, d) => { mem[n] = d; try { if (app) return await app.save(n, d); const k = PFX + n, old = localStorage.getItem(k); if (old) localStorage.setItem(k + '.bak', old); localStorage.setItem(k, JSON.stringify(d)); return true; } catch { return false; } };
export const freshStats = () => ({ walls: 0, kills: 0, clean: 0, long: 0, bestRow: 0, bestMult: 1, bestSkewer: 0, eaten: 0, graze: 0, catches: 0, borrowed: 0, moonWalls: 0, hits: 0, misses: 0, seeds: 0, secret: {}, boss: {}, perfectZones: 0, coopBoss: 0, oneCredit: 0, finish: {}, rush: 0, attack: 0, loop: 0, best: 0, time: 0, runs: 0 });
export const freshSlot = () => ({ v: VERSION, made: Date.now(), at: Date.now(), stats: freshStats(), goals: [], zones: ['grove'], check: null, load: { mode: 'story', diff: 'normal', weapon: 'dust', charm: 'none', players: 1, zone: 'grove' }, seenIntro: false, done: false });
function carry() { // first start of the Beta: bring the old progress in, once, without touching it
  try { if (app || localStorage.getItem(PFX + 'carried')) return; for (const n of ['settings', 'slot1', 'slot2', 'slot3', 'autosave']) { const o = localStorage.getItem(OLD + n); if (o && !localStorage.getItem(PFX + n)) localStorage.setItem(PFX + n, o); } localStorage.setItem(PFX + 'carried', '1'); } catch {} }
export const SET0 = { v: VERSION, quality: 'auto', music: .8, effects: .85, voices: 1, menus: .7, shake: 1, flash: 1, safe: 0, core: 1, subs: 1, subSize: 1, auto: 0, drag: 0, aim: 1, map: 1, hints: 1, speed: 1, bright: 1, dim: 1, sens: 1.25, hold: 0, oneHand: 0, display: 'full', uncap: 0, keys: null, pad: null, slot: 0, fps: 0, scores: { story: [], endless: [], rush: [], attack: [] }, name: 'SBL',
  // added in the Beta
  res: 1, autoRes: 1, askGfx: 1, cap: 0, aa: 'auto', aniso: 8, fur: 'auto', view: 1, foliage: 1, shadows: 1, lamps: 1, refl: 1, bloom: 1, haze: 1, sparks: 1, motes: 1, contrast: 1, sat: 1, cvd: 'off', hivis: 0,
  master: 1, ambience: .7, warnings: 1, hum: .8, mute: 0, bgMute: 1, track: 'new', follow: 1, pauseMusic: 1, mono: 0, balance: 0, width: 1, night: 0, bass: 0, treble: 0, captions: 0, cues: 0, alarm: 1,
  dead: .18, rumble: 1, prompts: 'auto', motion: 0, textSize: 1 };
function up(d, base) { if (!d) return base(); const b = base(); for (const k in b) if (d[k] === undefined) d[k] = b[k]; if (d.stats) { const s = freshStats(); for (const k in s) if (d.stats[k] === undefined) d.stats[k] = s[k]; } d.v = VERSION; return d; }
export class Save {
  async load() { carry(); this.set = up(await read('settings'), () => structuredClone(SET0)); this.slots = await Promise.all([0, 1, 2].map(i => read('slot' + (i + 1)))); this.slots = this.slots.map(s => s && up(s, freshSlot)); if (!this.slots[this.set.slot]) this.slots[this.set.slot] = null; return this; }
  get slot() { return this.slots[this.set.slot] ||= freshSlot(); }
  async put() { this.slot.at = Date.now(); await write('slot' + (this.set.slot + 1), this.slot); await write('autosave', this.slot); }
  async putSet() { await write('settings', this.set); } async wipe(i) { this.slots[i] = null; await write('slot' + (i + 1), null); }
  merge(st, extra = {}) { const S = this.slot.stats; for (const k of ['walls', 'kills', 'clean', 'long', 'eaten', 'graze', 'catches', 'borrowed', 'moonWalls', 'hits', 'misses', 'seeds', 'perfectZones', 'coopBoss']) { S[k] += (st[k] || 0) - (st['_' + k] || 0); st['_' + k] = st[k] || 0; } for (const k of ['bestMult', 'bestRow', 'bestSkewer']) S[k] = Math.max(S[k], st[k] || 0); Object.assign(S.secret, st.secret); for (const k in st.boss) { S.boss[k] = (S.boss[k] || 0) + st.boss[k] - ((st._boss ||= {})[k] || 0); st._boss[k] = st.boss[k]; } for (const k in extra) if (typeof extra[k] === 'function') S[k] = extra[k](S[k]); const got = []; for (const g of GOALS) if (!this.slot.goals.includes(g[0]) && g[3](S)) { this.slot.goals.push(g[0]); got.push(g); } return got; }
  unlock(z) { if (z && !this.slot.zones.includes(z)) this.slot.zones.push(z); }
  has(z) { return !z || this.slot.stats.boss[BOSS[z]] > 0; }
  rank(mode, s) { const L = this.set.scores[mode] ||= []; return s > 0 ? L.filter(x => (mode === 'rush' ? x.t < s : x.s >= s)).length : 99; }
  score(mode, e) { const L = this.set.scores[mode] ||= []; L.push(e); L.sort((a, b) => mode === 'rush' ? a.t - b.t : b.s - a.s); L.length = Math.min(L.length, 10); this.putSet(); }
}
