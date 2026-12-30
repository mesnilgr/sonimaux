"""Découpe une prise ElevenLabs en répliques, d'après ses horodatages, puis la nivelle et la mesure.
python3 outils/voix.py prise.mp3 horodatages.json dossier id1 id2 …   (répliques séparées par « [long pause] » dans le texte)"""
import json, re, subprocess, sys, numpy as np
SR = 44100
lit = lambda p: np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32)
def force(x, h=441): return np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, max(1, len(x) - h), h)])
def coupe(prise, temps, dossier, ids):
    x = lit(prise); c, d, f = [], [], []
    for b in temps: c += b['characters']; d += b['character_start_times_seconds']; f += b['character_end_times_seconds']
    t = ''.join(c); bornes = [m for m in re.finditer(r'\[long pause\]', t)]; assert len(bornes) == len(ids) - 1, (len(bornes) + 1, len(ids))
    e = force(x); cuts = [0]
    for m in bornes:  # le creux le plus calme entre la fin d'une réplique et le début de la suivante
        k = m.end(); k += len(re.match(r'\s*(\[[^\]]*\]\s*)?', t[k:]).group()); a, b = int(d[m.start()] * 100) - 15, int(d[k] * 100) + 8
        s = np.convolve(e[a:b], np.ones(9) / 9, 'same'); cuts.append((a + int(s.argmin())) * 441)
    cuts.append(len(x))
    for i, n in enumerate(ids):
        y = x[cuts[i]:cuts[i + 1]]; g = force(y); on = np.where(g > max(.008, g.max() * .04))[0]
        y = y[max(0, on[0] * 441 - 2200):on[-1] * 441 + 5300].copy(); y[:600] *= np.linspace(0, 1, 600); y[-2600:] *= np.linspace(1, 0, 2600)
        g = force(y, 2048); y = np.tanh(y * .16 / np.sqrt(np.mean(g[g > g.max() * .2] ** 2)))
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '64k', f'{dossier}/{n}.mp3'], input=y.astype(np.float32).tobytes(), check=True)
        # un silence puis un petit bruit à la fin trahit une consonne parasite (« li » dit « lite »)
        g = force(y); fort = g > g.max() * .06; fin = np.where(fort)[0][-1]; j = fin
        while j > 0 and fort[j]: j -= 1
        k = j
        while k > 0 and not fort[k]: k -= 1
        print(f"{n:14s}{len(y) / SR:5.1f} s" + (f"   À ÉCOUTER : reprise de {(fin - j) * 10} ms après {(j - k) * 10} ms de silence" if fin - j < 16 and 3 <= j - k else ''))
if __name__ == '__main__': coupe(sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3], sys.argv[4:])
