"""Les sons des lettres, à partir de vraies tenues : une prise entière avec son début et sa fin naturels (cri), et une boucle pour glisser d'un son à l'autre (pur).
python3 outils/sons.py dossier-des-prises dossier-de-sortie"""
import subprocess, sys, numpy as np
SR = 44100
def lit(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
def ecrit(p, x, *o): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', *o, p], input=x.astype(np.float32).tobytes(), check=True)
def fondu(x, a, b): x = x.copy(); n = int(a * SR); x[:n] *= .5 - .5 * np.cos(np.pi * np.arange(n) / n); n = int(b * SR); x[-n:] *= .5 + .5 * np.cos(np.pi * np.arange(n) / n); return x
def fort(x, v): h = 2048; e = np.array([np.mean(x[i:i + h] ** 2) for i in range(0, len(x) - h, h)]); return x * v / np.sqrt(np.mean(e[e > e.max() * .25]))
def tasse(x): p = np.abs(x).max(); return np.tanh(x * 1.1) / 1.1 if p > .9 else x
# voix : lettre -> (prise, début, fin, boucle début, boucle fin)
PRISES = {
    'v1': {'a': ('a-lil', .24, 2.55, .45, 1.65), 'l': ('l-lil', 7.17, 8.40, 7.35, 8.30), 'm': ('m-lil', .15, 1.55, .35, .85)},
    'v2': {'a': ('a-sar', 8.60, 10.75, 9.0, 10.3), 'l': ('l-sar', 6.84, 8.15, 7.05, 7.72), 'm': ('m-sar', .19, 1.45, .38, .9)},
    'v3': {'a': ('a-char', 2.38, 4.05, 2.6, 3.45), 'l': ('l-char', 7.99, 8.76, 8.12, 8.70), 'm': ('m-char', .07, 1.62, .22, .95)}}
def cri(src, l, d, f):
    f = min(f, d + 1.45)  # au-delà, l'enfant attend
    return tasse(fondu(fort(src[int(d * SR):int(f * SR)], .17 if l == 'a' else .2), .03, .45 if l == 'a' else .1 if l == 'l' else .3))
def hauteurs(x, h=441, w=1764):  # la hauteur de la voix, tous les centièmes de seconde
    F = []
    for i in range(0, len(x) - 2 * w, h):
        y = x[i:i + 2 * w] - np.mean(x[i:i + 2 * w]); c = np.array([np.dot(y[:w], y[k:k + w]) / np.sqrt(np.dot(y[:w], y[:w]) * np.dot(y[k:k + w], y[k:k + w]) + 1e-12) for k in range(SR // 380, SR // 170)])
        k = int(np.argmax(c)); k += .5 * (c[k - 1] - c[k + 1]) / (c[k - 1] - 2 * c[k] + c[k + 1]) if 0 < k < len(c) - 1 else 0; F.append(SR / (k + SR // 380))
    return np.array(F)
def egale(x, f0):  # une seule hauteur : les boucles se referment et se fondent sans hoquet
    F = hauteurs(x); F = np.clip(F, np.median(F) * .85, np.median(F) * 1.15); F = np.convolve(np.pad(F, 4, 'edge'), np.ones(9) / 9, 'valid'); f = np.interp(np.arange(len(x)), np.arange(len(F)) * 441 + 1764, F)
    t = np.concatenate([[0], np.cumsum(f / f0)]); n = int(t[-1]); return np.interp(np.interp(np.arange(n), t[:-1], np.arange(len(x))), np.arange(len(x)), x)
def boucle(src, d, f, f0):
    m = int(.1 * SR); x = src[int(d * SR) - m:int(f * SR) + m]
    for _ in range(4): x = egale(x, f0)
    x = x[m:-m]; w = int(.12 * SR); e = np.sqrt(np.convolve(np.pad(x ** 2, (w, w), 'reflect'), np.hanning(2 * w + 1) / w, 'same')[w:-w]); x = x / e
    c = int(.14 * SR); k = max(range(0, int(.03 * SR)), key=lambda q: np.dot(x[:c], x[len(x) - c - q:len(x) - q]) / np.linalg.norm(x[len(x) - c - q:len(x) - q])); x = x[:len(x) - k]  # raccord en phase
    r = np.dot(x[:c], x[-c:]) / np.linalg.norm(x[:c]) / np.linalg.norm(x[-c:]); t = .5 - .5 * np.cos(np.pi * np.arange(c) / c)
    y = x[:-c].copy(); y[:c] = (x[:c] * t + x[-c:] * (1 - t)) / np.sqrt(t * t + (1 - t) ** 2 + 2 * r * t * (1 - t)); return y * .16 / np.sqrt(np.mean(y ** 2)), r
def lie(a, b, ta=.62, tb=1.1, c=.13):  # « la » : comme quand le doigt glisse
    n = int(c * SR); A = np.resize(a, int((ta + c) * SR)); k = max(range(0, SR // 180), key=lambda q: np.dot(A[-n:], np.resize(np.roll(b, -q), n))); B = np.resize(np.roll(b, -k), int((tb + c) * SR)); w = np.arange(n) / n; w = w * w * (3 - 2 * w)
    return fondu(np.concatenate([A[:-n], A[-n:] * (1 - w) + B[:n] * w, B[n:]]), .04, .3)
if __name__ == '__main__':
    S, O = sys.argv[1:3]
    for v, L in PRISES.items():
        B = {}; f0 = np.median([np.median(hauteurs(lit(f'{S}/{p}.mp3')[int(x * SR):int(y * SR)])) for p, _, _, x, y in L.values()])
        for l, (p, d, f, bd, bf) in L.items():
            s = lit(f'{S}/{p}.mp3'); ecrit(f'{O}/cri-{v}-{l}.mp3', cri(s, l, d, f), '-b:a', '128k'); B[l], r = boucle(s, bd, bf, f0); ecrit(f'{O}/pur-{v}-{l}.wav', B[l], '-c:a', 'pcm_s16le'); print(v, l, f'cri {f - d:.2f} s, boucle {len(B[l]) / SR:.2f} s, raccord {r:.2f}, pic {np.abs(B[l]).max():.2f}')
        for s in ('la', 'ma'): ecrit(f'{O}/lie-{v}-{s}.mp3', lie(B[s[0]], B['a']), '-b:a', '128k')
