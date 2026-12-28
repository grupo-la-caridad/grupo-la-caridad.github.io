# Prepara la imagen de un escudo: le quita el fondo, lo recorta y guarda los dos tamaños que usa la web.
# Uso: python3 -I herramientas/escudo.py <equipo> <imagen> [opciones]     (necesita Pillow y OpenCV; la web y GitHub no lo usan)
#   --caja x0,y0,x1,y1    coge solo ese trozo, para capturas de pantalla
#   --circulo             la imagen es una foto de perfil redonda
#   --fondo #rrggbb | no  color del fondo, si no lo encuentra solo, o no tocarlo
#   --tol 14              cuánto se puede apartar un color del fondo y seguir siendo fondo
#   --agujero x,y         hueco cerrado que también es fondo (se puede repetir)
#   --envolvente          escudo sin contorno y del color del fondo: vale la forma convexa que lo envuelve
#   --poligono x,y ...    lo mismo, con la forma dada a mano;  --cierra N tapa las entradas más estrechas que N
#   --ribete g,p          ribete blanco en el grande y en el pequeño, en puntos (6,5 si no se dice nada; 0,0 para no ponerlo)
#   --hoja foto.png       guarda cómo queda sobre blanco, oscuro y rojo
import argparse, io, os, sys
import cv2, numpy as np
from PIL import Image, ImageCms, ImageOps

G, P = (480, 560), (216, 252)

def carga(ruta):
    im = Image.open(ruta); im.seek(0) if getattr(im, 'n_frames', 1) > 1 else None
    icc = im.info.get('icc_profile'); im = ImageOps.exif_transpose(im)
    alfa = im.convert('RGBA').getchannel('A') if im.mode in ('RGBA', 'LA', 'PA') or 'transparency' in im.info else None
    rgb = im.convert('RGB') if alfa is None else im.convert('RGBA').convert('RGB')
    if icc:
        try: rgb = ImageCms.profileToProfile(rgb, ImageCms.ImageCmsProfile(io.BytesIO(icc)), ImageCms.createProfile('sRGB'), outputMode='RGB')
        except Exception as e: print('perfil de color sin aplicar:', e)
    return np.array(rgb), np.full(rgb.size[::-1], 255, np.uint8) if alfa is None else np.array(alfa)

def lab(rgb): return cv2.cvtColor(rgb.astype(np.float32) / 255, cv2.COLOR_RGB2LAB)

