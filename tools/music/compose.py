#!/usr/bin/env python3
"""موسیقی بازی: آهنگ‌ها این‌جا نوشته و با سازهای ساختگی نواخته می‌شوند.
   اجرا:  python3 tools/music/compose.py [نام آهنگ ...]     (numpy، scipy و ffmpeg لازم است)
   خروجی: app/src/main/assets/www/music/*.ogg — همه‌ی نت‌ها و صداها ساخته‌ی همین فایل است؛ هیچ نمونه‌ی آماده‌ای به کار نرفته."""
import os, subprocess, sys, zlib
import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '../../app/src/main/assets/www/music')
FFMPEG = os.environ.get('FFMPEG', 'ffmpeg')

# گام‌ها به سنت؛ ۱۴۰ تا ۱۵۰ یعنی کُرن
MODE = {
    'shur': [0, 150, 300, 500, 700, 800, 1000], 'dashti': [0, 150, 300, 500, 685, 800, 1000], 'nava': [0, 200, 300, 500, 700, 850, 1000],
    'segah': [0, 150, 350, 500, 650, 850, 1050], 'chahargah': [0, 140, 390, 500, 700, 840, 1090], 'homayun': [0, 140, 400, 500, 700, 800, 1000],
    'esfahan': [0, 200, 300, 500, 700, 840, 1100], 'mahur': [0, 200, 400, 500, 700, 900, 1100],
}
rng = np.random.default_rng(1)
def band(x, lo, hi, order=2): return sosfilt(butter(order, [lo / (SR / 2), min(.98, hi / (SR / 2))], 'band', output='sos'), x)
def low(x, f, order=2): return sosfilt(butter(order, min(.98, f / (SR / 2)), output='sos'), x)
def high(x, f, order=2): return sosfilt(butter(order, f / (SR / 2), 'high', output='sos'), x)
def T(d): return np.arange(int(d * SR)) / SR
def fades(x, a=.002, r=.02):
    n, m = max(1, int(a * SR)), max(1, int(r * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, min(n, len(x)))[:len(x[:n])]
    m = min(m, len(x)); x[-m:] *= np.linspace(1, 0, m); return x

# ---------- سازها ----------
def pluck(f, dur, vel, bright=1., decay=1., courses=((0, 1),), click=.12, body=(300, 900), n=16, inh=.00012):
    """زه زخمه‌ای: هارمونیک‌هایی که هرچه بالاترند زودتر خاموش می‌شوند"""
    t = T(dur); y = np.zeros_like(t); point = .18
    for cents, g in courses:
        ff = f * 2 ** (cents / 1200)
        for k in range(1, n + 1):
            fk = ff * k * np.sqrt(1 + inh * k * k)
            if fk > 13000: break
            amp = np.sin(np.pi * k * point) / k ** (1.35 - .35 * bright * vel)
            tau = decay * 2.4 / (1 + .42 * k * (f / 300) ** .5)
            y += g * amp * np.exp(-t / tau) * np.sin(2 * np.pi * fk * t + k * .7)
    m = int(.018 * SR); c = rng.standard_normal(m) * np.exp(-np.arange(m) / (m * .22)); y[:m] += click * vel * band(c, 900, 5200)[:len(y[:m])]
    return fades((y * .7 + .5 * band(y, *body)) * vel, .0012, min(.12, dur * .3))
def santur(f, dur, vel): return pluck(f, max(dur, 1.9), vel, 1.25, 1.1, ((-3, .5), (0, .55), (2.6, .5)), .2, (700, 2600), 14, .0002) * .5
def setar(f, dur, vel): return pluck(f, max(dur, .9), vel, 1.05, .62, ((-2, .6), (2, .6)), .2, (420, 1500), 18) * .62
def tar(f, dur, vel): return np.tanh(1.5 * pluck(f, max(dur, .7), vel, 1.35, .5, ((-3, .6), (3, .6)), .3, (500, 1900), 20)) * .55
def oud(f, dur, vel): return low(pluck(f, max(dur, 1.3), vel, .7, .8, ((-2, .6), (2, .6)), .14, (120, 520), 12), 2600) * .95
def bell(f, dur, vel):
    t = T(max(dur, 2.6)); return fades(sum(a * np.exp(-t / d) * np.sin(2 * np.pi * f * r * t) for r, a, d in ((1, 1, 1.1), (2.01, .5, .8), (2.76, .42, .55), (5.4, .2, .25), (8.9, .08, .12))) * vel * .3, .001, .2)
def glide(f, dur, prev, vib, rate, depth_at):
    t = T(dur); start = f if prev is None else prev; g = np.exp(-t / .045); base = f * (start / f) ** g
    return t, base * 2 ** (vib / 1200 * np.clip((t - depth_at) / .35, 0, 1) * np.sin(2 * np.pi * rate * t + rng.uniform(0, 1)))
def ney(f, dur, vel, prev=None):
    t, ff = glide(f, dur, prev or f * .955, 17, 4.9, .28); ph = 2 * np.pi * np.cumsum(ff) / SR
    env = np.minimum(1, t / .07) * np.minimum(1, np.maximum(0, (dur - t) / .1)) * (1 + .1 * np.sin(2 * np.pi * 4.9 * t))
    tone = np.sin(ph) + .42 * np.sin(2 * ph + .4) + .2 * np.sin(3 * ph) + .07 * np.sin(4 * ph) + .04 * np.sin(5 * ph)
    air = rng.standard_normal(len(t)); air = band(air, max(200, f * .9), min(9000, f * 3.2)) * .32 + high(air, 3500) * .035
    puff = np.exp(-t / .05) * .5
    return low((tone * .34 + air * (.3 + puff)) * env * vel, 6500) * .62
def kaman(f, dur, vel, prev=None):
    t, ff = glide(f, dur, prev or f * .975, 22, 5.6, .16); ph = 2 * np.pi * np.cumsum(ff) / SR; y = 0
    for k in range(1, 19):
        if f * k > 11000: break
        y = y + np.sin(k * ph + k * k * .3) / k ** 1.05
    y = .5 * low(y, 1500) + .5 * band(y, 480, 1150) + .4 * band(y, 1900, 3300)
    env = np.minimum(1, t / .09) * np.minimum(1, np.maximum(0, (dur - t) / .09)); bow = band(rng.standard_normal(len(t)), 1500, 6000) * .035
    return (y * .42 + bow) * env * vel * .55
def hum(f, dur, vel, prev=None):
    t = T(dur); y = 0
    for c in (-7, 0, 6, 1201):
        ff = f * 2 ** (c / 1200) * (1 + .0022 * np.sin(2 * np.pi * (.17 + abs(c) % 5 * .03) * t + c)); ph = 2 * np.pi * np.cumsum(ff) / SR
        for k in range(1, 11): y = y + (.4 if c > 100 else 1) * np.sin(k * ph + c) / k ** 1.3 * (1.5 if 380 < f * k < 720 or 900 < f * k < 1250 else .55)
    env = np.minimum(1, t / min(1.4, dur * .4)) * np.minimum(1, np.maximum(0, (dur - t) / min(1.6, dur * .4)))
    return low(y, 2400) * env * vel * .13
def dum(vel):
    t = T(.55); f = 78 + 46 * np.exp(-t / .028); return fades((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .16) + .16 * low(rng.standard_normal(len(t)), 900) * np.exp(-t / .02)) * vel * .95, .001, .1)
