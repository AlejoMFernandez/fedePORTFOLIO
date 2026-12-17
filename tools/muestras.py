"""
Genera los archivos de una muestra antes/después para la sección "Escuchá la diferencia".
Requiere Python 3 con numpy y Pillow, y ffmpeg instalado.

Uso:
  python tools/muestras.py 03 "ruta/original.wav" "ruta/limpio.wav"

Crea audio/muestra-03-original.mp3, audio/muestra-03-limpio.mp3,
img/spec/muestra-03-original.webp, img/spec/muestra-03-limpio.webp
e imprime el piso de ruido de cada versión para copiar en js/data.js.
Los dos audios tienen que ser EL MISMO fragmento, alineados y de la misma duración.
"""
import subprocess, sys, os
import numpy as np
from PIL import Image

SR = 22050
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def load(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)

def spec(x, W=1600, H=240, fmax=11000, db=(-95, -18)):
    n = 2048; hop = (len(x) - n) / W; win = np.hanning(n); cols = []
    for i in range(W):
        a = int(i * hop); s = x[a:a + n]
        if len(s) < n: s = np.pad(s, (0, n - len(s)))
        cols.append(20 * np.log10(np.abs(np.fft.rfft(s * win)) / (n / 4) + 1e-9))
    S = np.array(cols).T; fr = np.fft.rfftfreq(n, 1 / SR)
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    ys = np.linspace(mel(60), mel(fmax), H); fy = 700 * (10 ** (ys / 2595) - 1)
    M = S[np.searchsorted(fr, fy).clip(0, len(fr) - 1)][::-1]
    return (((M - db[0]) / (db[1] - db[0])).clip(0, 1) ** 1.15 * 255).astype(np.uint8)

def floor_db(x, win=2048, hop=512):
    n = (len(x) - win) // hop
    r = np.array([np.sqrt(np.mean(x[i * hop:i * hop + win] ** 2) + 1e-12) for i in range(n)])
    return float(np.percentile(20 * np.log10(r + 1e-9), 10))

if __name__ == '__main__':
    sid, orig, clean = sys.argv[1], sys.argv[2], sys.argv[3]
    for f, kind in ((orig, 'original'), (clean, 'limpio')):
        name = f'muestra-{sid}-{kind}'
        x = load(f)
        Image.fromarray(spec(x)).save(os.path.join(ROOT, 'img', 'spec', name + '.webp'), quality=82)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-ac', '1', '-ar', '44100', '-c:a', 'libmp3lame', '-b:a', '128k',
                        os.path.join(ROOT, 'audio', name + '.mp3')], check=True)
        print(f'{kind}: piso de ruido {floor_db(x):.1f} dBFS')
