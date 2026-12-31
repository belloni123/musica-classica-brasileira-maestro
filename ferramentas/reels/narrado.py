"""Reel narrado: fala para a câmera no início e no fim, narração por cima
de um vídeo de regência (cuja música é a trilha) e de imagens reais.
Identidade visual: IDENTIDADE.md.

uso:
  python3 narrado.py episodio.json plano     -> mostra a linha do tempo (palavras no tempo final)
  python3 narrado.py episodio.json saida.mp4 -> monta o vídeo
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__)); FONTES = os.path.join(AQUI, 'fontes')
W, H, FPS, SR = 1080, 1920, 30, 48000

def fonte(n, t, peso=None):
    f = ImageFont.truetype(os.path.join(FONTES, n), t)
    if peso:
        try: f.set_variation_by_axes([peso])
        except Exception: pass
    return f
F_PESSOA = fonte('PlayfairDisplay[wght].ttf', 92, 600)
F_OBRA = fonte('PlayfairDisplay-Italic[wght].ttf', 92, 600)
F_LEG = fonte('Inter-Bold.otf', 54)
F_LEG_IT = fonte('Inter-BoldItalic.otf', 54)
DOURADO = (232, 194, 122)

R = json.load(open(sys.argv[1])); OUT = sys.argv[2]
PAUSA = R.get('pausa', 0.3)

# ---------- linha do tempo da fala ----------
# cada item: [ini, fim] de trecho da gravação, ou {"silencio": s} (só música)
spans = []   # (saida_ini, saida_fim, fonte_ini)
t = 0.0
for it in R['falas']:
    if isinstance(it, dict):
        t += it['silencio']; continue
    a, b = it
    if spans: t += PAUSA
    spans.append((t, t + b - a, a)); t += b - a
FIM_FALA = t
TOTAL = FIM_FALA + R.get('cauda', 2.5)

def fonte_de(t):
    """tempo na gravação da fala para o tempo t da saída (continua após o fim do trecho)"""
    prev = spans[0]
    for s in spans:
        if s[0] <= t: prev = s
    return prev[2] + (t - prev[0])

def falando(t):
    return any(a - 0.15 <= t <= b + 0.15 for a, b, _ in spans)

palavras = []
for seg in json.load(open(R['words'])):
    for a, b, w in seg['w']:
        for s0, s1, f0 in spans:
            if f0 - 0.05 <= a <= f0 + (s1 - s0):
                palavras.append([a - f0 + s0, min(b - f0 + s0, s1), w.strip()]); break
for k, v in R.get('fix', {}).items():
    ks = k.split(' '); i = 0
    while i < len(palavras):
        if [x[2].strip('.,?!').lower() for x in palavras[i:i+len(ks)]] == ks:
            fim = palavras[i+len(ks)-1][2]; pont = fim[-1] if fim[-1:] in '.,?!' else ''
            palavras[i:i+len(ks)] = [[palavras[i][0], palavras[i+len(ks)-1][1], v + pont]]
        i += 1

if OUT == 'plano':
    for a, b, w in palavras: print(f'{a:6.2f} {w}')
    print('fim da fala', round(FIM_FALA, 2), 'total', round(TOTAL, 2)); sys.exit()

# ---------- legendas (frases curtas; *itálico* para títulos de obras) ----------
linhas, cur = [], []
for w in palavras:
    if cur and (len(' '.join(x[2] for x in cur + [w]).replace('*', '')) > 24
                or w[0] - cur[-1][1] > 0.6 or cur[-1][2][-1:] in '.?!'):
        linhas.append(cur); cur = []
    cur.append(w)
if cur: linhas.append(cur)
legendas = []
for i, l in enumerate(linhas):
    a = l[0][0]; b = max(l[-1][1], a + 0.5)
    if i + 1 < len(linhas): b = min(b + 0.25, linhas[i+1][0][0])
    legendas.append((a, b, ' '.join(x[2] for x in l)))

_cache_leg = {}
def camada_legenda(txt):
    if txt in _cache_leg: return _cache_leg[txt]
    lay = Image.new('RGBA', (W, 200)); d = ImageDraw.Draw(lay)
    toks, it = [], False
    for w in txt.split():
        ini = w.startswith('*'); w2 = w.replace('*', '')
        if ini: it = True
        toks.append((w2, it))
        if w.rstrip('.,?!').endswith('*'): it = False
    larg = sum(d.textlength(w + ' ', font=F_LEG_IT if i else F_LEG) for w, i in toks) - d.textlength(' ', font=F_LEG)
    x = (W - larg) / 2
    sombra = Image.new('L', (W, 200)); ds = ImageDraw.Draw(sombra)
    pos = []
    for w, i in toks:
        f = F_LEG_IT if i else F_LEG
        ds.text((x + 2, 103), w, font=f, fill=200, anchor='lm'); pos.append((x, w, f)); x += d.textlength(w + ' ', font=f)
    sombra = sombra.filter(ImageFilter.GaussianBlur(6))
    lay = Image.merge('RGBA', (Image.new('L', (W, 200)),) * 3 + (sombra,))
    d = ImageDraw.Draw(lay)
    for x, w, f in pos: d.text((x, 100), w, font=f, fill=(255, 255, 255, 255), anchor='lm')
    _cache_leg[txt] = lay; return lay

def legenda(t):
    for a, b, s in legendas:
        if a <= t < b: return s

# ---------- imagens ----------
cache = {}
def abrir(n):
    if n not in cache: cache[n] = Image.open(os.path.join(R['imgdir'], n)).convert('RGB')
    return cache[n]
def quadro_imagem(s, p):
    im = abrir(s['img']); iw, ih = im.size; ar = iw / ih
    pe = p * p * (3 - 2 * p)  # movimento suave
    z = 1.0 + (s['zoom'] - 1.0) * pe if 'zoom' in s else 1.0 + 0.07 * p
    if s.get('fit') == 'cover':
        k = max(W / iw, H / ih) * z; cw, ch = W / k, H / k; fx, fy = s.get('focus', [0.5, 0.45])
        if 'focus_fim' in s: fx, fy = fx + (s['focus_fim'][0] - fx) * pe, fy + (s['focus_fim'][1] - fy) * pe
        cx = min(max(fx * iw, cw / 2), iw - cw / 2); cy = min(max(fy * ih, ch / 2), ih - ch / 2)
        return im.transform((W, H), Image.EXTENT, (cx - cw/2, cy - ch/2, cx + cw/2, cy + ch/2), Image.BICUBIC)
    ch_ = s['img'] + '#fundo'
    if ch_ not in cache:
        k = max(W / iw, H / ih); bg = im.resize((int(iw * k) + 2, int(ih * k) + 2), Image.BICUBIC)
        x0, y0 = (bg.width - W) // 2, (bg.height - H) // 2
        cache[ch_] = Image.blend(bg.crop((x0, y0, x0 + W, y0 + H)).filter(ImageFilter.GaussianBlur(40)), Image.new('RGB', (W, H)), 0.6)
    f = cache[ch_].copy()
    fw = W * s.get('scale', 1.0) * z; fh = fw / ar; lim = H * s.get('max_h', 0.62) * z
    if fh > lim: fh = lim; fw = fh * ar
    f.paste(im.resize((int(fw), int(fh)), Image.BICUBIC), (int((W - fw) / 2), int(H * s.get('y', 0.42) - fh / 2)))
    return f

# ---------- sobreposição: degradê, nomes, legenda ----------
ys = np.arange(H, dtype=np.float32)
_grad = Image.fromarray((np.maximum(np.clip((ys - H*.6) / (H*.4), 0, 1)**1.5 * .55,
                                    np.clip((H*.25 - ys) / (H*.25), 0, 1)**1.5 * .45)[:, None].repeat(W, 1) * 255).astype(np.uint8), 'L')
PRETO = Image.new('RGB', (W, H))
def sobrepor(f, t):
    f = Image.composite(PRETO, f, _grad); d = ImageDraw.Draw(f, 'RGBA')
    for n in R.get('nomes', []):
        if n['a'] <= t < n['b']:
            k = max(0.0, min(1.0, (t - n['a']) / 0.35, (n['b'] - t) / 0.25)); al = int(255 * k)
            fn = F_OBRA if n.get('tipo') == 'obra' else F_PESSOA; y = H * n.get('y', 0.12) + (1 - k) * 14
            d.text((W/2 + 3, y + 4), n['texto'], font=fn, fill=(0, 0, 0, al // 2), anchor='mm')
            d.text((W/2, y), n['texto'], font=fn, fill=(255, 255, 255, al), anchor='mm')
            fl = 140 * k; yl = y + fn.size * 0.62
            d.rectangle((W/2 - fl/2, yl, W/2 + fl/2, yl + 2), fill=DOURADO + (al,))
    c = legenda(t)
    if c and any(n['a'] <= t < n['b'] and n['texto'].lower() in c.replace('*', '').lower() for n in R.get('nomes', [])):
        c = None  # o nome já está escrito na tela: não repetir na legenda
    if c:
        lay = camada_legenda(c); f.paste(lay, (0, int(H * R.get('legenda_y', 0.80)) - 100), lay)
    return f

# ---------- leitores de vídeo (sempre para a frente) ----------
class Leitor:
    def __init__(s, src, fps, vf):
        s.src, s.fps, s.vf, s.p, s.i, s.fr = src, fps, vf, None, -1, None
    def abrir(s, t0):
        if s.p: s.p.kill()
        s.p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-ss', f'{t0:.3f}', '-i', s.src, '-vf', s.vf,
                                '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
        s.base = t0; s.i = -1; s.fr = None
    def em(s, t):
        alvo = int(round((t - (s.base if s.p else 0)) * s.fps))
        if s.p is None or alvo < s.i or alvo - s.i > s.fps * 3:
            s.abrir(max(0, t)); alvo = 0
        while s.i < alvo:
            b = s.p.stdout.read(W * H * 3)
            if len(b) < W * H * 3: break
            s.fr = b; s.i += 1
        return Image.frombuffer('RGB', (W, H), s.fr, 'raw', 'RGB', 0, 1)

M = R['musica']
def t_reg(t): return M['regencia_ini'] + (t - M['entra'])
cx = R['fala_x']; cw = int(1080 * 9 / 16) // 2 * 2
x0 = int(min(max(cx * 1920 - cw / 2, 0), 1920 - cw))
rosto = Leitor(R['fala'], R.get('fala_fps', 25), f'crop={cw}:1080:{x0}:0,scale={W}:{H}:flags=lanczos,fps={R.get("fala_fps",25)}')
reg = Leitor(R['regencia'], 24000 / 1001, f'scale={W}:{H}')

# ---------- som ----------
def decodificar(src, filtro=None):
    cmd = ['ffmpeg', '-loglevel', 'error', '-i', src] + (['-af', filtro] if filtro else []) + ['-ac', '2', '-ar', str(SR), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(cmd, capture_output=True).stdout, np.float32).reshape(-1, 2)
N = int(TOTAL * SR)
voz_src = decodificar(R['fala'], 'highpass=f=80,afftdn=nf=-25,acompressor=threshold=-20dB:ratio=3:attack=5:release=120')
voz = np.zeros((N, 2), np.float32)
for s0, s1, f0 in spans:
    a, b = int(s0 * SR), int(s1 * SR); fa = int(f0 * SR); seg = voz_src[fa:fa + b - a].copy()
    r = min(len(seg), int(0.02 * SR)); seg[:r] *= np.linspace(0, 1, r)[:, None]; seg[-r:] *= np.linspace(1, 0, r)[:, None]
    voz[a:a + len(seg)] += seg
mus_src = decodificar(R['regencia'])
mus = np.zeros((N, 2), np.float32)
i0 = int(M['entra'] * SR); m0 = int(M['regencia_ini'] * SR); n = min(N - i0, len(mus_src) - m0)
mus[i0:i0 + n] = mus_src[m0:m0 + n]
# envelope da música: baixa sob a voz, sobe nos respiros e no fim
tt = np.arange(N) / SR; g = np.full(N, M.get('livre', 1.0), np.float32)
for s0, s1, _ in spans:
    if s1 > M['entra']: g[(tt > s0 - 0.25) & (tt < s1 + 0.35)] = M.get('sob_voz', 0.22)
k = int(0.5 * SR); cs = np.concatenate([[0], np.cumsum(np.pad(g, (k // 2, k - k // 2), mode='edge'), dtype=np.float64)]); g = ((cs[k:] - cs[:-k]) / k)[:N].astype(np.float32)
g *= np.clip((tt - M['entra']) / M.get('fade_in', 0.25), 0, 1) * np.clip((TOTAL - tt) / R.get('cauda', 2.5), 0, 1) ** 1.5
mus *= g[:, None]
rms = lambda x: np.sqrt(np.mean(x[np.abs(x).sum(1) > 1e-4] ** 2) + 1e-12)
mus *= (rms(voz) / rms(mus_src[m0:m0 + n])) * M.get('ganho', 1.0)
mix = voz + mus
wav = OUT + '.wav'
subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.5', '-ar', str(SR), wav],
               input=mix.astype(np.float32).tobytes())

# ---------- imagem ----------
shots = sorted(R['shots'], key=lambda s: s['a'])
def trecho(t):
    for s in shots:
        if s['a'] <= t < s['b']: return s
    return shots[-1]
enc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                        '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
                        '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', OUT], stdin=subprocess.PIPE)
ant = None; s_ant = None; origem = None
for i in range(int(TOTAL * FPS)):
    t = i / FPS; s = trecho(t); p = (t - s['a']) / max(0.01, s['b'] - s['a'])
    if s['type'] == 'face': f = rosto.em(fonte_de(t) + R.get('fala_atraso', 0))
    elif s['type'] == 'rege': f = reg.em(t_reg(t))
    else: f = quadro_imagem(s, p)
    if s is not s_ant: origem = ant
    if s['type'] == 'image' and origem is not None and (t - s['a']) * FPS < 5:
        f = Image.blend(origem, f, (t - s['a']) * FPS / 5)
    fe = R.get('fim_escuro', 0)
    if fe and t > TOTAL - fe: f = Image.blend(f, PRETO, min(1.0, (t - TOTAL + fe) / fe))
    ant = f; s_ant = s
    enc.stdin.write(sobrepor(f, t).tobytes())
    if i % 600 == 0: print(f'{t:6.1f}s', flush=True)
enc.stdin.close(); enc.wait(); os.remove(wav); print('pronto')
