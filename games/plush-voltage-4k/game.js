'use strict';
/* PLUSH VOLTAGE - a 4K plush maze shooter. All art is pre-rendered or drawn in code; all sound is synthesised. */
const W = 3840, H = 2160;
const MZ = { x0: 80, y0: 90, x1: 3760, y1: 1965 };
const CW = (MZ.x1 - MZ.x0) / 5, CH = (MZ.y1 - MZ.y0) / 3;
const MIDX = (MZ.x0 + MZ.x1) / 2, MIDY = (MZ.y0 + MZ.y1) / 2;
const WT = 44, WALLH = 40;
const SPR = 320, SCALE = 0.92, FEETX = 160, FEETY = 240, ELEV = 42 * Math.PI / 180, PPU = SPR / 2.9 * SCALE;
const HERO_SPEED = 470, HERO_BOLT = 2400, HERO_R = 40, ENEMY_R = 42;
const DT = 1 / 120;

const SPECIES = [
  { id: 'duck', name: 'Ducks', c: '#ffd23a' }, { id: 'fox', name: 'Foxes', c: '#ff8a2a' },
  { id: 'bunny', name: 'Bunnies', c: '#f4f1ea' }, { id: 'frog', name: 'Frogs', c: '#6fe8b8' },
  { id: 'pig', name: 'Piglets', c: '#ff94ac' }, { id: 'turtle', name: 'Turtles', c: '#45c46e' },
  { id: 'cat', name: 'Kittens', c: '#ffc08a' }, { id: 'elephant', name: 'Elephants', c: '#bb86f2' },
];
// bonus life every N points (0 = never), chaser 0 none / 1 rebounding / 2 unstoppable, do the plushies shoot
const GAMES = [
  [1000, 0, true], [1000, 1, true], [1000, 2, true], [2000, 0, true], [2000, 1, true], [2000, 2, true],
  [0, 0, true], [0, 1, true], [0, 2, true], [1000, 2, false], [1000, 1, false], [1000, 0, false],
].map(([bonus, chaser, shoot], i) => ({ n: i + 1, bonus, chaser, shoot }));
// screen directions 0=E,1=SE,2=S ... 7=NE ; FACE = matching model yaw used by the renderer
const DIRS = [...Array(8)].map((_, i) => [Math.cos(i * Math.PI / 4), Math.sin(i * Math.PI / 4)]);
const FACE = [90, 45, 0, -45, -90, -135, 180, 135].map(a => a * Math.PI / 180);

const $ = s => document.querySelector(s);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const hyp = Math.hypot;
const VOICE = ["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VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7UsShg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV", "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYwLjE2LjEwMQAAAAAAAAAAAAAA//tQwAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAuAAAmXQAKChAQFRUbGyAgJiYmKyswMDY2OztBQUZGRkxMUVFXV1xcYmJnZ2dsbHJyd3d9fYKCiIiIjY2Tk5iYnZ2jo6OoqK6us7O5ub6+xMTEycnOztTU2dnf3+Tk5Orq7+/19fr6//8AAAAATGF2YzYwLjMxAAAAAAAAAAAAAAAAJAaFAAAAAAAAJl37mCyAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP/7UMQAAAV0AwlUEYAB/6MnAzCwAGA1YABiUlGH4IBhMQOL0Yf2l31vD+Tv/o1LOco6pxz/8v4fyZd9b2//lPDDjswaaC5FQhbxalMICo9UOLWHUZsvH+F48AOgJm4+DrcRQyAfT5wdZ/MyUHodX9DrN7NzdxKG5FjY3NPvTPskejE6bGo7eJqt5pVmjNiJJOyamv/7DjKYyuKiTVSEVD08fN3W/p97373pHrER4RN+lZqcKOOAyMBVYaWd///8JLVt6v+7T1+PNWLV6sCgB/H/+1LEB4AMaPdruPWAEXUcaquYkABiua8qIG40RnVNKQFQP4Uh5ufNwUANXhh9awGxtHNPJ90aS8tJhwbHbD739Py44bmq9srjZftzhnv/r6+Ze989tuIm+9sScrp1HZWn3DoTHB9f/+cUGkAAAAQDE1QB7jOEK4TVqkEESZQmaNkoSwGhsiAcMkDMHmDVrFOyaWWls8ciTabPzcyWZGAUD8gEiI1yyo+utPsVHPD+FT84beQu/e/7n+S5QVsPI5NJNCn8WDyFjRUjSLSKR3EIFP/7UsQFAAsA92unjPNRhJ0raZQWYmSchCjFcNAkAdCkDkFgNA6E5AXUCG/a1yrX7ypHarsKcxQz71zP+HOqaiSWKo0ZjTSId/LL1N+ndz//zjpR0n2AWUEkmC7cCDiGvcESDkA+ABBBJw8VTTgEEy1hkaATLBEiS5w4SGvslDA4FbdTCOvvLq8SciRR6vcIyXnsXJgOvB5FiTmZ16mylGLJo2hmzurodzTf9KXZlYRldGWqrZTCDpCYqUFQyGv/i5ij6w0qABoUElJXiuonBaTT//tSxAYAC+zZY1WEABFyGaznMIAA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FyfIOmXyJpE+V1FZ0Sr/D5efTedEs7/9NUxBTUUz//tSxHaACnTtcfTygBJPIql/I0AALjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVX/+1LEYIPAAAGkHAAAIAAANIAAAARVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVf/7UsShg8AAAaQAAAAgAAA0gAAABFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//tSxKGDwAABpAAAACAAADSAAAAEVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVU="];
// ------------------------------------------------------------------ show effects
// Everything here is picture and sound only. It uses Math.random, so it never changes how the mazes play.
const vr = (a, b) => a + Math.random() * (b - a);
const FXS = { flashes: [], rings: [], motes: [], screen: 0, screenCol: '#ffffff', punch: 0, clearT: 0, sayT: .4, scoreT: 0, lite: 0 };
const lightCache = {};
function lightDot(col) {  // soft pool of light, brightest in the middle
  return lightCache[col] || (lightCache[col] = radial(256, [[0, rgba(col, 1)], [.18, rgba(col, .78)], [.45, rgba(col, .34)], [.75, rgba(col, .09)], [1, rgba(col, 0)]]));
}
const LS = 8;  // the maze lighting is drawn small and stretched: cheap, and naturally soft

function fxEnterMaze() {
  Object.assign(FXS, { flashes: [], rings: [], punch: 0, screen: 0, clearT: 0, sayT: .25 });
  G.enemies.forEach((e, i) => { e.dropAt = .04 + (i % 5) * .075; e.landed = false; e.say = 0; });
}

function fxBake(g) {  // night over the floor and the light the live wires throw: neither moves, so both are painted into the maze once
  const L = canvas(W / LS, H / LS), M = canvas(W / LS, H / LS), l = L.getContext('2d'), m = M.getContext('2d');
  l.setTransform(1 / LS, 0, 0, 1 / LS, 0, 0); l.globalCompositeOperation = 'lighter';
  const blue = lightDot('#2f6dff'), violet = lightDot('#8a4dff');
  G.maze.walls.forEach((w, i) => {
    const horiz = w.w > w.h, len = horiz ? w.w : w.h;
    for (let d = 0; d <= len; d += 150) {
      const x = horiz ? w.x + d : w.x + w.w / 2, y = horiz ? w.y + w.h / 2 : w.y + d;
      l.globalAlpha = .2; l.drawImage(i % 3 === 2 ? violet : blue, x - 270, y - 230, 540, 460);
    }
  });
  m.fillStyle = '#948cc0'; m.fillRect(0, 0, M.width, M.height);
  m.globalCompositeOperation = 'lighter'; m.drawImage(L, 0, 0); m.drawImage(L, 0, 0);
  g.save();
  g.globalCompositeOperation = 'multiply'; g.drawImage(M, 0, 0, W, H);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = .2; g.drawImage(L, 0, 0, W, H);
  g.restore();
  fxWireGlow(g);
}

function fxWireGlow(g) {  // the broad halo of each live wire holds still; only the thin bolts in it jump about
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
  for (const w of G.wallArt) {
    g.beginPath(); g.moveTo(w.a[0], w.a[1]); g.lineTo(w.b[0], w.b[1]);
    g.strokeStyle = 'rgba(70,120,255,.085)'; g.lineWidth = 80; g.stroke();
    g.strokeStyle = 'rgba(60,140,255,.17)'; g.lineWidth = 34; g.stroke();
  }
  g.restore();
}

function fxLight(g) {  // pools of light on the floor round whatever glows, each only as big as it needs to be
  if (FXS.lite > 1) return;
  g.save(); g.globalCompositeOperation = 'lighter';
  const pool = (col, x, y, rx, ry, a) => { g.globalAlpha = clamp(a, 0, 1); g.drawImage(lightDot(col), x - rx, y - ry, rx * 2, ry * 2); };
  const h = G.hero;
  if (h && !h.dead) pool('#ffb45e', h.x, h.y - 30, 400, 290, .3);
  if (h && h.dead) pool('#aee4ff', h.x, h.y - 60, 640, 470, .6 * (1 - h.deadT / 2.4));
  for (const e of G.enemies) pool(SPECIES[G.wave].c, e.x, e.y - 10, 180, 115, .2);
  for (const b of G.bolts) pool(b.color, b.x, b.y, 270, 190, .36);
  for (const f of FXS.flashes) pool(f.c, f.x, f.y, f.r * .75, f.r * .55, .55 * (1 - f.t / f.dur));
  const c = G.chaser;
  if (c && c.state === 'hunt') {  // the Gobbler's headlight
    const a = c.dir * Math.PI / 4;
    for (let i = 1; i <= 4; i++) pool('#fff0b0', c.x + Math.cos(a) * i * 180, c.y + Math.sin(a) * i * 180, 80 + i * 55, 60 + i * 40, .34 - i * .045);
    pool('#ff5030', c.x, c.y, 320, 230, .3 + .18 * Math.sin(G.t * 9));
  }
  if (c && c.state === 'warn') pool('#ff4020', c.x, c.y, 560, 420, .34 + .26 * Math.sin(G.t * 16));
  g.restore();
}

function fxPosts(g) {  // the brass posts crackle: a breathing orb on every one
  if (FXS.lite > 1) return;
  const hot = glow('#9fe0ff');
  g.save(); g.globalCompositeOperation = 'lighter';
  G.wallArt.forEach((art, i) => [art.a, art.b].forEach(([x, y], j) => {
    const p = Math.sin(G.t * 5 + i * 1.7 + j * 3.1), r = 34 + 12 * p + (Math.random() < .03 ? 34 : 0);
    g.drawImage(hot, x - r, y - r, r * 2, r * 2);
  }));
  g.restore();
}

function fxMotes(g) {  // dust drifting through the lamp light
  if (FXS.lite) return;
  if (!FXS.motes.length) for (let i = 0; i < 90; i++) FXS.motes.push({ x: vr(0, W), y: vr(0, H), r: vr(5, 16), vx: vr(-14, 14), vy: vr(-22, -4), p: vr(0, 7) });
  const dot = glow('#ffe2ad');
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const m of FXS.motes) {
    const x = (((m.x + m.vx * G.t + Math.sin(G.t * .7 + m.p) * 30) % W) + W) % W, y = (((m.y + m.vy * G.t) % H) + H) % H;
    g.globalAlpha = .2 + .2 * Math.sin(G.t * 1.9 + m.p); g.drawImage(dot, x - m.r, y - m.r, m.r * 2, m.r * 2);
  }
  g.restore();
}

function fxRings(g) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const r of FXS.rings) {
    const k = r.t / r.dur, q = 40 + r.r * (1 - Math.pow(1 - k, 3));
    g.globalAlpha = (1 - k) * .9; g.strokeStyle = r.c; g.lineWidth = 34 * (1 - k) + 3; g.beginPath(); g.ellipse(r.x, r.y, q, q * .55, 0, 0, 7); g.stroke();
    g.globalAlpha = (1 - k) * .7; g.strokeStyle = '#fff'; g.lineWidth = 6 * (1 - k) + 1; g.stroke();
  }
  for (const f of FXS.flashes) {
    const k = f.t / f.dur, q = f.r * .3 * (1 - k * .4);
    g.globalAlpha = 1 - k; g.drawImage(glow(f.c), f.x - q, f.y - q, q * 2, q * 2);
  }
  g.restore();
}

