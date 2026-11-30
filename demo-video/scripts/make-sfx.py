"""Synthesises the demo's sound effects (original, so free to use anywhere) as 48 kHz WAVs."""
import sys, wave
from pathlib import Path
import numpy as np

SR = 48000
OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d * SR)) / SR

def save(name, x, peak_db=-6.0):
    x = np.asarray(x, np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * 10 ** (peak_db / 20)
    fade = min(len(x), int(0.004 * SR)); x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(str(OUT / name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f"{name}: {len(x)/SR:.2f}s")

def lowpass(x, cutoff):  # one-pole, cutoff per sample (Hz)
    cutoff = np.broadcast_to(cutoff, x.shape)
    a = 1 - np.exp(-2 * np.pi * cutoff / SR); y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s += a[i] * (x[i] - s); y[i] = s
    return y

def highpass(x, cutoff): return x - lowpass(x, cutoff)

def tone(f0, d, f1=None, decay=8.0, partials=((1, 1.0),)):
    t = T(d); f = np.full_like(t, f0) if f1 is None else f0 * (f1 / f0) ** (t / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return sum(a * np.sin(k * ph) for k, a in partials) * np.exp(-decay * t)

def whoosh(d, lo, hi, rise=0.5):
    t = T(d); n = rng.standard_normal(len(t))
    sweep = np.where(t < d * rise, lo + (hi - lo) * (t / (d * rise)), hi + (lo - hi) * ((t - d * rise) / (d * (1 - rise))))
    env = np.sin(np.pi * t / d) ** 2
    return highpass(lowpass(n, sweep), 150) * env

# scene change: a soft, short swoosh
save("whoosh-soft.wav", whoosh(0.45, 300, 3500, 0.55), -9)
# the long video splitting into Shorts / upload done: a longer whoosh that rises
up = whoosh(0.7, 250, 6000, 0.8); save("whoosh-up.wav", up, -8)
# a file landing: low, soft thud
t = T(0.25); save("drop.wav", tone(110, 0.25, 55, 18) + 0.15 * lowpass(rng.standard_normal(len(t)), 400) * np.exp(-30 * t), -8)
# a stage ticked off: tiny, high
save("tick.wav", tone(2200, 0.05, 1800, 90) + 0.3 * tone(4400, 0.05, None, 140), -16)
# Shorts appearing / a hashtag added: a bubbly pop
t = T(0.12); save("pop.wav", tone(900, 0.12, 380, 30) + 0.2 * highpass(rng.standard_normal(len(t)), 3000) * np.exp(-200 * t), -9)
# a hook dropped: a soft, muted "bonk" going down (wooden, not a buzzer)
mar = ((1, 1.0), (4, .18), (9.2, .04))  # marimba-like: warm, never bell-like
save("error-soft.wav", lowpass(tone(392, 0.16, 330, 22, mar), 2500), -11)
# a hook confirmed: two warm marimba notes going up (G5, C6)
d1, d2 = tone(784, 0.35, None, 11, mar), tone(1046.5, 0.6, None, 8, mar)
x = np.zeros(int(0.75 * SR)); x[:len(d1)] += d1; k = int(.1 * SR); x[k:k + len(d2)] += d2
save("ding-success.wav", x, -10)
# saved: one soft marimba note
save("chime-saved.wav", tone(880, 0.5, None, 9, mar), -12)
# filler words cut: two quick scissor snips
t = T(0.03); snip = highpass(rng.standard_normal(len(t)), 5000) * np.exp(-120 * t) + 0.4 * tone(3200, 0.03, None, 150)
x = np.zeros(int(.16 * SR)); x[:len(snip)] += snip; k = int(.085 * SR); x[k:k + len(snip)] += snip * .8
save("snip.wav", x, -10)
# the logo landing: a soft rising whoosh into a warm three-note chord (C, E, G) with a little sparkle
x = np.zeros(int(1.45 * SR))
w = whoosh(0.35, 400, 4000, 0.9) * 0.35; x[:len(w)] += w
for n, (f, gain) in enumerate(((523.25, 1.0), (659.25, .8), (783.99, .7))):
    k = int((0.3 + n * 0.04) * SR); nt = tone(f, 1.0, None, 4.5, mar) * gain; x[k:k + len(nt)] += nt
sp = tone(2093, 0.6, None, 9) * 0.15; k = int(0.36 * SR); x[k:k + len(sp)] += sp
save("logo-hit.wav", x, -8)