def quita_fondo(rgb, tol, color=None, agujeros=(), dentro=None, cierra=0, forma=None, resto=3):
    """Alfa del escudo: fuera todo lo que tiene el color del fondo y toca el borde; el filo se calcula mezclando los dos colores."""
    h, w = rgb.shape[:2]; L = lab(rgb); dentro = np.ones((h, w), bool) if dentro is None else dentro
    borde = np.zeros((h, w), np.uint8); borde[0], borde[-1], borde[:, 0], borde[:, -1] = 1, 1, 1, 1
    if not dentro.all(): borde = (cv2.morphologyEx(dentro.astype(np.uint8), cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8)) > 0).astype(np.uint8) & dentro
    m = borde > 0; b = np.median(rgb[m], axis=0) if color is None else np.array(color, float)
    bl = lab(b.reshape(1, 1, 3))[0, 0]; dif = np.sqrt(((L - bl) ** 2).sum(-1)); parejo = float((dif[m] < tol).mean())
    cand = ((dif < tol) & dentro).astype(np.uint8); _, et = cv2.connectedComponents(cand, connectivity=4)
    semillas = set(np.unique(et[m & (cand > 0)])) - {0}
    for x, y in agujeros:
        if et[y, x]: semillas.add(int(et[y, x]))
        else: print(f'  en {x},{y} no hay color de fondo')
    fuera = np.isin(et, list(semillas)) & dentro
    # Lo que se parece bastante al fondo y está pegado a él también es fondo: son los restos que deja la compresión alrededor del escudo
    _, et = cv2.connectedComponents((((dif < tol * 2.1) & dentro) | fuera).astype(np.uint8), connectivity=4); alcance = cv2.dilate(fuera.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * resto + 1, 2 * resto + 1))) > 0
    fuera |= np.isin(et, list(set(np.unique(et[fuera])) - {0})) & alcance; fuera |= ~dentro
    if cierra: # el fondo se ha colado por una parte del escudo que es del mismo color: se tapan los huecos más estrechos que `cierra`
        k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (cierra, cierra)); q = cv2.copyMakeBorder((~fuera).astype(np.uint8), cierra, cierra, cierra, cierra, cv2.BORDER_CONSTANT); q = cv2.morphologyEx(q, cv2.MORPH_CLOSE, k)[cierra:-cierra, cierra:-cierra]
        cs, _ = cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); q[:] = 0; cv2.drawContours(q, cs, -1, 1, -1); fuera = (q == 0) | ~dentro
    if forma == 'envolvente': # escudo sin contorno y del color del fondo: vale la forma convexa que lo envuelve
        q = np.zeros((h, w), np.uint8); cv2.fillConvexPoly(q, cv2.convexHull(np.argwhere(~fuera)[:, ::-1].astype(np.int32)), 1); fuera = q == 0
    elif forma is not None: q = np.zeros((h, w), np.uint8); cv2.fillPoly(q, [np.array(forma, np.int32)], 1); fuera = q == 0
    # Fuera motas sueltas: se queda la pieza grande y lo que mida al menos un 0,4 % de ella
    n, et2, est, _ = cv2.connectedComponentsWithStats((~fuera).astype(np.uint8), connectivity=8)
    if n > 1:
        gran = est[1:, cv2.CC_STAT_AREA].max(); buenos = [k for k in range(1, n) if est[k, cv2.CC_STAT_AREA] >= gran * 0.004]; fuera |= ~np.isin(et2, buenos)
    # Filo: en una banda estrecha, cuánto hay de escudo y cuánto de fondo en cada punto
    r = max(1, round(max(h, w) / 500)); seguro = cv2.erode((~fuera).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 3, 2 * r + 3))) > 0
    banda = (cv2.dilate((~fuera).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & ~seguro & dentro
    _, cerca = cv2.distanceTransformWithLabels((~seguro).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(seguro); tabla = np.zeros((cerca.max() + 1, 3), np.float32); tabla[cerca[ys, xs]] = rgb[ys, xs]
    F = tabla[cerca[banda]]; C = rgb[banda].astype(np.float32); B = b.astype(np.float32); d = F - B; dd = (d * d).sum(1)
    a = np.clip(((C - B) * d).sum(1) / np.maximum(dd, 1), 0, 1); a = np.where(dd < 900, np.where(fuera[banda], 0, 1), a)  # si el filo es casi del color del fondo, manda la forma
    alfa = np.where(fuera, 0, 255).astype(np.float32); alfa[banda] = a * 255; sal = rgb.astype(np.float32).copy(); av = np.maximum(a, 0.05)[:, None]
    limpio = np.clip((C - (1 - a[:, None]) * B) / av, 0, 255); sal[banda] = np.where(a[:, None] > 0.5, limpio, F)
    return np.clip(sal, 0, 255).astype(np.uint8), np.clip(alfa, 0, 255).astype(np.uint8), b, parejo

def con_ribete(s, n):
    """Ribete blanco de n puntos: sobre blanco no se nota y sobre oscuro despega los escudos de borde negro."""
    k = 2; a = s[..., 3]; h, w = a.shape; m = (cv2.resize(a, (w * k, h * k), interpolation=cv2.INTER_LINEAR) > 110).astype(np.uint8); m = cv2.copyMakeBorder(m, 40, 40, 40, 40, cv2.BORDER_CONSTANT); d = cv2.distanceTransform(1 - m, cv2.DIST_L2, 5) / k
    f = (d <= n).astype(np.uint8); f = cv2.morphologyEx(f, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * n * k + 1, 2 * n * k + 1))); cs, _ = cv2.findContours(f, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); q = np.zeros_like(f); cv2.drawContours(q, cs, -1, 1, -1)  # sin huecos
    q = cv2.GaussianBlur(q.astype(np.float32), (0, 0), 1.4 * k); q = np.clip((q - .5) * 2.6 * k + .5, 0, 1)[40:-40, 40:-40]; b = cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA)[..., None]; al = a[..., None].astype(np.float32) / 255; t = al + b * (1 - al)
    return np.dstack([(s[..., :3] * al + 255 * b * (1 - al)) / np.maximum(t, 1e-4), t * 255]).clip(0, 255).round().astype(np.uint8)

def encaja(rgb, alfa, caja, ribete=0):
    """Escala con el alfa premultiplicado y centra en la caja."""
    h, w = alfa.shape; W, H = caja; e = min((W - 2 - 2 * ribete) / w, (H - 2 - 2 * ribete) / h); nw, nh = max(1, round(w * e)), max(1, round(h * e))
    f = alfa.astype(np.float32) / 255; pre = np.dstack([rgb.astype(np.float32) * f[..., None], alfa.astype(np.float32)])
    r = cv2.resize(pre, (nw, nh), interpolation=cv2.INTER_AREA if e < 1 else cv2.INTER_CUBIC); al = np.clip(r[..., 3], 0, 255); co = np.clip(r[..., :3] / np.maximum(al[..., None] / 255, 1e-3), 0, 255)
    s = np.zeros((H, W, 4), np.uint8); x, y = (W - nw) // 2, (H - nh) // 2; s[y:y + nh, x:x + nw] = np.dstack([co, al]).round().astype(np.uint8); s[s[..., 3] == 0] = 0
    if ribete: s = con_ribete(s, ribete); s[s[..., 3] == 0] = 0
    return Image.fromarray(s, 'RGBA'), e