// ---- moments
function fxPop(x, y, color) {
  FXS.flashes.push({ x, y: y - 90, r: 640, c: color, t: 0, dur: .45 });
  FXS.rings.push({ x, y: y - 40, r: 330, c: color, t: 0, dur: .5 });
  FXS.punch = 1;
  for (let i = 0; i < 26; i++) G.parts.push({ k: 'conf', c: ['#ff5d7a', '#ffd23a', '#5ff0b0', '#62c8ff', '#c79bff', color][i % 6], x, y, z: vr(60, 160), vx: vr(-620, 620), vy: vr(-380, 380), vz: vr(350, 1100), s: vr(12, 24), t: 0, life: vr(.9, 1.7), rot: vr(0, 7), vr: vr(-11, 11) });
}
function fxMuzzle(x, y, color) { FXS.flashes.push({ x, y, r: 360, c: color, t: 0, dur: .13 }); }
function fxWallHit(b) {
  FXS.flashes.push({ x: b.x, y: b.y - 60, r: 300, c: b.color, t: 0, dur: .2 });
  if (!G.layer || G.layerFor !== G.wallArt) return;
  const g = G.layer.getContext('2d');  // a scorch mark that stays
  g.save(); g.globalAlpha = .14; g.drawImage(SHADOW, b.x - 28, b.y - 44, 56, 36); g.restore();
}
function fxZap(h) { FXS.screen = .3; FXS.screenCol = '#cfeeff'; FXS.punch = 1.6; FXS.flashes.push({ x: h.x, y: h.y - 90, r: 760, c: '#9fe6ff', t: 0, dur: .6 }); }
function fxZapArcs(g) {  // lightning leaps from the nearest posts into the teddy
  const h = G.hero;
  if (!h || !h.dead || h.deadT > .9) return;
  const posts = G.wallArt.flatMap(a => [a.a, a.b]).sort((p, q) => hyp(p[0] - h.x, p[1] - h.y) - hyp(q[0] - h.x, q[1] - h.y)).slice(0, 4);
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
  for (const [px, py] of posts) {
    g.beginPath(); g.moveTo(px, py);
    for (let i = 1; i < 9; i++) g.lineTo(lerp(px, h.x, i / 9) + vr(-46, 46), lerp(py, h.y - 100, i / 9) + vr(-46, 46));
    g.lineTo(h.x, h.y - 100);
    g.globalAlpha = 1 - h.deadT / .9; g.strokeStyle = 'rgba(90,180,255,.45)'; g.lineWidth = 26; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 6; g.stroke();
  }
  g.restore();
}
function fxClear() {
  FXS.clearT = 2.2;
  for (let i = 0; i < 160; i++) G.parts.push({ k: 'conf', c: ['#ff5d7a', '#ffd23a', '#5ff0b0', '#62c8ff', '#c79bff', '#fff'][i % 6], x: vr(MZ.x0, MZ.x1), y: vr(MZ.y0 + 300, MZ.y1), z: vr(700, 1700), vx: vr(-90, 90), vy: vr(-40, 40), vz: vr(-60, 180), s: vr(16, 30), t: 0, life: vr(1.7, 2.6), rot: vr(0, 7), vr: vr(-7, 7) });
}
function fxBanner(g) {
  if (FXS.clearT <= 0) return;
  const t = 2.2 - FXS.clearT, k = Math.min(1, t / .22), s = k < 1 ? 1.5 - .5 * k : 1;
  g.save(); g.globalAlpha = Math.min(1, FXS.clearT * 2.5) * k; g.translate(MIDX, 330); g.scale(s, s);
  g.fillStyle = 'rgba(26,14,52,.9)'; g.fillRect(-640, -118, 1280, 236); g.strokeStyle = '#ffd36b'; g.lineWidth = 12; g.strokeRect(-640, -118, 1280, 236);
  label(g, 'MAZE CLEAR!', 0, -22, 132, '#ffd36b'); label(g, 'NOW GET OUT', 0, 78, 56, '#9fe6ff');
  g.restore();
}

// stuffing that comes to rest stays on the floor until the maze is left behind
function fxSettle(p) {
  if (!G.layer || G.layerFor !== G.wallArt || hitsWall(G.maze.walls, p.x, p.y, 16)) return;
  const g = G.layer.getContext('2d');
  g.save(); g.globalAlpha = .5; g.translate(p.x, p.y); g.rotate(p.rot);
  if (p.k === 'tuft') { g.strokeStyle = p.c; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(p.s, 0); g.stroke(); }
  else { g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); }
  g.restore();
}

function fxUpdate(dt) {
  for (const f of FXS.flashes) f.t += dt;
  FXS.flashes = FXS.flashes.filter(f => f.t < f.dur);
  for (const r of FXS.rings) r.t += dt;
  FXS.rings = FXS.rings.filter(r => r.t < r.dur);
  FXS.screen = Math.max(0, FXS.screen - dt * 2.2);
  FXS.punch *= Math.pow(.002, dt);
  FXS.clearT -= dt;
  for (const e of G.enemies) {
    if (e.say > 0) e.say -= dt;
    if (!e.landed && G.roomT > e.dropAt + .34) {  // thump
      e.landed = true;
      for (let i = 0; i < 7; i++) G.parts.push({ k: 'puff', x: e.x + vr(-60, 60), y: e.y + vr(-8, 16), z: vr(0, 14), vx: vr(-240, 240), vy: vr(-90, 90), vz: vr(0, 70), s: vr(16, 34), t: 0, life: .42, rot: 0, vr: 0, faint: true });
    }
  }
  const c = G.chaser;
  if (c && c.state === 'hunt' && Math.random() < .55) {  // dust swirling into the nozzle
    const a = c.dir * Math.PI / 4 + vr(-.8, .8), d = vr(160, 340), life = .32;
    G.parts.push({ k: 'spark', c: '#d9c9a8', x: c.x + Math.cos(a) * d, y: c.y + Math.sin(a) * d * .7, z: vr(10, 50), vx: -Math.cos(a) * d / life, vy: -Math.sin(a) * d * .7 / life, vz: 700, s: vr(3, 7), t: 0, life, rot: 0, vr: 0 });
  }
  fxQuack(dt);
}

// ---- the ducks
function fxQuack(dt) {
  if (SPECIES[G.wave].id !== 'duck') return;
  const h = G.hero;
  FXS.sayT -= dt;
  if (FXS.sayT > 0 || h.dead || G.safeT > 0) return;
  let best = null, bd = 1e9;
  for (const e of G.enemies) {
    if (e.stun > 0 || e.aim > 0 || !(e.mx || e.my)) continue;
    const dx = h.x - e.x, dy = h.y - e.y, d = hyp(dx, dy) || 1, toward = (e.mx * dx + e.my * dy) / (hyp(e.mx, e.my) * d);
    if (toward > .55 && d < 2200 && d < bd) { best = e; bd = d; }
  }
  if (!best) return;
  best.say = 1.7; FXS.sayT = vr(2.3, 3.6);
  Sound.grapes((best.x - MIDX) / (W / 2));
}
function fxBubbles(g) {
  for (const e of G.enemies) {
    if (!(e.say > 0)) continue;
    const text = 'GOT ANY GRAPES?', size = 58, k = Math.min(1, (1.7 - e.say) / .12);
    g.save(); g.font = `900 ${size}px "Arial Black", "Segoe UI Black", Impact, sans-serif`;
    const w = g.measureText(text).width + 70, h = 116, cx = clamp(e.x, w / 2 + 30, W - w / 2 - 30), top = Math.max(24, e.y - 390), tip = e.y - 195;
    g.globalAlpha = Math.min(1, e.say * 4); g.translate(cx, top + h); g.scale(.6 + .4 * k, .6 + .4 * k); g.translate(-cx, -(top + h));
    g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(cx - w / 2 + 12, top + 14, w, h);
    g.fillStyle = '#fffaf0'; g.strokeStyle = '#2a1650'; g.lineWidth = 9; g.lineJoin = 'miter';
    const tx = clamp(e.x, cx - w / 2 + 60, cx + w / 2 - 60);
    g.beginPath(); g.moveTo(cx - w / 2, top); g.lineTo(cx + w / 2, top); g.lineTo(cx + w / 2, top + h); g.lineTo(tx + 30, top + h);
    g.lineTo(e.x, Math.max(tip, top + h + 30)); g.lineTo(tx - 30, top + h); g.lineTo(cx - w / 2, top + h); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#2a1650'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, cx, top + h / 2 + 4);
    g.restore();
  }
}

// ---- toys that bounce, hop and drop in
function fxPose(e, moving, cycle) {
  const pose = { lift: 0, sx: 1, sy: 1, alpha: 1 };
  if (moving) { const a = e.anim * Math.PI * 2 / cycle; pose.lift = Math.abs(Math.sin(a)) * 12; pose.sy = 1 + Math.cos(a * 2) * .045; pose.sx = 2 - pose.sy; }  // a bouncy toy hop
  else { pose.sy = 1 + Math.sin(G.t * 3.1 + (e.dropAt || 0) * 40) * .014; }
  return pose;
}
function fxDrop(e, pose) {
  if (G.state !== 'play' || e.dropAt === undefined || G.roomT > e.dropAt + .6) return pose;
  const t = G.roomT - e.dropAt, p = clamp(t / .34, 0, 1);
  pose.lift = (1 - p * p) * 560; pose.alpha = clamp(t / .1, 0, 1);
  if (p >= 1) { const q = clamp((t - .34) / .26, 0, 1), squash = Math.sin(q * Math.PI) * (1 - q) * .42; pose.sy *= 1 - squash; pose.sx *= 1 + squash * .8; }
  else { pose.sy *= 1.08; pose.sx *= .94; }
  return pose;
}
function toySprite(g, img, col, row, x, y, scale, pose) {
  if (pose.alpha <= 0) return;
  const k = SCALE * scale;
  g.save(); g.globalAlpha *= pose.alpha; g.translate(x, y - pose.lift); g.scale(pose.sx, pose.sy);
  g.drawImage(img, col * SPR, row * SPR, SPR, SPR, -FEETX * k, -FEETY * k, SPR * k, SPR * k);
  g.restore();
}

// ---- the room itself
function fxRoomArt(g, maze, tint, salt) {  // rug, moonlight from a window, a few things left out
  let s = (salt * 7411 + 29) >>> 0; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mw = CW * 3, mh = CH * 1.55, mx = MIDX - mw / 2, my = MIDY - mh / 2, kind = salt % 4;
  g.save();
  g.strokeStyle = tint; g.lineWidth = 26; g.globalAlpha = .34; g.strokeRect(mx - 34, my - 34, mw + 68, mh + 68);
  g.globalAlpha = .2; g.lineWidth = 8; g.strokeRect(mx - 72, my - 72, mw + 144, mh + 144);
  for (let x = mx; x <= mx + mw; x += 62) { g.fillStyle = '#f7e7c6'; g.globalAlpha = .22; g.fillRect(x, my - 108, 10, 30); g.fillRect(x, my + mh + 78, 10, 30); }
  g.save(); g.beginPath(); g.rect(mx + 40, my + 40, mw - 80, mh - 80); g.clip();
  g.globalAlpha = .16; g.fillStyle = tint; g.strokeStyle = tint; g.lineWidth = 46;
  if (kind === 0) for (let i = 0; i < 7; i++) star(g, mx + mw * (i + .7) / 7.4, my + mh * (i % 2 ? .68 : .34), 130, tint);
  else if (kind === 1) for (let q = 90; q < 1100; q += 190) { g.beginPath(); g.ellipse(MIDX, MIDY, q * 1.5, q * .72, 0, 0, 7); g.stroke(); }
  else if (kind === 2) for (let x = mx - mh; x < mx + mw; x += 230) { g.beginPath(); g.moveTo(x, my + mh); g.lineTo(x + mh, my); g.stroke(); }
  else for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(mx + mw * ((i % 10) + .5) / 10 + (Math.floor(i / 10) % 2) * 60, my + mh * (Math.floor(i / 10) + .5) / 4, 52, 0, 7); g.fill(); }
  g.restore();
  // moonlight through a four-pane window
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = .085; g.fillStyle = '#86b4ff';
  const ox = salt % 2 ? 320 : 2500, lean = salt % 2 ? 330 : -330;
  for (let px = 0; px < 2; px++) for (let py = 0; py < 2; py++) {
    const x = ox + px * 470 + py * lean, y = 190 + py * 640;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 420, y); g.lineTo(x + 420 + lean, y + 590); g.lineTo(x + lean, y + 590); g.closePath(); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
  // flat clutter: crayons, marbles and paper stars lie low and dim so nothing looks like a wall
  for (let i = 0; i < 26; i++) {
    const x = MZ.x0 + 120 + r() * (MZ.x1 - MZ.x0 - 240), y = MZ.y0 + 120 + r() * (MZ.y1 - MZ.y0 - 240), a = r() * 7;
    const col = ['#ff5d7a', '#ffd23a', '#5ff0b0', '#62c8ff', '#c79bff'][Math.floor(r() * 5)], what = Math.floor(r() * 3);
    if (hitsWall(maze.walls, x, y, 80)) continue;
    g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = .42;
    if (what === 0) { g.fillStyle = col; g.fillRect(-36, -8, 60, 16); g.beginPath(); g.moveTo(24, -8); g.lineTo(44, 0); g.lineTo(24, 8); g.fill(); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(-22, -8, 6, 16); }
    else if (what === 1) { g.fillStyle = col; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(-4, -5, 4, 0, 7); g.fill(); }
    else star(g, 0, 0, 28, col);
    g.restore();
  }
  g.restore();
}


