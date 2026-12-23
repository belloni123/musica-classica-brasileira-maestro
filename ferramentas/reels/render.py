"""Monta um Reel no formato "rosto + imagens em tela cheia" com a identidade
visual descrita em IDENTIDADE.md.

uso: python3 render.py episodios/<episodio>.json saida.mp4

O arquivo do episódio diz: o vídeo de origem (já sincronizado e com áudio
limpo), onde começa e termina, a pasta das imagens, a transcrição palavra a
palavra, as correções de grafia das legendas, os trechos ("shots") e os nomes
que aparecem escritos na tela ("nomes").
"""
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
FONTES = os.path.join(AQUI, 'fontes')
W, H, FPS = 1080, 1920, 30

# ---------- identidade visual (ver IDENTIDADE.md) ----------
ESTILO = {
    'nome_tamanho': 96,            # nomes de pessoas e obras
    'nome_y': 0.17,                # altura do nome (fração da tela)
    'nome_cor': (255, 255, 255),
    'filete_cor': (232, 194, 122),  # dourado discreto sob o nome
    'filete_largura': 140,
    'legenda_tamanho': 52,
    'legenda_y': 0.70,
    'legenda_max_chars': 22,
    'zoom_imagem': 0.07,           # aproximação lenta nas imagens
    'dissolve_quadros': 4,         # passagem para imagem
    'rosto_minimo': 2.5,           # segundos: rosto aparece por mais que isso, ou não aparece
}

def fonte(nome, tamanho, peso=None):
    f = ImageFont.truetype(os.path.join(FONTES, nome), tamanho)
    if peso:
        try: f.set_variation_by_axes([peso])
        except Exception: pass
    return f

F_PESSOA = fonte('PlayfairDisplay[wght].ttf', ESTILO['nome_tamanho'], 600)
F_OBRA = fonte('PlayfairDisplay-Italic[wght].ttf', ESTILO['nome_tamanho'], 600)
F_LEG = fonte('Inter-Bold.otf', ESTILO['legenda_tamanho'])

R = json.load(open(sys.argv[1])); OUT = sys.argv[2]
SRC, T0, T1, IMG = R['src'], R['start'], R['end'], R['imgdir']

# ---------- conferência da regra do rosto ----------
shots = sorted(R['shots'], key=lambda s: s['a'])
for s in shots:
    s['b'] = min(s['b'], T1)
    if s['type'] == 'face' and s['b'] - s['a'] < ESTILO['rosto_minimo']:
        sys.exit(f"Rosto curto demais entre {s['a']} e {s['b']} s: estenda a imagem vizinha ou o rosto.")

# ---------- legendas ----------
palavras = [[a, b, w.strip()] for seg in json.load(open(R['words'])) for a, b, w in seg['w']]
for k, v in R.get('fix', {}).items():
    ks = k.split(' '); i = 0
    while i < len(palavras):
        if [x[2].strip('.,?!').lower() for x in palavras[i:i+len(ks)]] == ks:
            fim = palavras[i+len(ks)-1][2]; pont = fim[-1] if fim[-1:] in '.,?!' else ''
            palavras[i:i+len(ks)] = [[palavras[i][0], palavras[i+len(ks)-1][1], v + pont]]
        i += 1
linhas, cur = [], []
for w in palavras:
    if cur and (len(' '.join(x[2] for x in cur + [w])) > ESTILO['legenda_max_chars']
                or w[0] - cur[-1][1] > 0.6 or cur[-1][2][-1:] in '.?!'):
        linhas.append(cur); cur = []
    cur.append(w)
if cur: linhas.append(cur)
legendas = []
for i, l in enumerate(linhas):
    a = l[0][0]; b = max(l[-1][1], a + 0.5)
    if i + 1 < len(linhas): b = min(b + 0.25, linhas[i+1][0][0])
    legendas.append((a, b, ' '.join(x[2] for x in l)))