def tak(vel):
    t = T(.18); return fades((np.sin(2 * np.pi * 415 * t) * np.exp(-t / .03) * .45 + band(rng.standard_normal(len(t)), 1500, 7000) * np.exp(-t / .022) * .5) * vel * .62)
def daf(vel):
    t = T(.75); f = 92 + 34 * np.exp(-t / .03); ring = high(rng.standard_normal(len(t)), 5200) * (np.exp(-t / .11) * .22 + np.exp(-((t - .05) / .03) ** 2) * .12)
    return fades((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .2) + band(rng.standard_normal(len(t)), 200, 1300) * np.exp(-t / .035) * .3 + ring) * vel * .85, .001, .1)
def ring(vel):
    t = T(.3); return fades(high(rng.standard_normal(len(t)), 6000) * (np.exp(-t / .07) + .5 * np.exp(-((t - .07) / .02) ** 2)) * vel * .17)
def deep(vel):
    t = T(1.5); f = 48 + 40 * np.exp(-t / .05); return fades((np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .5) + .25 * low(rng.standard_normal(len(t)), 260) * np.exp(-t / .09)) * vel * 1.05, .002, .3)

# نام ساز: (تابع، اکتاو، بلندی، چپ/راست، پژواک، کشیده؟)
VOICE = {
    'santur': (santur, 1, .40, -.32, .42, 0), 'setar': (setar, 0, .62, .22, .3, 0), 'tar': (tar, 0, .52, .3, .26, 0), 'oud': (oud, -1, .72, .05, .22, 0), 'bell': (bell, 2, .3, -.1, .6, 0),
    'ney': (ney, 1, .62, .12, .55, 1), 'kaman': (kaman, 0, .62, -.18, .42, 1), 'hum': (hum, -1, .8, 0, .6, 1),
}
HIT = {'D': (dum, .62, -.06), 't': (tak, .42, .16), 'k': (tak, .2, .24), 'F': (daf, .6, -.12), 'j': (ring, .55, .3), 'B': (deep, .8, 0), 'b': (deep, .42, 0)}