let seed = (Date.now() ^ (Math.random() * 1e9)) >>> 0;
function rnd() { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const rr = (a, b) => a + rnd() * (b - a);
const ri = (a, b) => Math.floor(rr(a, b + 1));

const store = {
  get(k, d) { try { const v = localStorage.getItem('plushvoltage.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('plushvoltage.' + k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
};
const settings = Object.assign({ sound: true, music: true, shake: true, res: 2160, game: 2 }, store.get('settings', {}));
const saveSettings = () => store.set('settings', settings);

// ------------------------------------------------------------------ assets
const IMG = {};
function loadAssets(onProgress) {
  const names = Object.keys(window.ASSETS); let done = 0;
  return Promise.all(names.map(n => new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => { IMG[n] = im; onProgress(++done / names.length); res(); };
    im.onerror = () => rej(new Error('could not load ' + n));
    im.src = window.ASSETS[n];
  })));
}

function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function radial(size, stops) {
  const c = canvas(size, size), g = c.getContext('2d'), r = size / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
}
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const glowCache = {};
const glow = col => glowCache[col] || (glowCache[col] = radial(128, [[0, rgba(col, 0.95)], [0.25, rgba(col, 0.5)], [1, rgba(col, 0)]]));
let SHADOW, PUFF, FLOOR, VIGNETTE, SILHOUETTE;

function makeStatics() {
  SHADOW = radial(256, [[0, 'rgba(0,0,0,.62)'], [0.55, 'rgba(0,0,0,.38)'], [1, 'rgba(0,0,0,0)']]);
  PUFF = canvas(128, 128);
  { const g = PUFF.getContext('2d');
    for (let i = 0; i < 70; i++) {
      const a = rnd() * 7, d = Math.sqrt(rnd()) * 38, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, r = rr(10, 22);
      const gr = g.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r);
      gr.addColorStop(0, 'rgba(255,253,246,.95)'); gr.addColorStop(.7, 'rgba(225,218,210,.55)'); gr.addColorStop(1, 'rgba(210,200,200,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    } }
  VIGNETTE = canvas(8, 8);
  { const g = VIGNETTE.getContext('2d'), gr = g.createRadialGradient(W / 2, H * .46, H * .35, W / 2, H * .46, W * .62);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,8,.62)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  SILHOUETTE = canvas(SPR, SPR);
}

function makeFloor() {
  const c = canvas(W, H), g = c.getContext('2d'), ph = 135;
  for (let y = 0, row = 0; y < H; y += ph, row++) {
    for (let x = -rr(0, 700); x < W;) {
      const len = rr(520, 1300), l = rr(13, 21), hue = rr(18, 29);
      g.fillStyle = `hsl(${hue},${rr(34, 46)}%,${l}%)`; g.fillRect(x, y, len, ph);
      g.save(); g.beginPath(); g.rect(x, y, len, ph); g.clip();
      for (let i = 0; i < 26; i++) {  // grain
        const gy = y + rr(4, ph - 4), amp = rr(1, 7), f = rr(.004, .012), p = rr(0, 7);
        g.strokeStyle = rnd() < .55 ? `rgba(20,8,2,${rr(.08, .26)})` : `rgba(255,200,140,${rr(.03, .09)})`;
        g.lineWidth = rr(1, 3.5); g.beginPath();
        for (let px = x; px <= x + len + 40; px += 40) { const yy = gy + Math.sin(px * f + p) * amp; px === x ? g.moveTo(px, yy) : g.lineTo(px, yy); }
        g.stroke();
      }
      if (rnd() < .35) {  // knot
        const kx = x + rr(40, len - 40), ky = y + rr(30, ph - 30);
        for (let r = 22; r > 3; r -= 4) { g.strokeStyle = `rgba(25,10,3,${.14 + (22 - r) * .014})`; g.lineWidth = 2; g.beginPath(); g.ellipse(kx, ky, r * 1.8, r * .8, 0, 0, 7); g.stroke(); }
      }
      g.restore();
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(x, y, 4, ph); g.fillRect(x, y + ph - 4, len, 4);
      g.fillStyle = 'rgba(255,215,170,.10)'; g.fillRect(x + 4, y, len - 4, 3);
      g.fillStyle = 'rgba(10,5,3,.8)';
      [[18, 28], [18, ph - 28], [len - 16, 28], [len - 16, ph - 28]].forEach(([nx, ny]) => { g.beginPath(); g.arc(x + nx, y + ny, 4, 0, 7); g.fill(); });
      x += len;
    }
  }
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '0,0,0' : '255,220,180'},${rr(.03, .12)})`; g.fillRect(rnd() * W, rnd() * H, rr(1, 4), rr(1, 3)); }
  g.fillStyle = 'rgba(8,10,30,.34)'; g.fillRect(0, 0, W, H);  // night
  return c;
}

// ------------------------------------------------------------------ maze
const rect = (x, y, w, h) => ({ x, y, w, h });
const vwall = (x, y0, y1) => rect(x - WT / 2, y0 - WT / 2, WT, y1 - y0 + WT);
const hwall = (y, x0, x1) => rect(x0 - WT / 2, y - WT / 2, x1 - x0 + WT, WT);
const U = u => MZ.x0 + u * (MZ.x1 - MZ.x0), Vv = v => MZ.y0 + v * (MZ.y1 - MZ.y0);

function outerWalls(open) {
  const { x0, x1, y0, y1 } = MZ, l = x0 + 2 * CW, r = x0 + 3 * CW, t = y0 + CH, b = y0 + 2 * CH, out = [];
  if (open.top) out.push(hwall(y0, x0, l), hwall(y0, r, x1)); else out.push(hwall(y0, x0, x1));
  if (open.bottom) out.push(hwall(y1, x0, l), hwall(y1, r, x1)); else out.push(hwall(y1, x0, x1));
  if (open.left) out.push(vwall(x0, y0, t), vwall(x0, b, y1)); else out.push(vwall(x0, y0, y1));
  if (open.right) out.push(vwall(x1, y0, t), vwall(x1, b, y1)); else out.push(vwall(x1, y0, y1));
  return out;
}

const LAYOUTS = [
  () => [vwall(U(.2), Vv(.25), Vv(.75)), vwall(U(.8), Vv(.25), Vv(.75))],                               // two pillars
  () => [vwall(U(.2), Vv(.25), Vv(.75)), vwall(U(.8), Vv(.25), Vv(.75)), hwall(Vv(.5), U(.2), U(.8))],  // the H
  () => [vwall(U(.4), MZ.y0, Vv(1 / 3)), vwall(U(.6), MZ.y0, Vv(1 / 3)), vwall(U(.4), Vv(2 / 3), MZ.y1), vwall(U(.6), Vv(2 / 3), MZ.y1)],
  () => [hwall(Vv(2 / 3), MZ.x0, U(.4)), hwall(Vv(2 / 3), U(.6), MZ.x1), vwall(U(.4), MZ.y0, Vv(1 / 3)), vwall(U(.6), MZ.y0, Vv(1 / 3))],
  () => [vwall(U(.4), Vv(2 / 3), MZ.y1), vwall(U(.6), Vv(2 / 3), MZ.y1), hwall(Vv(1 / 3), U(.2), U(.4)), hwall(Vv(1 / 3), U(.6), U(.8))],
];
function postLayout() {  // eight posts, each grows one wall in a random direction
  const out = [];
  for (let i = 1; i <= 4; i++) for (let j = 1; j <= 2; j++) {
    const x = MZ.x0 + i * CW, y = MZ.y0 + j * CH, d = ri(0, 3);
    if (d === 0) out.push(vwall(x, y - CH, y)); else if (d === 1) out.push(vwall(x, y, y + CH));
    else if (d === 2) out.push(hwall(y, x - CW, x)); else out.push(hwall(y, x, x + CW));
  }
  return out;
}

const circleHits = (x, y, r, w) => { const dx = x - clamp(x, w.x, w.x + w.w), dy = y - clamp(y, w.y, w.y + w.h); return dx * dx + dy * dy < r * r; };
const hitsWall = (walls, x, y, r) => walls.some(w => circleHits(x, y, r, w));

const ENTRY = {
  left: [MZ.x0 + 150, MIDY, 0], right: [MZ.x1 - 150, MIDY, 4], top: [MIDX, MZ.y0 + 150, 2], bottom: [MIDX, MZ.y1 - 120, 6],
};
const OPPOSITE = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' };

// every open exit must be reachable from the entrance by something the size of the teddy (with a little spare)
function reachable(walls, entry, open) {
  const step = 56, r = HERO_R + 24, nx = Math.ceil((MZ.x1 - MZ.x0) / step) + 1, ny = Math.ceil((MZ.y1 - MZ.y0) / step) + 1;
  const seen = new Uint8Array(nx * ny), [sx, sy] = ENTRY[entry];
  const start = [Math.round((sx - MZ.x0) / step), Math.round((sy - MZ.y0) / step)], q = [start];
  seen[start[1] * nx + start[0]] = 1;
  while (q.length) {
    const [i, j] = q.pop();
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = i + di, b = j + dj;
      if (a < 0 || b < 0 || a >= nx || b >= ny || seen[b * nx + a]) continue;
      if (hitsWall(walls, MZ.x0 + a * step, MZ.y0 + b * step, r)) continue;
      seen[b * nx + a] = 1; q.push([a, b]);
    }
  }
  return Object.keys(open).filter(k => open[k]).every(k => {
    const [x, y] = ENTRY[k];
    return seen[Math.round((y - MZ.y0) / step) * nx + Math.round((x - MZ.x0) / step)];
  });
}

function makeMaze(entry) {
  const open = { left: true, right: true, top: true, bottom: true };
  open[entry] = false;
  const [ex, ey] = ENTRY[entry];
  for (let tries = 0; tries < 60; tries++) {
    const inner = rnd() < .45 ? LAYOUTS[ri(0, LAYOUTS.length - 1)]() : postLayout();
    const walls = outerWalls(open).concat(inner);
    if (!hitsWall(walls, ex, ey, HERO_R + 70) && reachable(walls, entry, open)) return { walls, open };
  }
  return { walls: outerWalls(open).concat(LAYOUTS[0]()), open };
}

// ------------------------------------------------------------------ wall art
const BLOCK = ['#5864c8', '#6570d8', '#505bb8', '#6a74dd'];
function paintWall(w, salt) {
  const pad = 80, c = canvas(w.w + pad * 2, w.h + WALLH + pad * 2), g = c.getContext('2d');
  let s = (salt * 977 + 13) >>> 0; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  g.translate(pad, pad);
  // cast shadow
  g.save(); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 34; g.shadowOffsetX = 26; g.shadowOffsetY = 30;
  g.fillStyle = '#141633'; g.fillRect(0, WALLH, w.w, w.h); g.restore();
  // front face
  const front = g.createLinearGradient(0, w.h, 0, w.h + WALLH); front.addColorStop(0, '#363d8c'); front.addColorStop(1, '#171a44');
  g.fillStyle = front; g.fillRect(0, w.h, w.w, WALLH);
  // top face, built of toy blocks
  const horiz = w.w > w.h, len = horiz ? w.w : w.h, n = Math.max(1, Math.round(len / 150)), bl = len / n;
  for (let i = 0; i < n; i++) {
    const bx = horiz ? i * bl : 0, by = horiz ? 0 : i * bl, bw = horiz ? bl : w.w, bh = horiz ? w.h : bl;
    g.fillStyle = BLOCK[Math.floor(r() * 4)]; g.fillRect(bx, by, bw, bh);
    for (let k = 0; k < 12; k++) { g.strokeStyle = `rgba(${r() < .5 ? '20,20,70' : '210,215,255'},.14)`; g.lineWidth = 1 + r() * 2; g.beginPath();
      const gx = bx + r() * bw, gy = by + r() * bh; g.moveTo(gx, gy); g.lineTo(clamp(gx + (horiz ? r() * 60 : r() * 5), bx, bx + bw), clamp(gy + (horiz ? r() * 5 : r() * 60), by, by + bh)); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(bx, by, bw, 4); g.fillRect(bx, by, 4, bh);
    g.fillStyle = 'rgba(0,0,30,.45)'; g.fillRect(bx, by + bh - 4, bw, 4); g.fillRect(bx + bw - 4, by, 4, bh);
    if (horiz) { g.fillStyle = 'rgba(0,0,25,.35)'; g.fillRect(bx + bw - 3, w.h, 3, WALLH); }
    const cx = bx + bw / 2, cy = by + bh / 2, ox = horiz ? bl * .3 : 0, oy = horiz ? 0 : bl * .3, col = ['#ffd36b', '#ff8fa8', '#8dffd0', '#9fe6ff'][Math.floor(r() * 4)];
    g.globalAlpha = .85; for (const q of [-1, 1]) { if (Math.floor(r() * 2)) star(g, cx + ox * q, cy + oy * q, 10, col); else { g.fillStyle = col; g.fillRect(cx + ox * q - 6, cy + oy * q - 6, 12, 12); } } g.globalAlpha = 1;
    if (horiz) { g.fillStyle = col; g.globalAlpha = .55; g.fillRect(bx + 12, w.h + WALLH * .42, bw - 24, 5); g.globalAlpha = 1; }
  }
  g.fillStyle = 'rgba(140,210,255,.55)'; g.fillRect(0, w.h - 3, w.w, 3);
  // brass posts at both ends, with the live wire between them
  const a = horiz ? [WT / 2, w.h / 2] : [w.w / 2, WT / 2], b = horiz ? [w.w - WT / 2, w.h / 2] : [w.w / 2, w.h - WT / 2];
  g.strokeStyle = '#0c0f2c'; g.lineWidth = 12; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke();
  g.strokeStyle = '#5fd8ff'; g.lineWidth = 5; g.stroke();
  for (const [px, py] of [a, b]) {
    const gr = g.createRadialGradient(px - 7, py - 7, 2, px, py, 19); gr.addColorStop(0, '#fff6c8'); gr.addColorStop(.45, '#d9a83a'); gr.addColorStop(1, '#5a3c10');
    g.fillStyle = '#10122e'; g.fillRect(px - 27, py - 27, 54, 54);
    g.strokeStyle = '#d98a4a'; g.lineWidth = 4; for (const q of [25, 19]) { g.beginPath(); g.arc(px, py, q, 0, 7); g.stroke(); }
    g.fillStyle = gr; g.beginPath(); g.arc(px, py, 17, 0, 7); g.fill();
  }
  return { img: c, pad, a: [w.x + a[0], w.y + a[1] - WALLH], b: [w.x + b[0], w.y + b[1] - WALLH] };
}

function paintRoom(maze, tint, salt) {
  const c = canvas(W, H), g = c.getContext('2d');
  g.drawImage(FLOOR, 0, 0);
  // a quilted play mat in the wave's colour
  const mw = CW * 3, mh = CH * 1.55, mx = MIDX - mw / 2, my = MIDY - mh / 2;
  g.save(); g.globalAlpha = .17; g.fillStyle = tint; g.fillRect(mx, my, mw, mh);
  g.globalAlpha = .12;
  for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) if ((i + j + salt) % 2) { g.fillStyle = (i * j) % 3 ? '#fff' : tint; g.fillRect(mx + i * mw / 12, my + j * mh / 6, mw / 12, mh / 6); }
  g.globalAlpha = .5; g.strokeStyle = '#f7e7c6'; g.lineWidth = 6; g.setLineDash([26, 20]); g.strokeRect(mx + 24, my + 24, mw - 48, mh - 48); g.restore();
  fxRoomArt(g, maze, tint, salt);
  // warm lamp pool and the blue spill from the wires
  g.save(); g.globalCompositeOperation = 'lighter';
  const lamp = g.createRadialGradient(MIDX, MIDY - 200, 100, MIDX, MIDY, 1900);
  lamp.addColorStop(0, 'rgba(120,82,36,.42)'); lamp.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
  const halo = glow('#2f7dff'); g.globalAlpha = .1;
  for (const w of maze.walls) {
    const horiz = w.w > w.h, len = horiz ? w.w : w.h;
    for (let d = 0; d <= len; d += 110) g.drawImage(halo, (horiz ? w.x + d : w.x + w.w / 2) - 170, (horiz ? w.y + w.h / 2 : w.y + d) - 170, 340, 340);
  }
  g.restore();
  g.drawImage(VIGNETTE, 0, 0);
  return c;
}

// ------------------------------------------------------------------ audio
const Sound = (o=>window.Rumble?Rumble.wrap(o):o)({
  ac: null, master: null, sfx: null, mus: null, noise: null, hum: null, vac: null, nextNote: 0, step: 0,
  unlock() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ac = this.ac = new AC();
    this.master = ac.createDynamicsCompressor(); this.master.connect(ac.destination);
    this.sfx = ac.createGain(); this.mus = ac.createGain(); this.sfx.connect(this.master); this.mus.connect(this.master);
    this.noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // motor of the runaway vacuum, silent until it appears
    const g = ac.createGain(); g.gain.value = 0; g.connect(this.sfx);
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 96;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; o.connect(lp); lp.connect(g); o.start();
    const n = ac.createBufferSource(); n.buffer = this.noise; n.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = .8; n.connect(bp); bp.connect(g); n.start();
    this.vac = g;
    this.voice = [];
    VOICE.forEach(b64 => { const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0)); ac.decodeAudioData(bytes.buffer, buf => this.voice.push(buf), () => {}); });
    this.apply();
  },
  grapes(pan = 0) {
    this.quacks = (this.quacks || 0) + 1;
    if (!this.ac || !this.voice || !this.voice.length) return;
    const s = this.ac.createBufferSource(), g = this.ac.createGain();
    s.buffer = this.voice[this.quacks % this.voice.length]; s.playbackRate.value = .96 + Math.random() * .12; g.gain.value = 1.25; s.connect(g);
    if (this.ac.createStereoPanner) { const p = this.ac.createStereoPanner(); p.pan.value = clamp(pan, -.8, .8); g.connect(p); p.connect(this.sfx); } else g.connect(this.sfx);
    s.start();
  },
  apply() { if (!this.ac) return; this.sfx.gain.value = settings.sound ? .9 : 0; this.mus.gain.value = settings.music ? .32 : 0; },
  tone(f0, f1, dur, type = 'square', vol = .2, when = 0, bus) {
    if (!this.ac) return; const t = this.ac.currentTime + when, o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(bus || this.sfx); o.start(t); o.stop(t + dur + .02);
  },
  hiss(dur, f0, f1, vol, type = 'lowpass', when = 0) {
    if (!this.ac) return; const t = this.ac.currentTime + when, s = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), g = this.ac.createGain();
    s.buffer = this.noise; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfx); s.start(t, Math.random()); s.stop(t + dur + .02);
  },
  shoot() { this.tone(1150, 170, .2, 'square', .11); this.tone(600, 90, .24, 'triangle', .22); this.hiss(.05, 5000, 2000, .15, 'highpass'); },
  enemyShoot() { this.tone(520, 110, .26, 'sawtooth', .12); this.tone(780, 160, .2, 'square', .05); },
  poof() { this.hiss(.42, 2600, 160, .55); this.tone(150, 45, .25, 'sine', .4); this.tone(rr(900, 1300), rr(1500, 2100), .09, 'sine', .1, .02); },
  bonk() { this.tone(300, 150, .16, 'triangle', .35); this.tone(900, 700, .08, 'square', .06); },
  tink() { this.tone(1900, 1700, .18, 'triangle', .2); this.tone(2650, 2500, .14, 'sine', .14); },
  zap() {
    if (!this.ac) return;
    for (let i = 0; i < 24; i++) { this.hiss(.07, rr(1800, 6000), rr(600, 2000), .34 * (1 - i / 30), 'bandpass', i * .055); this.tone(rr(60, 190), rr(50, 120), .06, 'sawtooth', .16 * (1 - i / 30), i * .055); }
    this.tone(700, 60, 1.4, 'sawtooth', .09);
  },
  extraLife() { [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => this.tone(f, f, .3, 'triangle', .24, i * .085)); },
  bonus() { [880, 1109, 1319, 1760].forEach((f, i) => this.tone(f, f, .22, 'sine', .22, i * .07)); },
  newMaze() { [988, 740, 587, 440].forEach((f, i) => this.tone(f, f, .2, 'triangle', .18, i * .1)); },
  alarm() { for (let i = 0; i < 3; i++) { this.tone(520, 880, .22, 'square', .09, i * .42); this.tone(880, 520, .2, 'square', .09, i * .42 + .21); } },
  blip() { this.tone(660, 990, .07, 'square', .09); },
  vacLevel(v) { if (this.vac) this.vac.gain.setTargetAtTime(v, this.ac.currentTime, .12); },
  // original music-box waltz, scheduled a little ahead of time
  music() {
    if (!this.ac || !settings.music || this.ac.state !== 'running') return;
    const N = n => n ? 440 * Math.pow(2, (n - 69) / 12) : 0, beat = .34;
    const chords = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62], [45, 57, 60, 64], [38, 57, 62, 65], [40, 56, 59, 64], [45, 57, 60, 64]];
    const tune = [76, 0, 72, 69, 0, 0, 77, 76, 72, 69, 0, 0, 79, 0, 76, 72, 76, 0, 74, 0, 71, 67, 0, 0, 81, 0, 76, 72, 0, 76, 77, 0, 74, 69, 0, 0, 76, 0, 71, 68, 71, 74, 72, 0, 69, 69, 0, 0];
    if (this.nextNote < this.ac.currentTime) this.nextNote = this.ac.currentTime + .05;
    while (this.nextNote < this.ac.currentTime + .25) {
      const i = this.step % tune.length, bar = Math.floor(i / 6), sub = i % 6, at = this.nextNote - this.ac.currentTime, ch = chords[bar];
      if (tune[i]) { this.tone(N(tune[i]), N(tune[i]), .9, 'sine', .3, at, this.mus); this.tone(N(tune[i] + 24), N(tune[i] + 24), .25, 'sine', .06, at, this.mus); }
      if (sub === 0) this.tone(N(ch[0]), N(ch[0]), 1.1, 'triangle', .34, at, this.mus);
      if (sub === 2 || sub === 4) ch.slice(1).forEach(n => this.tone(N(n), N(n), .3, 'triangle', .07, at, this.mus));
      this.step++; this.nextNote += beat * .75;
    }
  },
});

// ------------------------------------------------------------------ input
const keys = new Set();
const pad = { x: 0, y: 0, fire: false, rx: 0, ry: 0, prev: [] };
const touch = { x: 0, y: 0, fire: false };
const FIRE_KEYS = ['Space', 'KeyJ', 'KeyZ', 'KeyX', 'ControlLeft', 'ControlRight'];
function readInput() {
  if (G.forced) return G.forced;
  let x = (keys.has('ArrowRight') || keys.has('KeyD') ? 1 : 0) - (keys.has('ArrowLeft') || keys.has('KeyA') ? 1 : 0);
  let y = (keys.has('ArrowDown') || keys.has('KeyS') ? 1 : 0) - (keys.has('ArrowUp') || keys.has('KeyW') ? 1 : 0);
  let fire = FIRE_KEYS.some(k => keys.has(k));
  if (!x && !y) { x = pad.x || touch.x; y = pad.y || touch.y; }
  fire = fire || pad.fire || touch.fire;
  if (pad.rx || pad.ry) { x = pad.rx; y = pad.ry; fire = true; }
  return { x, y, fire };
}
const dirOf = (x, y) => (Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8;

// ------------------------------------------------------------------ game state
const G = { state: 'load', t: 0, forced: null };
let ctx, cv;

function newGame(gameNo) {
  const g = GAMES[gameNo - 1];
  Object.assign(G, { rules: g, score: 0, lives: 3, mazeNo: 0, nextLife: g.bonus || Infinity, over: false, popups: [] });
  enterMaze('left');
  setState('play');
  Sound.newMaze();
}

const wallEnds = w => w.w > w.h ? { a: [w.x + WT / 2, w.y + WT / 2], b: [w.x + w.w - WT / 2, w.y + WT / 2] } : { a: [w.x + WT / 2, w.y + WT / 2], b: [w.x + WT / 2, w.y + w.h - WT / 2] };
function enterMaze(entry) {
  G.mazeNo++;
  G.wave = (G.mazeNo - 1) % 8;
  G.entry = entry;
  G.maze = makeMaze(entry);
  G.room = { tint: SPECIES[G.wave].c, salt: G.mazeNo };
  G.wallArt = G.maze.walls.map(wallEnds);
  const [x, y, dir] = ENTRY[entry];
  G.hero = { x, y, dir, anim: 0, moving: false, aiming: false, dead: false, deadT: 0 };
  G.bolts = []; G.parts = []; G.popups = []; G.roomT = 0; G.shake = 0; G.bonusShow = 0; G.cleared = false;
  G.safeT = .9;  // nothing moves for a moment, so the player can look
  // plushies: 3..8 of them
  const count = G.mazeNo === 1 ? 8 : [3, 4, 5, 5, 6, 6, 7, 7, 8, 8][ri(0, 9)];
  G.enemies = [];
  for (let tries = 0; G.enemies.length < count && tries < 4000; tries++) {
    const ex = rr(MZ.x0 + 140, MZ.x1 - 140), ey = rr(MZ.y0 + 180, MZ.y1 - 110);
    if (hyp(ex - x, ey - y) < 900 || hitsWall(G.maze.walls, ex, ey, ENEMY_R + 55)) continue;
    if (G.enemies.some(e => hyp(e.x - ex, e.y - ey) < 260)) continue;
    const sturdy = G.mazeNo >= 3 && rnd() < .17;
    G.enemies.push({ x: ex, y: ey, dir: ri(0, 7), anim: rnd() * 4, hp: sturdy ? 2 : 1, sturdy, stun: 0, think: rr(0, .5), cool: rr(1, 3), aim: 0, mx: 0, my: 0 });
  }
  G.startCount = G.enemies.length;
  fxEnterMaze();
  const delay = Math.max(4.5, 11 - G.mazeNo * .4);
  G.chaser = G.rules.chaser ? { state: 'wait', t: delay, x, y, dir: 2, anim: 0 } : null;
}

const waveSpeed = () => { const k = ((G.mazeNo - 1) % 16) / 15; return 85 + 265 * k; };
const boltSpeed = () => G.mazeNo >= 16 ? HERO_BOLT : lerp(720, HERO_BOLT, (G.mazeNo - 1) / 15);
const maxEnemyBolts = () => !G.rules.shoot || G.mazeNo < 2 ? 0 : Math.min(1 + Math.floor((G.mazeNo - 2) / 2), 5);

function addScore(n) {
  G.score = (G.score + n) % 1000000; FXS.scoreT = G.t;
  while (G.score >= G.nextLife) {
    G.nextLife += G.rules.bonus; G.lives = Math.min(G.lives + 1, 255); Sound.extraLife();
    G.popups.push({ text: 'EXTRA TEDDY!', x: G.hero.x, y: G.hero.y - 250, t: 0, c: '#ffe27a' });
  }
}

function burst(x, y, color, n = 1) {
  for (let i = 0; i < 16 * n; i++) G.parts.push({ k: 'puff', x: x + rr(-45, 45), y: y + rr(-25, 25), z: rr(30, 190), vx: rr(-430, 430), vy: rr(-260, 260), vz: rr(80, 620), s: rr(36, 110), t: 0, life: rr(.5, 1.2), rot: rr(0, 7), vr: rr(-4, 4) });
  for (let i = 0; i < 46 * n; i++) G.parts.push({ k: 'tuft', c: color, x, y, z: rr(40, 180), vx: rr(-700, 700), vy: rr(-420, 420), vz: rr(100, 850), s: rr(10, 26), t: 0, life: rr(.6, 1.3), rot: rr(0, 7), vr: rr(-12, 12) });
  for (let i = 0; i < 3; i++) G.parts.push({ k: 'button', c: color, x, y, z: 110, vx: rr(-520, 520), vy: rr(-300, 300), vz: rr(500, 900), s: rr(17, 24), t: 0, life: 1.6, rot: 0, vr: rr(-9, 9) });
}
function sparks(x, y, z, color, n) {
  for (let i = 0; i < n; i++) G.parts.push({ k: 'spark', c: color, x, y, z, vx: rr(-800, 800), vy: rr(-500, 500), vz: rr(-100, 700), s: rr(2, 6), t: 0, life: rr(.15, .5), rot: 0, vr: 0 });
}

function destroyEnemy(e) {
  if (e.gone) return;
  e.gone = true;
  burst(e.x, e.y, SPECIES[G.wave].c);
  fxPop(e.x, e.y, SPECIES[G.wave].c);
  Sound.poof(); G.shake = Math.max(G.shake, 10);
  addScore(50);
  G.popups.push({ text: '+50', x: e.x, y: e.y - 190, t: 0, c: '#fff' });
  G.enemies = G.enemies.filter(q => q !== e);
  if (!G.enemies.length && !G.cleared) {
    G.cleared = true;
    const b = G.startCount * 10;
    addScore(b); G.bonusShow = b; Sound.bonus(); fxClear();
  }
}
function hitEnemy(e) {
  if (e.hp > 1) { e.hp--; e.stun = 1.5; e.aim = 0; Sound.bonk(); sparks(e.x, e.y, 120, '#ffe27a', 14); }
  else destroyEnemy(e);
}

function killHero(why) {
  const h = G.hero;
  if (h.dead) return;
  h.dead = true; h.deadT = 0; h.cause = why; G.deaths = (G.deaths || 0) + 1;
  Sound.zap(); Sound.vacLevel(0); G.shake = 30; fxZap(h);
  sparks(h.x, h.y, 110, '#9fe6ff', 60);
}

function fireBolt(x, y, d, speed, owner, color, off) {
  const [dx, dy] = DIRS[d];
  fxMuzzle(x + dx * 52 + off[0], y + dy * 52 + off[1] - 80, color);
  G.bolts.push({ x: x + dx * 52, y: y + dy * 52, vx: dx * speed, vy: dy * speed, owner, color, t: 0, wrapped: false, ox: off[0], oy: off[1] });
}
function muzzle(d) {  // where the blaster tip is on screen, relative to the toy's feet
  const a = FACE[d], lx = -.34, ly = 1.02, lz = 1.12, wx = lx * Math.cos(a) + lz * Math.sin(a), wz = -lx * Math.sin(a) + lz * Math.cos(a);
  return [wx * PPU, -(ly * Math.cos(ELEV) - wz * Math.sin(ELEV)) * PPU];
}
function boltOffset(x, y, d) {
  const [mx, my] = muzzle(d), [dx, dy] = DIRS[d];
  return [mx - dx * 52, my + 80 - dy * 52];
}

function updateHero(dt) {
  const h = G.hero, inp = readInput();
  if (h.dead) {
    h.deadT += dt;
    if (h.deadT < 1.2 && rnd() < .5) sparks(h.x + rr(-50, 50), h.y, rr(30, 190), '#bff0ff', 3);
    if (h.deadT > 2.4) {
      G.lives--;
      if (G.lives <= 0) return gameOver();
      startTransition(null, G.entry);
    }
    return;
  }
  h.aiming = inp.fire;
  h.moving = false;
  if (inp.x || inp.y) h.dir = dirOf(inp.x, inp.y);
  if (inp.fire) {
    if (!G.bolts.some(b => b.owner === 'hero')) {
      fireBolt(h.x, h.y, h.dir, HERO_BOLT, 'hero', '#ffb23c', boltOffset(h.x, h.y, h.dir));
      G.shots = (G.shots || 0) + 1;
      Sound.shoot();
    }
  } else if (inp.x || inp.y) {
    const l = hyp(inp.x, inp.y);
    h.x += inp.x / l * HERO_SPEED * dt; h.y += inp.y / l * HERO_SPEED * dt;
    h.moving = true;
  }
  h.anim += dt * (h.moving ? 11 : 1.3);
  if (hitsWall(G.maze.walls, h.x, h.y, HERO_R)) { killHero('wall'); return; }
  const o = G.maze.open;
  if (o.left && h.x < MZ.x0 - 25) startTransition('left', 'right');
  else if (o.right && h.x > MZ.x1 + 25) startTransition('right', 'left');
  else if (o.top && h.y < MZ.y0 - 5) startTransition('top', 'bottom');
  else if (o.bottom && h.y > MZ.y1 + 25) startTransition('bottom', 'top');
}

function updateEnemies(dt) {
  const h = G.hero, walls = G.maze.walls, speed = waveSpeed();
  let flying = G.bolts.filter(b => b.owner !== 'hero').length;
  for (const e of G.enemies.slice()) {
    if (e.gone) continue;
    if (e.stun > 0) { e.stun -= dt; continue; }
    e.cool -= dt;
    if (e.aim > 0) {
      e.aim -= dt;
      if (e.aim <= 0) {
        const vertical = e.dir === 2 || e.dir === 6, sx = vertical ? e.x - 34 : e.x;  // up and down shots leave from the left side
        fireBolt(sx, e.y, e.dir, boltSpeed(), e, SPECIES[G.wave].c, boltOffset(sx, e.y, e.dir));
        e.cool = lerp(3.0, 1.1, ((G.mazeNo - 1) % 16) / 15) + rr(0, .8);
        Sound.enemyShoot();
      }
      continue;
    }
    const dx = h.x - e.x, dy = h.y - e.y;
    if (!h.dead && e.cool <= 0 && flying < maxEnemyBolts()) {
      const row = Math.abs(dy) < 55, col = Math.abs(dx + 34) < 55;
      if (row || col) { e.dir = row ? (dx > 0 ? 0 : 4) : (dy > 0 ? 2 : 6); e.aim = .42; e.mx = e.my = 0; flying++; continue; }
    }
    e.think -= dt;
    if (e.think <= 0) {
      e.think = rr(.22, .6);
      let mx = Math.abs(dx) < 35 ? 0 : Math.sign(dx), my = Math.abs(dy) < 35 ? 0 : Math.sign(dy);
      if (rnd() < .12) { mx = ri(-1, 1); my = ri(-1, 1); }
      const blocked = (a, b) => {
        for (const look of [60, 130]) {
          const l = hyp(a, b) || 1, px = e.x + a / l * look, py = e.y + b / l * look;
          if (hitsWall(walls, px, py, ENEMY_R + 6)) return true;
          if (G.enemies.some(q => q !== e && hyp(q.x - px, q.y - py) < 105)) return true;
        }
        return false;
      };
      // they mostly steer round trouble, but they are not bright: now and then they blunder into it
      if ((mx || my) && rnd() > .045 && blocked(mx, my)) {
        if (mx && !blocked(mx, 0)) my = 0; else if (my && !blocked(0, my)) mx = 0; else mx = my = 0;
      }
      e.mx = mx; e.my = my;
      if (mx || my) e.dir = dirOf(mx, my);
    }
    if (e.mx || e.my) {
      const l = hyp(e.mx, e.my);
      e.x += e.mx / l * speed * dt; e.y += e.my / l * speed * dt;
      e.anim += dt * (3 + speed / 55);
    }
  }
  // collisions: walls, each other, and the teddy
  for (const e of G.enemies.slice()) {
    if (e.gone) continue;
    if (hitsWall(walls, e.x, e.y, ENEMY_R - 6)) { destroyEnemy(e); continue; }
    for (const q of G.enemies) {
      if (q !== e && !q.gone && hyp(q.x - e.x, q.y - e.y) < 78) { destroyEnemy(q); destroyEnemy(e); break; }
    }
    if (!e.gone && !h.dead && hyp(e.x - h.x, e.y - h.y) < HERO_R + ENEMY_R) { destroyEnemy(e); killHero('touch'); }
  }
}

function updateBolts(dt) {
  const h = G.hero;
  for (const b of G.bolts.slice()) {
    b.t += dt;
    const steps = Math.ceil(hyp(b.vx, b.vy) * dt / 18);
    for (let s = 0; s < steps && !b.gone; s++) {
      b.x += b.vx * dt / steps; b.y += b.vy * dt / steps;
      // wrap-around: with both side doors open a shot leaves one side and comes back through the other
      const span = MZ.x1 - MZ.x0 + 120;
      if (!b.wrapped && G.maze.open.left && G.maze.open.right && (b.x < MZ.x0 - 60 || b.x > MZ.x1 + 60) && b.y > MZ.y0 + CH && b.y < MZ.y0 + 2 * CH) {
        b.x += b.x < MIDX ? span : -span; b.wrapped = true;
      }
      if (b.x < -60 || b.x > W + 60 || b.y < -40 || b.y > MZ.y1 + 110) b.gone = true;
      else if (hitsWall(G.maze.walls, b.x, b.y, 7)) { b.gone = true; sparks(b.x, b.y, 80, b.color, 9); fxWallHit(b); }
      if (b.gone) break;
      for (const e of G.enemies) {
        if (e === b.owner || e.gone) continue;
        if (hyp(e.x - b.x, e.y - b.y) < (e.sturdy ? 72 : 62)) { b.gone = true; hitEnemy(e); break; }
      }
      const c = G.chaser;
      if (!b.gone && b.owner === 'hero' && c && c.state === 'hunt' && hyp(c.x - b.x, c.y - b.y) < 90) {
        b.gone = true;
        if (G.rules.chaser === 1) { c.state = 'away'; c.t = 3.5; burst(c.x, c.y, '#a98b73'); Sound.poof(); Sound.vacLevel(0); }
        else { sparks(b.x, b.y, 130, '#ffe9a0', 18); Sound.tink(); }
      }
      if (!b.gone && b.owner !== 'hero' && !h.dead && hyp(h.x - b.x, h.y - b.y) < HERO_R + 14) { b.gone = true; killHero('shot'); }
    }
  }
  G.bolts = G.bolts.filter(b => !b.gone);
}

function updateChaser(dt) {
  const c = G.chaser, h = G.hero;
  if (!c || h.dead) return;
  const [ex, ey] = ENTRY[G.entry];
  c.anim += dt * 5;
  if (c.state === 'wait' || c.state === 'away') {
    c.t -= dt;
    if (c.t <= 0) { c.state = 'warn'; c.t = 1.4; c.x = ex; c.y = ey; Sound.alarm(); }
  } else if (c.state === 'warn') {
    c.t -= dt;
    if (c.t <= 0) c.state = 'hunt';
  } else {
    const dx = h.x - c.x, dy = h.y - c.y, d = hyp(dx, dy) || 1, v = G.enemies.length ? 150 : 520;
    c.x += dx / d * v * dt; c.y += dy / d * v * dt; c.dir = dirOf(dx, dy);
    Sound.vacLevel(clamp(.22 - d / 12000, .04, .2));
    for (const e of G.enemies.slice()) if (!e.gone && hyp(e.x - c.x, e.y - c.y) < 80) destroyEnemy(e);
    if (d < HERO_R + 56) killHero('chaser');
  }
}

function updateParts(dt) {
  for (const p of G.parts) {
    p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
    p.vz -= (p.k === 'puff' ? 700 : p.k === 'conf' ? 900 : 2200) * dt;
    const drag = Math.pow(p.k === 'puff' ? .06 : p.k === 'conf' ? .16 : .25, dt); p.vx *= drag; p.vy *= drag;
    if (p.k === 'conf') { p.vz = Math.max(p.vz, -460); p.x += Math.sin(p.t * 9 + p.rot) * 60 * dt; }
    if (p.z < 0) { p.z = 0; p.vz *= -.35; p.vx *= .6; p.vy *= .6; p.vr *= .5;
      if ((p.k === 'tuft' || p.k === 'button' || p.k === 'conf') && Math.abs(p.vz) < 90) { fxSettle(p); p.t = p.life; } }
  }
  G.parts = G.parts.filter(p => p.t < p.life);
  for (const p of G.popups) p.t += dt;
  G.popups = G.popups.filter(p => p.t < 1.2);
}

function update(dt) {
  G.t += dt;
  if (G.state === 'play') {
    G.roomT += dt;
    G.safeT -= dt;
    updateHero(dt);
    if (G.state !== 'play') return;
    if (G.safeT <= 0) { updateEnemies(dt); updateChaser(dt); }
    updateBolts(dt);
    updateParts(dt);
    fxUpdate(dt);
    G.shake *= Math.pow(.004, dt);
  } else if (G.state === 'transition') {
    G.trans.t += dt;
    if (G.trans.t >= G.trans.dur) setState('play');
  } else if (G.demo && ['title', 'select', 'howto', 'settings'].includes(G.state)) updateDemo(dt);
}

function startTransition(exit, entry) {
  const from = G.bufA || (G.bufA = canvas(W, H));  // reused, so phones don't pile up 4K buffers
  drawWorld(from.getContext('2d'), true, true);  // the teddy has left this room
  Sound.vacLevel(0);
  enterMaze(entry);
  const to = G.bufB || (G.bufB = canvas(W, H));
  drawWorld(to.getContext('2d'), true);
  const dir = { left: [1, 0], right: [-1, 0], top: [0, 1], bottom: [0, -1] }[exit] || [0, 0];
  G.trans = { t: 0, dur: 1.15, from, to, dir };
  Sound.newMaze();
  setState('transition');
}

function gameOver() {
  Sound.vacLevel(0);
  const best = store.get('best', {}), k = 'g' + G.rules.n;
  G.newBest = G.score > (best[k] || 0);
  if (G.newBest) { best[k] = G.score; store.set('best', best); }
  G.best = best[k] || 0;
  setState('over');
}

// ------------------------------------------------------------------ drawing
function drawShadow(g, x, y, s, a = 1) { g.globalAlpha = a; g.drawImage(SHADOW, x - s, y - s * .42, s * 2, s * .84); g.globalAlpha = 1; }
function sprite(g, img, col, row, x, y, scale = 1) {
  const k = SCALE * scale;
  g.drawImage(img, col * SPR, row * SPR, SPR, SPR, Math.round(x - FEETX * k), Math.round(y - FEETY * k), SPR * k, SPR * k);
}
function silhouette(img, col, row, color) {
  const s = SILHOUETTE.getContext('2d');
  s.globalCompositeOperation = 'source-over'; s.clearRect(0, 0, SPR, SPR);
  s.drawImage(img, col * SPR, row * SPR, SPR, SPR, 0, 0, SPR, SPR);
  s.globalCompositeOperation = 'source-in'; s.fillStyle = color; s.fillRect(0, 0, SPR, SPR);
  return SILHOUETTE;
}
function star(g, x, y, r, col) {
  g.fillStyle = col; g.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); }
  g.fill();
}

function drawHero(g) {
  const h = G.hero;
  if (!h.dead) {
    const col = h.aiming ? 8 : h.moving ? 2 + Math.floor(h.anim) % 6 : Math.floor(h.anim) % 2;
    toySprite(g, IMG.hero, col, h.dir, h.x, h.y, 1, fxPose(h, h.moving, 6));
    return;
  }
  const t = h.deadT;
  if (t < 1.35) {  // zapped: flicker between teddy and a glowing outline, shaking
    const jx = rr(-9, 9), jy = rr(-5, 5), on = Math.floor(t * 18) % 2;
    if (on) sprite(g, IMG.hero, 0, h.dir, h.x + jx, h.y + jy);
    else {
      const s = silhouette(IMG.hero, 0, h.dir, '#bfefff'), k = SCALE;
      g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(s, h.x + jx - FEETX * k, h.y + jy - FEETY * k, SPR * k, SPR * k); g.restore();
    }
    g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = '#cdf4ff'; g.lineWidth = 5;
    for (let i = 0; i < 6; i++) { let x = h.x + rr(-70, 70), y = h.y - rr(20, 200); g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { x += rr(-55, 55); y += rr(-55, 55); g.lineTo(x, y); } g.stroke(); }
    g.restore();
  } else {
    g.drawImage(IMG.dazed, h.x - FEETX * SCALE, h.y - FEETY * SCALE, SPR * SCALE, SPR * SCALE);
    for (let i = 0; i < 3; i++) { const a = G.t * 5 + i * 2.09; star(g, h.x + Math.cos(a) * 80, h.y - 215 + Math.sin(a) * 26, 22, '#ffe27a'); }
  }
}

function drawEnemy(g, e) {
  const img = IMG[SPECIES[G.wave].id], scale = e.sturdy ? 1.14 : 1;
  if (e.sturdy && e.hp > 1) {  // golden stitched ring marks an extra-stuffed toy
    g.save(); g.strokeStyle = '#ffd35a'; g.lineWidth = 9; g.setLineDash([22, 14]); g.lineDashOffset = -G.t * 60;
    g.beginPath(); g.ellipse(e.x, e.y, 96, 42, 0, 0, 7); g.stroke(); g.restore();
  }
  const moving = (e.mx || e.my) && e.stun <= 0 && e.aim <= 0 && G.safeT <= 0;
  const col = e.aim > 0 ? 4 : moving ? Math.floor(e.anim) % 4 : 1;
  toySprite(g, img, col, e.dir, e.x, e.y, scale, fxDrop(e, fxPose(e, moving, 4)));
  if (e.aim > 0) {
    const [mx, my] = muzzle(e.dir); g.save(); g.globalCompositeOperation = 'lighter';
    const r = 30 + (1 - e.aim / .42) * 55; g.drawImage(glow(SPECIES[G.wave].c), e.x + mx * scale - r, e.y + my * scale - r, r * 2, r * 2); g.restore();
  }
  if (e.stun > 0) for (let i = 0; i < 3; i++) { const a = G.t * 7 + i * 2.09; star(g, e.x + Math.cos(a) * 82, e.y - 225 + Math.sin(a) * 26, 22, '#ffe27a'); }
}

function drawChaser(g) {
  const c = G.chaser;
  if (!c) return;
  if (c.state === 'warn') {
    const p = (G.t * 4) % 1;
    g.save(); g.strokeStyle = `rgba(255,120,60,${1 - p})`; g.lineWidth = 14; g.beginPath(); g.ellipse(c.x, c.y, 60 + p * 120, (60 + p * 120) * .5, 0, 0, 7); g.stroke();
    g.font = '900 150px "Arial Black", Impact, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#ff7a3c'; g.fillText('!', c.x, c.y - 140); g.restore();
  } else if (c.state === 'hunt') {
    const lift = 34 + Math.sin(G.t * 7) * 12;
    drawShadow(g, c.x, c.y + 4, 105, .8);
    sprite(g, IMG.vac, Math.floor(c.anim) % 2, c.dir, c.x, c.y - lift, 1.08);
    if (rnd() < .4) G.parts.push({ k: 'puff', x: c.x + rr(-60, 60), y: c.y + rr(-10, 20), z: rr(0, 25), vx: rr(-160, 160), vy: rr(-80, 80), vz: rr(0, 90), s: rr(20, 46), t: 0, life: .45, rot: 0, vr: 0, faint: true });
  }
}

function drawArcs(g) {
  g.save(); g.globalCompositeOperation = 'lighter'; g.lineJoin = 'round';
  let s = (Math.floor(G.t * 20) * 7919 + 1) % 2147483647; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const w of G.wallArt) {
    const [ax, ay] = w.a, [bx, by] = w.b, len = hyp(bx - ax, by - ay), n = Math.max(2, Math.floor(len / 40)), nx = -(by - ay) / len, ny = (bx - ax) / len;
    for (let strand = 0; strand < (FXS.lite ? 1 : 2); strand++) {
      const amp = strand ? 62 : 28;
      g.beginPath(); g.moveTo(ax, ay);
      for (let i = 1; i < n; i++) { const t = i / n, o = (r() - .5) * amp * Math.min(1, Math.sin(t * Math.PI) * 2.2); g.lineTo(lerp(ax, bx, t) + nx * o, lerp(ay, by, t) + ny * o); }
      g.lineTo(bx, by);
      if (strand) { g.strokeStyle = 'rgba(170,110,255,.45)'; g.lineWidth = 7; g.stroke(); g.strokeStyle = 'rgba(225,200,255,.6)'; g.lineWidth = 2; g.stroke(); continue; }
      g.strokeStyle = 'rgba(100,205,255,.6)'; g.lineWidth = 11; g.stroke();
      g.strokeStyle = 'rgba(245,253,255,.98)'; g.lineWidth = 3.5; g.stroke();
    }
    if (r() < .34) { const t = r(), x = lerp(ax, bx, t), y = lerp(ay, by, t), q = 28 + r() * 52; g.drawImage(glow('#7fd4ff'), x - q, y - q, q * 2, q * 2);
      g.strokeStyle = 'rgba(220,245,255,.8)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - .5) * 90, y + (r() - .5) * 90); g.lineTo(x + (r() - .5) * 130, y + (r() - .5) * 130); g.stroke(); }
  }
  g.restore();
}

function drawBolts(g, soft) {
  g.save(); g.globalCompositeOperation = 'lighter';
  for (const b of G.bolts) {
    const k = Math.max(0, 1 - b.t / .12), x = b.x + b.ox * k, y = b.y - 80 + b.oy * k, l = hyp(b.vx, b.vy) || 1, ux = b.vx / l, uy = b.vy / l;
    const gl = glow(b.color), tail = Math.min(12, 3 + Math.floor(b.t * 60));
    for (let i = tail; i >= 0; i--) { const s = 74 - i * 4.6; g.globalAlpha = Math.max(.05, 1 - i * .08); g.drawImage(gl, x - ux * i * 30 - s, y - uy * i * 30 - s, s * 2, s * 2); }
    if (!FXS.lite) { g.globalAlpha = .4; g.drawImage(gl, x - 140, y - 140, 280, 280); }
    g.globalAlpha = 1; g.lineCap = 'round';
    g.strokeStyle = b.color; g.lineWidth = 30; g.beginPath(); g.moveTo(x - ux * 70, y - uy * 70); g.lineTo(x + ux * 24, y + uy * 24); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = 15; g.beginPath(); g.moveTo(x - ux * 40, y - uy * 40); g.lineTo(x + ux * 24, y + uy * 24); g.stroke();
    if (soft) continue;
    for (let i = 0; i < 5; i++) { const d = vr(20, 260), q = vr(4, 12); g.drawImage(gl, x - ux * d + vr(-30, 30) - q, y - uy * d + vr(-30, 30) - q, q * 2, q * 2); }
  }
  g.restore();
}

function drawParts(g) {
  for (const p of G.parts) {
    const x = p.x, y = p.y - p.z, a = clamp((p.life - p.t) / (p.life * .5), 0, 1);
    if (p.k === 'puff') {
      g.globalAlpha = a * (p.faint ? .35 : .95); const s = p.s * (1 + p.t * .5);
      g.save(); g.translate(x, y); g.rotate(p.rot); g.drawImage(PUFF, -s, -s, s * 2, s * 2); g.restore();
    } else if (p.k === 'tuft') {
      g.globalAlpha = a; g.strokeStyle = p.c; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath();
      g.moveTo(x, y); g.lineTo(x + Math.cos(p.rot) * p.s, y + Math.sin(p.rot) * p.s); g.stroke();
    } else if (p.k === 'conf') {
      g.globalAlpha = a; g.save(); g.translate(x, y); g.rotate(p.rot); g.fillStyle = p.c; g.fillRect(-p.s / 2, -p.s * .32 * Math.abs(Math.cos(p.t * 8 + p.rot)), p.s, p.s * .64 * Math.abs(Math.cos(p.t * 8 + p.rot)) + 2); g.restore();
    } else if (p.k === 'button') {
      g.globalAlpha = a; g.save(); g.translate(x, y); g.rotate(p.rot);
      g.fillStyle = p.c; g.beginPath(); g.arc(0, 0, p.s, 0, 7); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, p.s - 3, 0, 7); g.stroke();
      g.fillStyle = 'rgba(0,0,0,.65)'; for (const [hx, hy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { g.beginPath(); g.arc(hx * p.s * .28, hy * p.s * .28, 3.2, 0, 7); g.fill(); }
      g.restore();
    } else {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.strokeStyle = p.c; g.lineWidth = p.s; g.beginPath();
      g.moveTo(x, y); g.lineTo(x - p.vx * .025, y - (p.vy - p.vz) * .025); g.stroke(); g.restore();
    }
  }
  g.globalAlpha = 1;
}

// floor and walls never change inside a maze, so they are composed once
function wallLayer() {
  if (G.layer && G.layerFor === G.wallArt) return G.layer;
  const c = G.layer || canvas(W, H), g = c.getContext('2d');
  g.drawImage(G.room, 0, 0);
  // far walls first so nearer ones overlap them cleanly at the joints
  G.wallArt.map((art, i) => [G.maze.walls[i], art])
    .sort((a, b) => (a[0].w > a[0].h ? a[0].y : a[0].y + a[0].h) - (b[0].w > b[0].h ? b[0].y : b[0].y + b[0].h))
    .forEach(([w, art]) => g.drawImage(art.img, w.x - art.pad, w.y - WALLH - art.pad));
  fxBake(g);
  G.layer = c; G.layerFor = G.wallArt;
  return c;
}
function drawWorld(g, noHud, noHero) {
  g.save();
  const punch = settings.shake && G.state === 'play' && !FXS.lite ? FXS.punch * .011 : 0;
  if (punch > .0005) { g.translate(W / 2, H / 2); g.scale(1 + punch, 1 + punch); g.translate(-W / 2, -H / 2); }
  g.drawImage(wallLayer(), 0, 0);
  fxLight(g);
  drawArcs(g);
  fxPosts(g);
  // walls are only ankle-high, so every toy is drawn over them, nearest last
  const items = [];
  for (const e of G.enemies) { const d = fxDrop(e, { lift: 0, sx: 1, sy: 1, alpha: 1 }); drawShadow(g, e.x, e.y + 4, (e.sturdy ? 100 : 86) * (1 - d.lift / 900), d.alpha); items.push([e.y, () => drawEnemy(g, e)]); }
  if (!noHero) {
    const h = G.hero;
    drawShadow(g, h.x, h.y + 4, 86);
    if (!h.dead) { g.save(); g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,190,90,.55)'; g.lineWidth = 7; g.beginPath(); g.ellipse(h.x, h.y + 4, 74 + Math.sin(G.t * 4) * 4, 32, 0, 0, 7); g.stroke(); g.restore(); }
    items.push([h.y + .5, () => drawHero(g)]);
  }
  items.sort((a, b) => a[0] - b[0]);
  for (const it of items) it[1]();
  drawChaser(g);
  drawBolts(g);
  drawParts(g);
  fxZapArcs(g);
  fxRings(g);
  fxMotes(g);
  g.textAlign = 'center';
  for (const p of G.popups) {
    const grow = 1 + Math.max(0, .16 - p.t) * 4;
    g.globalAlpha = clamp((1.2 - p.t) * 2, 0, 1); g.font = `900 ${Math.round(78 * grow)}px "Arial Black", Impact, sans-serif`;
    g.lineWidth = 14; g.strokeStyle = '#140d22'; g.fillStyle = p.c; g.strokeText(p.text, p.x, p.y - p.t * 130); g.fillText(p.text, p.x, p.y - p.t * 130);
  }
  g.globalAlpha = 1;
  if (!noHud) fxBubbles(g);
  fxBanner(g);
  g.restore();
  if (FXS.screen > 0 && settings.shake) { g.globalAlpha = FXS.screen; g.fillStyle = FXS.screenCol; g.fillRect(0, 0, W, H); g.globalAlpha = 1; }
  if (G.chaser && G.chaser.state === 'warn' && !noHud) { g.save(); g.strokeStyle = `rgba(255,70,40,${.35 + .3 * Math.sin(G.t * 14)})`; g.lineWidth = 46; g.strokeRect(23, 23, W - 46, 1964); g.restore(); }
  if (!noHud) drawHud(g);
}

function teddyHead(g, x, y, s) {  // face crop of the front-facing teddy sprite
  g.drawImage(IMG.hero, 90, 2 * SPR + 66, 140, 122, x - s / 2, y - s * .44, s, s * .87);
}

function label(g, text, x, y, size, col, align = 'center') {
  g.font = `900 ${size}px "Arial Black", "Segoe UI Black", Impact, sans-serif`; g.textAlign = align; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.lineWidth = size * .2; g.strokeStyle = '#120b20'; g.strokeText(text, x, y); g.fillStyle = col; g.fillText(text, x, y);
  g.textBaseline = 'alphabetic';
}

function drawHud(g) {
  const y = 2082, grad = g.createLinearGradient(0, 2010, 0, H);
  grad.addColorStop(0, 'rgba(8,6,18,0)'); grad.addColorStop(.35, 'rgba(8,6,18,.92)'); grad.addColorStop(1, 'rgba(8,6,18,1)');
  g.fillStyle = grad; g.fillRect(0, 2010, W, H - 2010);
  const reserve = Math.max(0, G.lives - 1);
  const icons = (cx, n, size) => { for (let i = 0; i < n; i++) teddyHead(g, cx + (i - (n - 1) / 2) * size * 1.08, y, size); };
  if (G.state === 'transition') {  // between mazes the score makes way for the spare teddies
    if (reserve) icons(W / 2, Math.min(6, reserve), 128); else label(g, 'LAST TEDDY', W / 2, y, 92, '#ffd36b');
  } else {
    const pop = 1 + Math.max(0, .18 - (G.t - FXS.scoreT)) * 1.6;
    g.fillStyle = 'rgba(30,18,62,.9)'; g.fillRect(W / 2 - 270, 2016, 540, 130); g.fillStyle = '#7b6ad6'; g.fillRect(W / 2 - 270, 2016, 540, 7);
    label(g, String(G.score), W / 2, y + 2, 108 * pop, '#ffd36b');
    if (G.bonusShow) label(g, `BONUS ${G.bonusShow}`, W / 2 - 620, y, 54, '#8dffb0');
    for (let i = 0; i < Math.min(6, reserve); i++) teddyHead(g, 160 + i * 110, y, 100);
    if (reserve > 6) label(g, '+' + (reserve - 6), 160 + 6 * 110, y, 54, '#ffd36b', 'left');
  }
  label(g, `GAME ${G.rules.n}  ·  MAZE ${G.mazeNo}  ·  ${SPECIES[G.wave].name.toUpperCase()}`, W - 860, y, 44, SPECIES[G.wave].c, 'right');
}

function draw() {
  if (G.state === 'load') return;
  ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
  if (G.state === 'play' || G.state === 'paused') {
    ctx.save();
    if (settings.shake && G.shake > .5 && G.state === 'play') { ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, H); ctx.translate(rr(-G.shake, G.shake), rr(-G.shake, G.shake)); }
    drawWorld(ctx);
    ctx.restore();
  } else if (G.state === 'transition') {
    const tr = G.trans, k = clamp(tr.t / tr.dur, 0, 1), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    const [dx, dy] = tr.dir;
    ctx.fillStyle = '#05040a'; ctx.fillRect(0, 0, W, H);
    if (dx || dy) { ctx.drawImage(tr.from, dx * W * e, dy * H * e); ctx.drawImage(tr.to, dx * W * (e - 1), dy * H * (e - 1)); }
    else { ctx.globalAlpha = 1; ctx.drawImage(k < .5 ? tr.from : tr.to, 0, 0); ctx.fillStyle = `rgba(5,4,10,${1 - Math.abs(k - .5) * 2})`; ctx.fillRect(0, 0, W, H); }
    drawHud(ctx);
  } else drawAttract(ctx);
}

// ------------------------------------------------------------------ attract screen: a sleeping workshop whose colours cycle
function setupDemo() {
  const open = { left: false, right: false, top: true, bottom: true };
  const maze = { walls: outerWalls(open).concat(LAYOUTS[0]()), open };
  G.demo = { maze, room: { tint: '#c46ab4', salt: 1 }, art: maze.walls.map(wallEnds), toys: [], wave: 0, t: 0 };
  for (let i = 0; i < 8; i++) {
    const lane = i % 2 ? [2760, 3640] : [220, 1540];
    G.demo.toys.push({ s: i, lane, x: lane[0] + (lane[1] - lane[0]) * ((i >> 1) + rr(.2, .8)) / 4, y: rr(1810, 1900), mx: rnd() < .5 ? -1 : 1, anim: rr(0, 4), turn: rr(1, 4) });
  }
}
function updateDemo(dt) {
  const d = G.demo; d.t += dt;
  for (const t of d.toys) {
    t.turn -= dt; t.x += t.mx * 90 * dt; t.anim += dt * 4.6;
    if (t.turn < 0 || t.x < t.lane[0] || t.x > t.lane[1]) { t.mx = t.x < t.lane[0] + 200 ? 1 : t.x > t.lane[1] - 200 ? -1 : (rnd() < .5 ? -1 : 1); t.turn = rr(2, 6); }
  }
}
function drawAttract(g) {
  const d = G.demo; if (!d) return;
  g.drawImage(d.room, 0, 0);
  const keep = G.wallArt; G.wallArt = d.art;
  d.maze.walls.forEach((w, i) => g.drawImage(d.art[i].img, w.x - d.art[i].pad, w.y - WALLH - d.art[i].pad));
  fxWireGlow(g); drawArcs(g); fxPosts(g); G.wallArt = keep;
  fxMotes(g);
  // the whole room breathes through a cycle of colours, as old attract modes did
  const hue = (Math.floor(d.t / 3.2) * 47 + 305) % 360;
  g.save(); g.globalCompositeOperation = 'color'; g.globalAlpha = .34; g.fillStyle = `hsl(${hue},65%,48%)`; g.fillRect(0, 0, W, H); g.restore();
  if (G.state === 'over') { g.fillStyle = 'rgba(10,6,20,.45)'; g.fillRect(0, 0, W, H); }
  else if (G.state !== 'title') { g.fillStyle = 'rgba(10,6,20,.66)'; g.fillRect(0, 0, W, H); }
  if (G.state === 'title') {
    const bob = Math.sin(d.t * 1.6) * 8;
    drawShadow(g, 800, 1555, 420);
    g.drawImage(IMG.p_hero, 100, 260 + bob, 1500, 1500);
    drawShadow(g, 3180, 1420, 260);
    g.drawImage(IMG.p_vac, 2720, 720 - bob * 2, 900, 900);
    [...d.toys].sort((a, b) => a.y - b.y).forEach(t => {
      drawShadow(g, t.x, t.y + 4, 100);
      sprite(g, IMG[SPECIES[t.s].id], Math.floor(t.anim) % 4, t.mx > 0 ? 1 : 3, t.x, t.y, 1.12);
    });
  }
}

// ------------------------------------------------------------------ menus
const IN_LIBRARY = /[?&]library\b/.test(location.search) && window !== parent;
// if the page is replaced by a newer version mid-game, the run carries over (paused, in a fresh maze)
function snapshot() {
  return ['play', 'paused', 'transition'].includes(G.state) ? { n: G.rules.n, score: G.score, lives: G.lives, maze: G.mazeNo, next: Number.isFinite(G.nextLife) ? G.nextLife : 0 } : {};
}
function resumeRun(d) {
  if (!d || !GAMES[d.n - 1]) return;
  newGame(d.n); G.mazeNo = d.maze - 1; enterMaze('left');
  Object.assign(G, { score: d.score, lives: d.lives, nextLife: d.next || Infinity }); setState('paused');
}
const screens = ['load', 'title', 'select', 'howto', 'settings', 'paused', 'over'];
function setState(s) {
  G.state = s;
  for (const id of screens) $('#s-' + id).classList.toggle('on', id === s);
  document.body.classList.toggle('playing', s === 'play' || s === 'transition');
  if (s === 'title') { const b = store.get('best', {}); $('#best').textContent = `GAME ${settings.game}  ·  BEST ${b['g' + settings.game] || 0}`; }
  if (s === 'over') {
    $('#o-score').textContent = G.score;
    $('#o-best').textContent = G.newBest && G.score > 0 ? 'NEW BEST FOR GAME ' + G.rules.n : `BEST FOR GAME ${G.rules.n}: ${G.best}`;
  }
  if (!['play', 'transition'].includes(s)) {
    keys.clear();
    const first = $(`#s-${s} [data-first]`) || $(`#s-${s} button`);
    if (first) setTimeout(() => first.focus(), 30);
  }
}

function describe(g) {
  return [g.bonus ? `Spare teddy every ${g.bonus.toLocaleString('en-US')}` : 'No spare teddies',
    ['No vacuum', 'Vacuum can be knocked out', 'Vacuum cannot be stopped'][g.chaser], g.shoot ? 'Plushies shoot' : 'Plushies hold fire'];
}
function gameCard(g) {
  const c = canvas(760, 250), x = c.getContext('2d');
  // spare-teddy rule
  x.drawImage(IMG.hero, 90, 2 * SPR + 66, 140, 122, 40, 20, 170, 148);
  label(x, g.bonus ? '+1' : '✕', 205, 45, g.bonus ? 58 : 80, g.bonus ? '#8dffb0' : '#ff6b6b');
  label(x, g.bonus ? g.bonus.toLocaleString('en-US') : 'NONE', 125, 212, 48, '#ffd36b');
  // vacuum
  x.globalAlpha = g.chaser ? 1 : .22; x.drawImage(IMG.p_vac, 270, -5, 220, 220); x.globalAlpha = 1;
  if (!g.chaser) label(x, '✕', 380, 100, 140, '#ff6b6b');
  label(x, ['NO VAC', 'STUNNABLE', 'UNSTOPPABLE'][g.chaser], 380, 212, 34, ['#aab', '#8fd4ff', '#ff8a5c'][g.chaser]);
  // plushies shooting
  x.drawImage(IMG.p_fox, 520, -10, 200, 200);
  if (g.shoot) {
    for (let i = 5; i >= 0; i--) { x.globalAlpha = 1 - i * .15; const r = 40 - i * 4; x.drawImage(glow('#ff8a2a'), 718 - i * 18 - r, 112 - r, r * 2, r * 2); }
    x.globalAlpha = 1; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(718, 112, 24, 9, 0, 0, 7); x.fill();
  }
  else label(x, 'z z', 710, 55, 52, '#cfd6ff');
  label(x, g.shoot ? 'SHOOTING' : 'PEACEFUL', 630, 212, 36, g.shoot ? '#ff8a5c' : '#8dffb0');
  return c;
}

function buildMenus() {
  const grid = $('#games');
  GAMES.forEach(g => {
    const b = document.createElement('button');
    b.className = 'card'; b.dataset.game = g.n;
    b.appendChild(gameCard(g));
    const t = document.createElement('div');
    t.innerHTML = `<b>GAME ${g.n}${g.n === 12 ? ' · LITTLE ONES' : ''}</b><span>${describe(g).join(' · ')}</span>`;
    b.appendChild(t);
    b.addEventListener('click', () => { settings.game = g.n; saveSettings(); markGame(); Sound.unlock(); newGame(g.n); });
    grid.appendChild(b);
  });
  markGame();
  // how to play pictures
  document.querySelectorAll('canvas[data-pic]').forEach(c => {
    const x = c.getContext('2d'), k = c.dataset.pic;
    if (k === 'move') sprite(x, IMG.hero, 3, 1, 180, 270, 1.1);
    if (k === 'fire') { sprite(x, IMG.hero, 8, 0, 130, 270, 1.1); x.drawImage(glow('#ffb23c'), 245, 140, 110, 110); x.fillStyle = '#fff'; x.fillRect(270, 188, 70, 14); }
    if (k === 'wall') { x.fillStyle = '#5864c8'; x.fillRect(20, 190, 320, 44); x.fillStyle = '#20245c'; x.fillRect(20, 234, 320, 40); x.strokeStyle = '#cdf4ff'; x.lineWidth = 8; x.beginPath(); x.moveTo(20, 212); for (let i = 1; i <= 10; i++) x.lineTo(20 + i * 32, 212 + (i % 2 ? -26 : 20) * (i < 10)); x.stroke(); }
    if (k === 'sturdy') { x.strokeStyle = '#ffd35a'; x.lineWidth = 9; x.setLineDash([22, 14]); x.beginPath(); x.ellipse(180, 262, 110, 44, 0, 0, 7); x.stroke(); sprite(x, IMG.turtle, 1, 2, 180, 262, 1.12); }
    if (k === 'vac') sprite(x, IMG.vac, 0, 1, 180, 270, 1.05);
    if (k === 'poof') { for (let i = 0; i < 18; i++) x.drawImage(PUFF, 60 + rr(0, 160), 50 + rr(0, 150), rr(60, 130), rr(60, 130)); }
  });
  SPECIES.forEach(s => {
    const f = document.createElement('figure'), c = canvas(250, 250);
    c.getContext('2d').drawImage(IMG['p_' + s.id], 0, 0, 250, 250);
    const n = document.createElement('figcaption'); n.textContent = s.name; n.style.color = s.c;
    f.append(c, n); $('#cast').appendChild(f);
  });
  // settings: each choice shows what it does
  const res = $('#res');
  [[2160, '4K', '3840 × 2160'], [1440, '1440p', '2560 × 1440'], [1080, '1080p', '1920 × 1080']].forEach(([h, name, dims]) => {
    const b = document.createElement('button'); b.className = 'card small'; b.dataset.res = h;
    // a magnified patch around Biscuit's eye, sampled at that setting's pixel density
    const c = canvas(440, 260), x = c.getContext('2d'), small = canvas(Math.round(110 * h / 2160), Math.round(65 * h / 2160));
    small.getContext('2d').drawImage(IMG.p_hero, 800, 410, 260, 154, 0, 0, small.width, small.height);
    x.imageSmoothingEnabled = false;
    x.drawImage(small, 0, 0, 440, 260);
    b.appendChild(c);
    const t = document.createElement('div'); t.innerHTML = `<b>${name}</b><span>${dims}</span>`; b.appendChild(t);
    b.addEventListener('click', () => { settings.res = h; saveSettings(); applyResolution(); refreshSettings(); Sound.blip(); });
    res.appendChild(b);
  });
  const toggles = [['sound', 'Sound effects', '🔊', '🔇'], ['music', 'Music box', '🎵', '🤫'], ['shake', 'Screen shake', '📳', '▪️']];
  toggles.forEach(([k, name, on, off]) => {
    const b = document.createElement('button'); b.className = 'card small toggle'; b.dataset.toggle = k;
    b.innerHTML = `<i></i><div><b>${name}</b><span></span></div>`;
    b.dataset.on = on; b.dataset.off = off;
    b.addEventListener('click', () => { settings[k] = !settings[k]; saveSettings(); Sound.unlock(); Sound.apply(); refreshSettings(); Sound.blip(); });
    $('#toggles').appendChild(b);
  });
  refreshSettings();
  // inside a game library's frame there is also a way back to the shelf
  if (IN_LIBRARY) for (const box of ['#s-title .col', '#s-paused', '#s-over']) {
    const b = document.createElement('button'); b.className = 'btn'; b.dataset.go = 'library'; b.textContent = 'BACK TO DOS';
    box.startsWith('#s-title') ? $(box).insertBefore(b, $('#best')) : $(box).appendChild(b);
  }
  document.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => {
    Sound.unlock(); Sound.blip();
    const to = b.dataset.go;
    if (to === 'play') newGame(settings.game);
    else if (to === 'resume') setState('play');
    else if (to === 'full') toggleFull();
    else if (to === 'library') { Sound.vacLevel(0); parent.postMessage({ type: 'library:exit' }, location.origin); }
    else if (to === 'quit') { Sound.vacLevel(0); setState('title'); }
    else setState(to);
  }));
}
function markGame() { document.querySelectorAll('#games .card').forEach(c => { const sel = +c.dataset.game === settings.game; c.classList.toggle('sel', sel); sel ? c.setAttribute('data-first', '') : c.removeAttribute('data-first'); }); }
function refreshSettings() {
  document.querySelectorAll('#res .card').forEach(c => c.classList.toggle('sel', +c.dataset.res === settings.res));
  document.querySelectorAll('#toggles .card').forEach(c => {
    const on = settings[c.dataset.toggle];
    c.classList.toggle('sel', on); c.querySelector('i').textContent = on ? c.dataset.on : c.dataset.off; c.querySelector('span').textContent = on ? 'On' : 'Off';
  });
}

