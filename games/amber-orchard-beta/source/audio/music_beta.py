# Amber Orchard Beta: the same tunes, newly arranged for a small orchard band.
# Strings and a hummed choir hold the chords, a wooden flute carries the tune, a celesta and harp ring the
# patterns, pizzicato bass walks under it, and frame drums and a big drum come in as the danger grows.
# Every loop is twice as long as the classic one: the second time round the tune moves up and a cello answers it.
# python3 music_beta.py [out folder]   Produced by Jack Orville Rose Jr
import json, sys, os
import synth
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/work/ab/source/game/public/audio'
os.makedirs(OUT, exist_ok=True); synth.OUT = OUT
from music3 import *  # tunes (P), harp, wood, deg, H, rms
synth.OUT = OUT
def flute(f, d, a=.07, r=.18):  # breathy and round, with a little vibrato that grows into long notes
    n = int((d+r)*SR); t = np.arange(n)/SR; vib = .0045*np.sin(2*np.pi*5.1*t)*np.minimum(1, t/.4); ph = 2*np.pi*f*(t+np.cumsum(vib)/SR)
    x = np.sin(ph)+.18*np.sin(2*ph+.3)+.06*np.sin(3*ph); x += filt(rng.standard_normal(n), 'bandpass', [min(f*.9, 9000), min(f*2.2, 15000)])*.12
    return x*np.minimum(1, t/a)*np.minimum(1, np.maximum(0, (n/SR-t)/r))*.20
def celesta(f, d=1.6): return bell(f, d, .7, .45)
def pizz(f, d=.6): t = T(d); return harp(f, d, .25)*np.exp(-t*3.5)
def cello(f, d, a=.12, r=.3):
    n = int((d+r)*SR); t = np.arange(n)/SR; vib = .004*np.sin(2*np.pi*5.4*t)*np.minimum(1, t/.5); ph = (f*(t+np.cumsum(vib)/SR)) % 1
    x = filt(2*ph-1, 'lowpass', min(f*6, 4000), 2); return x*np.minimum(1, t/a)*np.minimum(1, np.maximum(0, (n/SR-t)/r))*.16