def hoja(sal, g, p):
    """El escudo sobre los tres fondos de la web, en grande y al tamaño de las listas."""
    h = Image.new('RGB', (1080, 300), '#dfe5e9')
    for j, f in enumerate(('#ffffff', '#1b2833', '#c4262d')):
        c = Image.new('RGB', (246, 296), f); m = g.resize((222, 259), Image.LANCZOS); c.paste(m, (12, 18), m); h.paste(c, (250 * j, 0))
        if j < 2:
            c = Image.new('RGB', (156, 296), f)
            for an, y in ((108, 10), (56, 150), (28, 230)): m = p.resize((an, an * 7 // 6), Image.LANCZOS); c.paste(m, ((156 - an) // 2, y), m)
            h.paste(c, (758 + 160 * j, 0))
    h.save(sal)

def main():
    a = argparse.ArgumentParser(); a.add_argument('equipo'); a.add_argument('imagen'); a.add_argument('--caja'); a.add_argument('--circulo', action='store_true')
    a.add_argument('--hoja'); a.add_argument('--ribete', default='6,5'); a.add_argument('--fondo', default='auto'); a.add_argument('--tol', type=float, default=14); a.add_argument('--cierra', type=int, default=0); a.add_argument('--envolvente', action='store_true'); a.add_argument('--poligono', nargs='+'); a.add_argument('--agujero', action='append', default=[]); a.add_argument('--a', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'web', 'escudos'))
    o = a.parse_args(); rgb, alfa = carga(o.imagen)
    if o.caja:
        x0, y0, x1, y1 = map(int, o.caja.split(',')); rgb, alfa = rgb[y0:y1, x0:x1], alfa[y0:y1, x0:x1]
    h, w = alfa.shape; print(f'{o.equipo}: {w}x{h}'); dentro, amplia = None, 1
    if max(h, w) < 420:
        amplia = 3; rgb = cv2.bilateralFilter(cv2.resize(rgb, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC), 9, 22, 5); alfa = cv2.resize(alfa, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC); h, w = alfa.shape
        o.agujero = [','.join(str(int(v) * 3) for v in g.split(',')) for g in o.agujero]; o.cierra *= 3; o.poligono = o.poligono and [','.join(str(int(v) * 3) for v in g.split(',')) for g in o.poligono]
    if o.circulo:
        yy, xx = np.ogrid[:h, :w]; r = min(w, h) / 2 - 1.5; dentro = (xx - (w - 1) / 2) ** 2 + (yy - (h - 1) / 2) ** 2 <= r * r
    if o.fondo == 'no': alfa = np.where(dentro, alfa, 0).astype(np.uint8) if dentro is not None else alfa
    elif (alfa < 128).mean() > 0.01 or max(alfa[0, 0], alfa[0, -1], alfa[-1, 0], alfa[-1, -1]) < 128: print('  ya venía sin fondo')
    else:
        col = None if o.fondo == 'auto' else [int(o.fondo[k:k + 2], 16) for k in (1, 3, 5)]
        rgb, alfa, b, parejo = quita_fondo(rgb, o.tol, col, [tuple(map(int, g.split(','))) for g in o.agujero], dentro, o.cierra, 'envolvente' if o.envolvente else [tuple(map(int, g.split(','))) for g in o.poligono] if o.poligono else None, 3 * amplia)
        print(f'  fondo #{"".join(f"{int(round(c)):02x}" for c in b)}, parejo en el {parejo:.0%} del borde{"" if parejo > .97 else "  <- MIRAR: el fondo no es liso"}')
    ys, xs = np.nonzero(alfa > 10)
    if not len(ys): sys.exit('  no queda escudo: revisar --fondo y --tol')
    q = slice(ys.min(), ys.max() + 1), slice(xs.min(), xs.max() + 1); rgb, alfa = rgb[q], alfa[q]; h, w = alfa.shape
    os.makedirs(os.path.join(o.a, 'm'), exist_ok=True); rg, rp = map(int, o.ribete.split(',')); g, e = encaja(rgb, alfa, G, rg); p, _ = encaja(rgb, alfa, P, rp)
    for im, r in ((g, f'{o.equipo}.webp'), (p, f'm/{o.equipo}.webp')): im.save(os.path.join(o.a, r), 'WEBP', quality=90, alpha_quality=100, method=6)
    t = [os.path.getsize(os.path.join(o.a, r)) / 1024 for r in (f'{o.equipo}.webp', f'm/{o.equipo}.webp')]
    e *= amplia; print(f'  escudo de {w // amplia}x{h // amplia}, escala {e:.2f}{"  <- PEQUEÑO: en la portada se verá borroso" if e > 1.35 else ""}; {t[0]:.0f} KB y {t[1]:.0f} KB')

    if o.hoja: hoja(o.hoja, *(Image.open(os.path.join(o.a, r)).convert('RGBA') for r in (f'{o.equipo}.webp', f'm/{o.equipo}.webp')))

if __name__ == '__main__': main()