function pause() { if (G.state === 'play') { Sound.vacLevel(0); setState('paused'); } }
function toggleFull() {
  const d = document;
  if (d.fullscreenElement) d.exitFullscreen();
  else if (d.documentElement.requestFullscreen) d.documentElement.requestFullscreen().catch(() => {});
}
function applyResolution() { cv.height = settings.res; cv.width = Math.round(settings.res * 16 / 9); }
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  $('#stage').style.transform = `translate(${(innerWidth - W * s) / 2}px, ${(innerHeight - H * s) / 2}px) scale(${s})`;
}

function moveFocus(dx, dy) {  // arrow keys and pads walk the buttons by where they are on screen
  const all = [...document.querySelectorAll('.screen.on button')];
  if (!all.length) return;
  const cur = all.includes(document.activeElement) ? document.activeElement : null;
  if (!cur) { all[0].focus(); return; }
  const c = cur.getBoundingClientRect(), cx = c.x + c.width / 2, cy = c.y + c.height / 2;
  let best = null, score = Infinity;
  for (const b of all) {
    if (b === cur) continue;
    const r = b.getBoundingClientRect(), ox = r.x + r.width / 2 - cx, oy = r.y + r.height / 2 - cy;
    const along = ox * dx + oy * dy, across = Math.abs(ox * dy) + Math.abs(oy * dx);
    if (along > 4 && along + across * 3 < score) { score = along + across * 3; best = b; }
  }
  if (best) { best.focus(); Sound.blip(); }
}