def legenda(t):
    for a, b, s in legendas:
        if a <= t < b: return s

# ---------- imagens ----------
cache = {}
def abrir(nome):
    if nome not in cache:
        cache[nome] = Image.open(os.path.join(IMG, nome)).convert('RGB')
    return cache[nome]

def quadro_imagem(s, p):
    im = abrir(s['img']); iw, ih = im.size; ar = iw / ih
    z = 1.0 + ESTILO['zoom_imagem'] * p
    if s.get('fit') == 'cover' or (ar <= 0.75 and s.get('fit') != 'width'):
        # imagem vertical: cobre a tela toda
        k = max(W / iw, H / ih) * z; cw, ch = W / k, H / k
        fx, fy = s.get('focus', [0.5, 0.45])
        cx = min(max(fx * iw, cw / 2), iw - cw / 2); cy = min(max(fy * ih, ch / 2), ih - ch / 2)
        return im.transform((W, H), Image.EXTENT, (cx - cw/2, cy - ch/2, cx + cw/2, cy + ch/2), Image.BICUBIC)
    # horizontal: inteira na largura, sobre fundo desfocado e escurecido
    chave = s['img'] + '#fundo'
    if chave not in cache:
        k = max(W / iw, H / ih)
        bg = im.resize((int(iw * k) + 2, int(ih * k) + 2), Image.BICUBIC)
        x0, y0 = (bg.width - W) // 2, (bg.height - H) // 2
        bg = bg.crop((x0, y0, x0 + W, y0 + H)).filter(ImageFilter.GaussianBlur(40))
        cache[chave] = Image.blend(bg, Image.new('RGB', (W, H)), 0.55)
    f = cache[chave].copy()
    fw = W * z * s.get('scale', 1.0); fh = fw / ar
    lim = H * s.get('max_h', 0.56)
    if fh > lim: fh = lim * z; fw = fh * ar
    pequena = im.resize((int(fw), int(fh)), Image.BICUBIC)
    f.paste(pequena, (int((W - fw) / 2), int(H * s.get('y', 0.46) - fh / 2)))
    return f

def fundo_neutro():
    g = np.linspace(0, 1, H)[:, None]
    arr = (np.array([34, 22, 28]) * (1 - g) + np.array([10, 6, 8]) * g)[:, None, :].repeat(W, 1)
    return Image.fromarray(arr.astype(np.uint8))

# ---------- texto ----------
def quebrar(d, s, f, maxw):
    out, cur = [], ''
    for w in s.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=f) > maxw and cur: out.append(cur); cur = w
        else: cur = t
    if cur: out.append(cur)
    return out

_logos = {}
def logo(nome, larg):
    if nome not in _logos:
        im = Image.open(os.path.join(AQUI, nome)).convert('RGBA')
        w = int(W * larg); _logos[nome] = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS)
    return _logos[nome]