def frame(d=.35): t = T(d); return (np.sin(2*np.pi*130*t*(1+.4*np.exp(-t/.02)))*np.exp(-t/.09)+filt(noise(d), 'bandpass', [300, 2500])*np.exp(-t/.03)*.5)*.6
def taiko(d=.9): return drum(46, d, 1.3, .45)
def theme(name):
    bpm, root, mode, ch, A, B, bass, grid = P[name]; bars = 32; L = [Track(bpm, bars) for _ in range(3)]; calm, tense, danger = L; b = calm.b; D = lambda q, o=0: H(deg(root+12*o, mode, q)); r = np.random.default_rng(9)
    CH = ch+ch
    for i in range(0, 32, 2):
        c = CH[i]
        for q, o, p in ((0, 0, -.4), (2, 0, 0), (4, 0, .4), (0, -1, 0)): calm.add(strings(D(c+q, o+1), 8.2*b, .9, 1.1, 1500 if i < 16 else 2100), i*4, .24 if o >= 0 else .30, p, .45)
        calm.add(choir(D(c+4, 1), 8.2*b, .9, 1.2), i*4, .22 if i >= 16 else .12, .2, .55)
    for i, c in enumerate(CH):
        for j in range(8):
            q = grid[j]+c
            if j % 2 == 0 or i >= 16: calm.add(celesta(D(q, 2), 1.4), i*4+j*.5, (.42 if j % 4 == 0 else .28)*r.uniform(.85, 1.1), .5*np.sin(j*1.3), .45)
            if j % 2: calm.add(harp(D(q, 1), 2.0, .35), i*4+j*.5+.01, .30, -.45*np.sin(j), .35)
    for half, sh in ((0, 0), (64, 1)):
        for bt, ln, d in A: calm.add(flute(D(d, 1+sh), ln*b*.95), half+bt, .55, .1, .45)
        for bt, ln, d in B: calm.add(flute(D(d, 1+sh), ln*b*.95), half+bt+32, .58, -.1, .45)
    for bt, ln, d in B: calm.add(cello(D(d-7, 0), ln*b*.95), 64+bt, .5, -.3, .4)  # the answer, second time round
    for i, c in enumerate(CH):
        for bt, ln, d in bass: tense.add(pizz(D(c+d, -1), min(.9, ln*b)), i*4+bt, 1.3, 0, .15)
        for j in range(4): tense.add(frame(.3), i*4+j, .65 if j % 2 == 0 else .4, -.2+.4*(j % 2), .2)
        for j in range(8): tense.add(shaker(.08), i*4+j*.5+.25, .45, .4, .1)
        if name == 'hollow':
            for j in range(4): tense.add(wood(820 if j % 2 else 640, .08), i*4+j+.5, .35, .3, .35)
        if i % 4 == 2: tense.add(strings(D(c+7, 1), 7.6*b, .05, .4, 2600), i*4, .22, .45, .35)
    for i, c in enumerate(CH):
        kick = (0, 1.5, 2, 3.5) if name in ('sky', 'root') else (0, 2, 2.75)
        for bt in kick: danger.add(taiko(.7), i*4+bt, .95, 0, .18)
        for bt in (1, 3): danger.add(frame(.25), i*4+bt, .9, .15, .25); danger.add(crunch(.12), i*4+bt, .35, -.2, .2)
        for j in range(16): danger.add(tick(.04), i*4+j*.25, .35 if j % 4 else .6, .4*np.sin(j), .05)
        for j in range(8): danger.add(cello(D(c+[0, 0, 7, 0, 4, 0, 7, 4][j], -1), .42*b, .01, .05), i*4+j*.5, .9, .2*(-1)**j, .12)
        for q in (0, 2, 4): danger.add(strings(D(c+q, 1), 3.7*b, .06, .25, 2800), i*4, .26, (-.4, 0, .4)[q//2], .35)
    for bt, ln, d in A[-6:]+[(x+32, l, y) for x, l, y in B]: danger.add(flute(D(d, 2), ln*b*.9), bt+64, .30, .2, .4); danger.add(flute(D(d, 2), ln*b*.9), bt, .22, .2, .4)
    S = [x.done(2.6) for x in L]
    for x, nm, g in zip(S, ('calm', 'tense', 'danger'), (1.0, .84, .92)): y = x*(.105*g/rms(x)); save(f'n_{name}_{nm}', np.tanh(y*1.05)/1.05, 112, norm=False, wrap=.25)
    print(name, flush=True); return name, dict(bpm=bpm, bars=bars, len=calm.n/SR)
def small(k):
    if k == 'menu':
        t = Track(76, 16); root, mode = 50, 'mix'; D = lambda q, o=0: H(deg(root+12*o, mode, q))
        for i, c in enumerate([0, 0, 3, 3, 6, 6, 0, 0]*2):
            if i % 2 == 0:
                for q, p in ((0, -.4), (2, 0), (4, .4)): t.add(strings(D(c+q, 1), 8.4*t.b, 1.2, 1.4, 1400), i*4, .24, p, .5)
                t.add(choir(D(c, 1), 8.4*t.b, 1.4, 1.5), i*4, .14, 0, .6)
            for j, q in enumerate((0, 4, 7, 9, 11, 9, 7, 4)): t.add(celesta(D(c+q, 2), 1.6), i*4+j*.5, .34, .5*np.sin(j), .5)
        for half in (0, 32):
            for bt, ln, d in P['grove'][4]: t.add(flute(D(d, 1 + (half > 0)), ln*t.b*.95), bt+half, .5, .1, .5)
        y = t.done(3.4); y *= .10/rms(y); save('n_menu', np.tanh(y), 112, norm=False, wrap=.25); return k, dict(bpm=76, bars=16, len=t.n/SR)
    if k == 'victory':
        t = Track(112, 12); root, mode = 50, 'maj'; D = lambda q, o=0: H(deg(root+12*o, mode, q))
        for i, c in enumerate([0, 3, 4, 0, 5, 3, 4, 0, 3, 4]):
            for j in range(8): t.add(celesta(D(c+[0, 4, 7, 11, 9, 7, 11, 14][j], 2), 1.6), i*4+j*.5, .45, .6*np.sin(j), .4, False)
            for q in (0, 2, 4): t.add(strings(D(c+q, 1), 3.9*t.b, .1, .4, 2600), i*4, .3, (q-2)*.25, .4, False)
            t.add(pizz(D(c, -1), .8), i*4, .9, 0, .2, False)
            for bt in (0, 1.5, 2, 3): t.add(taiko(.6), i*4+bt, .55, 0, .2, False); t.add(frame(.25), i*4+bt+.5, .5, .3, .15, False)
        for bt, ln, d in P['sky'][4]: t.add(flute(D(d, 1), ln*t.b*.9), bt, .6, .1, .4, False)
        for j in range(22): t.add(harp(D(j, 1), 4, .6), 40+j*.09, .6, -.6+j*.055, .5, False)
        y = t.done(3); n = int(2.5*SR); y[:, -n:] *= np.linspace(1, 0, n)**2; y *= .12/rms(y); save('n_victory', np.tanh(y), 112, norm=False); return k, dict(bpm=112, len=t.n/SR)
    t = Track(66, 5); D = lambda q, o=0: H(deg(45+12*o, 'dor', q))
    for q, p in ((0, -.3), (2, .3)): t.add(strings(D(q, 0), 14*t.b, 1, 4, 1200), 0, .4, p, .5, False)
    for j, (bt, d) in enumerate([(0, 11), (1, 9), (2, 8), (3, 7), (5, 4), (6, 5), (7, 4), (9, 0)]): t.add(flute(D(d, 1), 1.0*t.b), bt, .6, .3*np.sin(j), .55, False)
    y = t.done(3.4); n = int(3*SR); y[:, -n:] *= np.linspace(1, 0, n)**2; save('n_over', y, 96, .7); return None
if __name__ == '__main__':
    only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    info = {}
    for k in P:
        if not only or k in only: n, d = theme(k); info[n] = d
    for k in ('menu', 'victory', 'over'):
        if not only or k in only:
            r = small(k)
            if r: info[r[0]] = r[1]
    json.dump(info, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'music_beta.json'), 'w'), indent=1); print('done', flush=True)