function bindInput() {
  addEventListener('keydown', e => {
    Sound.unlock();
    const playing = G.state === 'play' || G.state === 'transition';
    if (e.code === 'KeyF' && !e.repeat) return toggleFull();
    if (playing) {
      if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { e.preventDefault(); return pause(); }
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
      keys.add(e.code);
    } else {
      const nav = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] }[e.code];
      if (nav) { e.preventDefault(); moveFocus(...nav); }
      if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) setState(G.state === 'paused' ? 'play' : 'title');
      if (e.repeat && (e.code === 'Space' || e.code === 'Enter')) e.preventDefault();  // a held fire key must not press menu buttons
    }
  });
  addEventListener('keyup', e => { keys.delete(e.code); if (e.code === 'Space' && G.state !== 'play') e.preventDefault(); });
  addEventListener('blur', () => { keys.clear(); pause(); });
  addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  addEventListener('pointerdown', () => Sound.unlock());
  // touch stick and fire button
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  const stick = $('#stick');
  const move = e => {
    const r = stick.getBoundingClientRect(), x = (e.clientX - r.x) / r.width * 2 - 1, y = (e.clientY - r.y) / r.height * 2 - 1;
    if (hyp(x, y) < .2) { touch.x = touch.y = 0; return; }
    const d = DIRS[dirOf(x, y)]; touch.x = Math.round(d[0]); touch.y = Math.round(d[1]);
  };
  stick.addEventListener('pointerdown', e => { stick.setPointerCapture(e.pointerId); move(e); });
  stick.addEventListener('pointermove', e => { if (stick.hasPointerCapture(e.pointerId)) move(e); });
  for (const ev of ['pointerup', 'pointercancel']) stick.addEventListener(ev, () => { touch.x = touch.y = 0; });
  const fire = $('#tfire');
  fire.addEventListener('pointerdown', e => { fire.setPointerCapture(e.pointerId); touch.fire = true; });
  for (const ev of ['pointerup', 'pointercancel']) fire.addEventListener(ev, () => { touch.fire = false; });
  $('#tpause').addEventListener('click', pause);
}