_grad = None
def sobreposicao(f, t, s):
    global _grad
    if _grad is None:
        ys = np.arange(H, dtype=np.float32)
        base = np.clip((ys - H * 0.55) / (H * 0.45), 0, 1) ** 1.5 * 0.6
        topo = np.clip((H * 0.30 - ys) / (H * 0.30), 0, 1) ** 1.5 * 0.5
        _grad = Image.fromarray((np.maximum(base, topo)[:, None].repeat(W, 1) * 255).astype(np.uint8), 'L')
    f = Image.composite(Image.new('RGB', (W, H)), f, _grad)
    d = ImageDraw.Draw(f, 'RGBA')
    for n in R.get('nomes', []):
        if n['a'] <= t < n['b']:
            k = max(0.0, min(1.0, (t - n['a']) / 0.35, (n['b'] - t) / 0.25))
            al = int(255 * k); sobe = (1 - k) * 14
            fnt = F_OBRA if n.get('tipo') == 'obra' else F_PESSOA
            y = H * n.get('y', ESTILO['nome_y']) + sobe
            ls = quebrar(d, n['texto'], fnt, W * 0.86)
            for i, ln in enumerate(ls):
                yy = y + i * fnt.size * 1.1
                d.text((W/2 + 3, yy + 4), ln, font=fnt, fill=(0, 0, 0, al // 2), anchor='mm')
                d.text((W/2, yy), ln, font=fnt, fill=ESTILO['nome_cor'] + (al,), anchor='mm')
            yl = y + (len(ls) - 0.5) * fnt.size * 1.1 + 14
            fl = ESTILO['filete_largura'] * k
            d.rectangle((W/2 - fl/2, yl, W/2 + fl/2, yl + 2), fill=ESTILO['filete_cor'] + (al,))
    for lg in R.get('logos', []):
        if lg['a'] <= t < lg['b']:
            k = max(0.0, min(1.0, (t - lg['a']) / 0.35, (lg['b'] - t) / 0.25))
            im = logo(lg['img'], lg.get('largura', 0.78))
            a = im.getchannel('A').point(lambda v: int(v * k))
            f.paste(im, (int((W - im.width) / 2), int(H * lg.get('y', ESTILO['nome_y']) - im.height / 2 + (1 - k) * 14)), a)
    c = legenda(t) if s.get('cap', True) else None
    if c:
        for i, ln in enumerate(quebrar(d, c, F_LEG, W * 0.8)):
            d.text((W/2, H * ESTILO['legenda_y'] + i * 66), ln, font=F_LEG, fill=(255, 255, 255),
                   anchor='mm', stroke_width=5, stroke_fill=(0, 0, 0))
    return f

# ---------- montagem ----------
def trecho(t):
    for s in shots:
        if s['a'] <= t < s['b']: return s
    return {'type': 'face', 'a': T0, 'b': T1}

dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-ss', str(T0), '-t', str(T1 - T0), '-i', SRC,
                        '-vf', f'scale={W}:{H}:flags=lanczos,fps={FPS}', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'],
                       stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}',
                        '-r', str(FPS), '-i', '-', '-ss', str(T0), '-t', str(T1 - T0), '-i', SRC,
                        '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '19',
                        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
                        '-af', 'afade=t=out:st=%.2f:d=0.6' % (T1 - T0 - 0.6), '-movflags', '+faststart', '-shortest', OUT],
                       stdin=subprocess.PIPE)
n = 0; anterior = None; trecho_ant = None; origem = None; tam = W * H * 3
while True:
    buf = dec.stdout.read(tam)
    if len(buf) < tam: break
    t = T0 + n / FPS
    rosto = Image.frombuffer('RGB', (W, H), buf, 'raw', 'RGB', 0, 1)
    s = trecho(t); p = (t - s['a']) / max(0.01, s['b'] - s['a'])
    if s['type'] == 'face':
        z = s.get('zoom', 1.0)
        if z != 1.0:
            cw, ch = W / z, H / z; cy = H * s.get('cy', 0.42)
            rosto = rosto.transform((W, H), Image.EXTENT, (W/2 - cw/2, cy - ch/2, W/2 + cw/2, cy + ch/2), Image.BICUBIC)
        f = rosto
    elif s['type'] == 'image':
        f = quadro_imagem(s, p)
    else:
        f = fundo_neutro()
    if s is not trecho_ant:
        origem = anterior
    dq = ESTILO['dissolve_quadros']
    if s['type'] != 'face' and origem is not None and (t - s['a']) * FPS < dq:
        f = Image.blend(origem, f, (t - s['a']) * FPS / dq)
    anterior = f; trecho_ant = s
    f = sobreposicao(f, t, s)
    enc.stdin.write(f.tobytes()); n += 1
    if n % 600 == 0: print(f'{t:6.1f}s', flush=True)
enc.stdin.close(); enc.wait(); print('pronto:', n, 'quadros')