class Mix:
    def __init__(s, sec): n = int(sec * SR); s.dry = np.zeros((2, n)); s.wet = np.zeros((2, n))
    def put(s, x, at, gain=1., pan=0., send=.3):
        i = max(0, int(at * SR)); n = min(len(x), s.dry.shape[1] - i)
        if n <= 0: return
        for c, g in ((0, np.cos((pan + 1) * np.pi / 4)), (1, np.sin((pan + 1) * np.pi / 4))): s.dry[c, i:i + n] += x[:n] * gain * g * 1.35; s.wet[c, i:i + n] += x[:n] * gain * send * (.5 + .5 * g)
    def out(s, room, damp):
        t = T(room * 1.25); res = s.dry
        for c in (0, 1):
            ir = rng.standard_normal(len(t)) * np.exp(-t * 6.9 / room); ir[:int(.014 * SR)] *= .15; ir = low(ir, damp); ir = high(ir, 160); ir /= np.sqrt((ir ** 2).sum())
            res[c] += fftconvolve(s.wet[c], ir)[:res.shape[1]] * .9
        res = high(res, 32); return res

def notes(text):
    """«درجه:کشش»؛ r سکوت، ~ تحریر، ' اکتاو بالا، , اکتاو پایین"""
    out = []
    for w in text.split():
        d, l = w.split(':'); orn = '~' in d; up = d.count("'") - d.count(','); d = d.strip("~',")
        out.append((None if d == 'r' else int(d) + 7 * up, float(l), orn))
    return out
def hz(tr, deg): o, k = divmod(deg, 7); return tr['hz'] * 2 ** (o + MODE[tr['mode']][k] / 1200)

def play(mix, tr, sec, at, phrase, voice, vel, orn):
    fn, octv, gain, pan, send, held = VOICE[voice]; u = tr['unit']; prev = None; t = at
    for i, (deg, l, trill) in enumerate(notes(phrase)):
        d = l * u; jig = rng.normal(0, .006)
        if deg is None: t += d; prev = None; continue
        f = hz(tr, deg) * 2 ** (octv + sec.get('oct', 0)); v = vel * (1.06 if i == 0 else 1) * rng.uniform(.86, 1.04)
        if held:
            x = fn(f, d * 1.04 + .06, v, prev); mix.put(x, t + jig, gain, pan, send)
            if trill and d > .5:   # تحریر: پرش‌های کوتاه به نت بالا
                for k in range(3): mix.put(fn(hz(tr, deg + 1) * 2 ** (octv + sec.get('oct', 0)), .09, v * .55), t + d * .42 + k * .13, gain, pan, send)
            prev = f
        elif (trill or (d > .85 and rng.random() < orn * .5)) and voice in ('santur', 'tar', 'setar'):   # ریز
            r = .072 if voice != 'santur' else .083; n = max(3, int(d / r))
            for k in range(n): mix.put(fn(f, .5, v * (.34 + .4 * np.sin(np.pi * (k + 1) / (n + 1))) * (1 if k % 2 else .8)), t + k * d / n + rng.normal(0, .003), gain, pan, send)
        else:
            if rng.random() < orn * .4 and d > .24: mix.put(fn(hz(tr, deg + 1) * 2 ** (octv + sec.get('oct', 0)), .3, v * .42), t - .055, gain, pan, send)
            mix.put(fn(f, d * 1.5, v), t + jig, gain, pan, send)
            if voice == 'santur' and rng.random() < orn * .45: mix.put(fn(f / 2, d * 1.4, v * .4), t + d * .5, gain, pan - .1, send)
        t += d
    return t