function pollPad() {
  const gp = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(Boolean);
  if (!gp) { pad.x = pad.y = pad.rx = pad.ry = 0; pad.fire = false; return; }
  const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed), ax = i => gp.axes[i] || 0;
  const eight = (x, y) => hyp(x, y) < .38 ? [0, 0] : DIRS[dirOf(x, y)].map(Math.round);
  let [x, y] = eight(ax(0), ax(1));
  x = (b(15) ? 1 : 0) - (b(14) ? 1 : 0) || x; y = (b(13) ? 1 : 0) - (b(12) ? 1 : 0) || y;
  const edge = (px, py) => { if ((px && px !== pad.x) || (py && py !== pad.y)) moveFocus(px, px ? 0 : py); };
  if (G.state !== 'play' && G.state !== 'transition') edge(x, y);
  pad.x = x; pad.y = y; [pad.rx, pad.ry] = eight(ax(2), ax(3));
  pad.fire = b(0) || b(2) || b(5) || b(7);
  const pressed = gp.buttons.map(q => q.pressed), hit = i => pressed[i] && !pad.prev[i];
  if (G.state === 'play' && hit(9)) pause();
  else if (G.state === 'paused' && hit(9)) setState('play');
  else if (G.state !== 'play' && G.state !== 'transition') {
    if (hit(0) && document.activeElement) document.activeElement.click();
    if (hit(1)) setState(G.state === 'paused' ? 'play' : 'title');
  }
  pad.prev = pressed;
}

let last = 0, acc = 0;
function loop(now) {
  requestAnimationFrame(loop);
  acc += Math.min(.1, (now - last) / 1000 || 0); last = now;
  if (G.manual) return;
  pollPad();
  if (G.state === 'play' && !document.hidden && FXS.lite < 2) {
    const ms = now - (FXS.lastFrame || now); FXS.lastFrame = now;
    if (ms > 0 && ms < 250) { FXS.avg = (FXS.avg || 17) * .97 + ms * .03; FXS.slow = FXS.avg > 29 ? (FXS.slow || 0) + ms : 0; if (FXS.slow > 3000) { FXS.lite++; FXS.slow = 0; FXS.avg = 17; } }
  } else FXS.lastFrame = 0;
  while (acc >= DT) { update(DT); acc -= DT; }
  draw();
  Sound.music();
}

async function boot() {
  cv = $('#c'); ctx = cv.getContext('2d');
  applyResolution(); fit(); addEventListener('resize', fit);
  bindInput(); setState('load');
  await K3.pictures(p => { $('#bar i').style.width = (p * 100).toFixed(0) + '%'; });
  makeStatics(); buildMenus(); setupDemo();
  setState('title');
  const hot = window.claude && window.claude.hot;
  if (hot) { if (hot.snapshot) hot.snapshot(snapshot); if (hot.ready) hot.ready(resumeRun); else resumeRun(hot.data); }
  requestAnimationFrame(loop);
}
// hooks used by the automated tests
window.PV = { FXS, snapshot, resumeRun, G, GAMES, SPECIES, Sound, settings, newGame, setState, draw, update, hitsWall, makeMaze, reachable, MZ, ENTRY,
  step(seconds, input) { G.forced = input || { x: 0, y: 0, fire: false }; for (let i = 0; i < Math.round(seconds / DT); i++) update(DT); G.forced = null; },
  seed(n) { seed = n >>> 0; } };
if (!window.K3wait) boot().catch(e => { $('#s-load').textContent = 'The game could not start: ' + e.message; });