def beats(phrase): return sum(l for _, l, _ in notes(phrase))

def render(name):
    global rng
    tr = TRACKS[name]; rng = np.random.default_rng(zlib.crc32(name.encode())); u = tr['unit']; plan = []; t = tr.get('lead', .4)
    for s in tr['form']:
        ph = tr[s['m']] if s.get('m') else None; n = beats(ph) if ph else s['bars'] * tr['bar']; plan.append((s, ph, t, n)); t += n * u
        if ph: assert abs(n / tr['bar'] - round(n / tr['bar'])) < 1e-6, (name, s['m'], n, tr['bar'])
    total = t + tr['room'] + 3.2; mix = Mix(total)
    for s, ph, at, n in plan:
        if ph:
            for i, v in enumerate(s['by']): play(mix, tr, {**s, 'oct': s.get('oct', 0) + (s.get('octs') or [0] * 9)[i]}, at + (.012 * i), ph, v, s.get('v', .8) * (1 if i == 0 else .72), s.get('orn', .3) if i == 0 else .1)
        if s.get('under') is not None:
            u2 = tr[s['under']]; k = 0
            while k < n - 1e-6: play(mix, tr, {'oct': 0}, at + k * u, u2, s.get('ubv', tr.get('ub', 'oud')), s.get('uv', .6), 0); k += beats(u2)
        if s.get('drum'):
            pat = tr['drum'][s['drum']]; steps = pat.replace(' ', ''); div = tr.get('div', 1)
            for k in range(int(n * div)):
                h = steps[k % len(steps)]
                if h == 'R':
                    for q in range(4): mix.put(tak(.3 + .12 * q), at + (k + q / 4) * u / div, .4, .18, .2)
                elif h in HIT: fn, g, pan = HIT[h]; mix.put(fn(rng.uniform(.84, 1.) * s.get('dv', 1)), at + k * u / div + rng.normal(0, .005), g, pan, .2)
        if s.get('pad'):
            for k, deg in enumerate(s['pad']): d = n * u / len(s['pad']); mix.put(hum(hz(tr, deg) / 2, d + 1.4, s.get('pv', .6)), at + k * d - .2, .8, 0, .6); mix.put(hum(hz(tr, deg + 4) / 2, d + 1.4, s.get('pv', .6) * .55), at + k * d - .1, .7, .3 - .6 * (k % 2), .6)
    y = mix.out(tr['room'], tr.get('damp', 5200))
    rms = np.sqrt(np.mean(y[:, :int(t * SR)] ** 2)); y *= 10 ** (tr.get('db', -19.5) / 20) / rms; y = np.tanh(y * 1.15) / 1.15; k = int(2.6 * SR); y[:, -k:] *= np.linspace(1, 0, k) ** 1.5
    os.makedirs(OUT, exist_ok=True); pcm = (np.clip(y, -1, 1).T * 32000).astype('<i2').tobytes(); path = os.path.join(OUT, name + '.ogg')
    subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libopus', '-b:a', '48k', '-vbr', 'on', path], input=pcm, check=True)
    print(f'{name:10} {total:6.1f}s  peak {np.abs(y).max():.2f}  {os.path.getsize(path) // 1024} KB', flush=True)

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from score import TRACKS   # نت‌ها در score.py
if __name__ == '__main__':
    for n in sys.argv[1:] or TRACKS: render(n)
