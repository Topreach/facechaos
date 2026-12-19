# Renders overlay command-stream JSON dumps into store-resolution PNGs.
# Ops: 0 save,1 restore,2 translate,3 scale,4 rotate,5 clip,6 drawColor,
#      7 rect,8 roundrect,9 oval,10 line,11 path,12 text,13 bitmap.
# Paint: [color,style,stroke,textSize,align,cap,shR,shX,shY,shC,shader]
#   style: 0 fill, 1 stroke, 2 fill+stroke   align: 0 left,1 center,2 right
# Shader: [x0,y0,x1,y1,[colors],[positions|null]]
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
RES = os.path.join(ROOT, 'android-app', 'app', 'src', 'main', 'res', 'drawable-nodpi')
MAIN = 'C:/Windows/Fonts/segoeui.ttf'
BOLD = 'C:/Windows/Fonts/seguisb.ttf'
EMOJI = 'C:/Windows/Fonts/seguiemj.ttf'
WORLD_W = 390.0

ATLAS = {i: n for i, n in enumerate([
    'animal_atlas', 'animal_choir_atlas', 'collection_atlas', 'emoji_atlas',
    'emoji_extra_atlas', 'escape_atlas', 'garden_music_atlas', 'voice_atlas'])}
_atlas_cache = {}
_font_cache = {}

def argb(v):
    v &= 0xFFFFFFFF
    return (v >> 16 & 255, v >> 8 & 255, v & 255, v >> 24 & 255)

def atlas(i):
    if i not in _atlas_cache:
        p = os.path.join(RES, ATLAS[int(i)] + '.png')
        _atlas_cache[i] = Image.open(p).convert('RGBA') if os.path.exists(p) else None
    return _atlas_cache[i]

def font(path, size):
    key = (path, round(size, 1))
    if key not in _font_cache:
        _font_cache[key] = ImageFont.truetype(path, max(4, int(round(key[1]))))
    return _font_cache[key]

# affine matrix: (a,b,c,d,e,f) -> x'=a*x+c*y+e ; y'=b*x+d*y+f
def mat_mul(m, n):
    a,b,c,d,e,f = m; A,B,C,D,E,F = n
    return (a*A+c*B, b*A+d*B, a*C+c*D, b*C+d*D, a*E+c*F+e, b*E+d*F+f)
def tx(m, x, y):
    return (m[0]*x+m[2]*y+m[4], m[1]*x+m[3]*y+m[5])
def sx(m): return math.hypot(m[0], m[1])
def sy(m): return math.hypot(m[2], m[3])
def t_mat(dx, dy): return (1,0,0,1,dx,dy)
def s_mat(x, y): return (x,0,0,y,0,0)
def r_mat(deg, x, y):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    return (c, s, -s, c, x - c*x + s*y, y - s*x - c*y)

def is_emoji(ch):
    o = ord(ch)
    return (0x1F000 <= o <= 0x1FAFF or 0x2600 <= o <= 0x27BF or
            o in (0x2B50, 0x2B55, 0x2705, 0x274C, 0x2753, 0x2757) or
            o in (0xFE0F, 0x200D) or 0x1F1E6 <= o <= 0x1F1FF)

def split_runs(text):
    runs, cur, mode = [], '', None
    for ch in text:
        e = is_emoji(ch) or ord(ch) in (0xFE0F, 0x200D)
        if mode is None:
            mode = e
        if e != mode:
            runs.append((cur, mode)); cur, mode = '', e
        cur += ch
    if cur: runs.append((cur, mode))
    return runs

class Renderer:
    def __init__(self, w, h, scale, offy=0.0, opaque=True):
        self.img = Image.new('RGBA', (w, h), (0, 0, 0, 255 if opaque else 0))
        self.base = (scale, 0, 0, scale, 0, offy)   # world -> device
        self.m = self.base
        self.stack = []
        self.scale = scale

    def paint_attrs(self, p):
        return dict(color=argb(int(p[0])), style=int(p[1]), stroke=float(p[2]),
                    size=float(p[3]), align=int(p[4]), cap=int(p[5]),
                    sh_r=float(p[6]), sh_x=float(p[7]), sh_y=float(p[8]),
                    sh_c=argb(int(p[9])), shader=p[10] if len(p) > 10 else None)

    def shadow(self, draw_fn, pa):
        if pa['sh_r'] > 0 and pa['sh_c'][3] > 0:
            layer = Image.new('RGBA', self.img.size, (0, 0, 0, 0))
            d = ImageDraw.Draw(layer)
            draw_fn(d, layer, pa['sh_c'], pa['sh_x'] * sx(self.m), pa['sh_y'] * sy(self.m))
            layer = layer.filter(ImageFilter.GaussianBlur(pa['sh_r'] * self.scale * .7))
            self.img.alpha_composite(layer)

    def gradient_img(self, bbox, sh):
        kind = int(sh[0])
        colors, pos = sh[5], sh[6] if len(sh) > 6 else None
        W, H = self.img.size
        l, t = int(max(0, bbox[0])) - 1, int(max(0, bbox[1])) - 1
        r, b = int(min(W, bbox[2])) + 2, int(min(H, bbox[3])) + 2
        if r <= l or b <= t: return None
        ys, xs = np.mgrid[t:b, l:r]
        if kind == 0:  # linear
            x0, y0, x1, y1 = sh[1:5]
            px0, py0 = tx(self.m, x0, y0)
            px1, py1 = tx(self.m, x1, y1)
            dx, dy = px1 - px0, py1 - py0
            L = dx * dx + dy * dy or 1.0
            tt = ((xs - px0) * dx + (ys - py0) * dy) / L
        else:  # radial: [1,x,y,r,0,colors,pos]
            px, py = tx(self.m, sh[1], sh[2])
            rad = sh[3] * sx(self.m) or 1.0
            tt = np.sqrt((xs - px) ** 2 + (ys - py) ** 2) / rad
        tt = np.clip(tt, 0, 1)
        stops = [argb(int(c)) for c in colors]
        n = len(stops)
        if pos and len(pos) == n:
            pts = np.asarray(pos, dtype=float)
        else:
            pts = np.linspace(0, 1, n)
        arr = np.zeros((b - t, r - l, 4), np.float32)
        for ch in range(4):
            ch_v = np.asarray([s[ch] for s in stops], dtype=float)
            arr[..., ch] = np.interp(tt, pts, ch_v)
        return Image.fromarray(arr.astype(np.uint8), 'RGBA'), (l, t)

    def fill_geo(self, kind, box, pa, rx=0):
        l, t, r, b = box
        dl, dt = tx(self.m, l, t); dr, db = tx(self.m, r, b)
        dev = (min(dl, dr), min(dt, db), max(dl, dr), max(dt, db))
        rotated = abs(self.m[1]) > 1e-6 or abs(self.m[2]) > 1e-6
        def draw_color(d, layer, color, ox=0, oy=0):
            bx = (dev[0]+ox, dev[1]+oy, dev[2]+ox, dev[3]+oy)
            if rotated:
                pts = [tx(self.m, *p) for p in [(l,t),(r,t),(r,b),(l,b)]]
                d.polygon([(x+ox, y+oy) for x, y in pts], fill=color)
            elif kind == 'rrect':
                d.rounded_rectangle(bx, rx * sx(self.m), fill=color)
            elif kind == 'oval':
                d.ellipse(bx, fill=color)
            else:
                d.rectangle(bx, fill=color)
        if pa['shader']:
            mask = Image.new('L', (dev[2]-dev[0]+4 and self.img.size[0], self.img.size[1]), 0)
            mask = Image.new('L', self.img.size, 0)
            md = ImageDraw.Draw(mask)
            draw_color(md, mask, 255)
            g = self.gradient_img(dev, pa['shader'])
            if g:
                gi, (gl, gt) = g
                region = self.img.crop((gl, gt, gl + gi.size[0], gt + gi.size[1]))
                region.paste(gi, (0, 0), mask.crop((gl, gt, gl + gi.size[0], gt + gi.size[1])))
                self.img.paste(region, (gl, gt))
        else:
            d = ImageDraw.Draw(self.img)
            if pa['style'] in (0, 2):
                self.shadow(draw_color, pa)
                draw_color(d, self.img, pa['color'])
            if pa['style'] in (1, 2):
                w = max(1, int(pa['stroke'] * sx(self.m)))
                if rotated:
                    pts = [tx(self.m, *p) for p in [(l,t),(r,t),(r,b),(l,b)]]
                    d.line(pts + [pts[0]], fill=pa['color'], width=w, joint='curve')
                elif kind == 'rrect':
                    d.rounded_rectangle(dev, rx * sx(self.m), outline=pa['color'], width=w)
                elif kind == 'oval':
                    d.ellipse(dev, outline=pa['color'], width=w)
                else:
                    d.rectangle(dev, outline=pa['color'], width=w)

    def draw_text(self, text, x, y, pa):
        size = pa['size'] * sx(self.m)
        if size < 2: return
        runs = split_runs(text)
        def run_font(e):
            return font(EMOJI if e else BOLD, size)
        widths = [run_font(e).getlength(r) for r, e in runs]
        total = sum(widths)
        ax, ay = tx(self.m, x, y)
        if pa['align'] == 1: ax -= total / 2
        elif pa['align'] == 2: ax -= total
        rotated = abs(self.m[1]) > 1e-6 or abs(self.m[2]) > 1e-6
        if rotated:
            # render on a layer, warp back through the matrix
            layer = Image.new('RGBA', (int(total * 1.6) + 20, int(size * 1.7) + 20), (0,0,0,0))
            ld = ImageDraw.Draw(layer)
            cx = 10
            for (r, e), w in zip(runs, widths):
                ld.text((cx, size * 1.15), r, font=run_font(e), fill=pa['color'],
                        anchor='ls', embedded_color=e)
                cx += w
            a,b,c,d,e,f = self.m
            det = a*d - b*c or 1e-9
            inv = (d/det, -b/det, -c/det, a/det, (c*f-d*e)/det, (b*e-a*f)/det)
            warped = layer.transform(self.img.size, Image.AFFINE,
                                     inv, resample=Image.BICUBIC)
            # map local layer origin to world (0,0) minus padding
            self.img.alpha_composite(warped)
            return
        d = ImageDraw.Draw(self.img)
        cx = ax
        for (r, e), w in zip(runs, widths):
            fnt = run_font(e)
            if pa['sh_r'] > 0 and pa['sh_c'][3] > 0:
                layer = Image.new('RGBA', self.img.size, (0,0,0,0))
                ld = ImageDraw.Draw(layer)
                ld.text((cx + pa['sh_x']*sx(self.m), ay + pa['sh_y']*sy(self.m)),
                        r, font=fnt, fill=pa['sh_c'], anchor='ls', embedded_color=e)
                layer = layer.filter(ImageFilter.GaussianBlur(pa['sh_r'] * self.scale * .7))
                self.img.alpha_composite(layer)
                d = ImageDraw.Draw(self.img)
            d.text((cx, ay), r, font=fnt, fill=pa['color'], anchor='ls', embedded_color=e)
            cx += w

    def draw_path(self, ops, pa):
        pts, cur, start = [], None, None
        def close_seg():
            pass
        d = ImageDraw.Draw(self.img)
        for op in ops:
            k = op[0]
            if k == 0: cur = (op[1], op[2]); start = cur; pts.append(cur)
            elif k == 1: cur = (op[1], op[2]); pts.append(cur)
            elif k == 2:
                x0, y0 = cur; cx, cy, x, y = op[1:5]
                for i in range(1, 13):
                    t = i / 12
                    pts.append(((1-t)**2*x0 + 2*(1-t)*t*cx + t*t*x,
                                (1-t)**2*y0 + 2*(1-t)*t*cy + t*t*y))
                cur = (x, y)
            elif k == 3:
                x0, y0 = cur; c1x, c1y, c2x, c2y, x, y = op[1:7]
                for i in range(1, 13):
                    t = i / 12; u = 1 - t
                    pts.append((u**3*x0 + 3*u*u*t*c1x + 3*u*t*t*c2x + t**3*x,
                                u**3*y0 + 3*u*u*t*c1y + 3*u*t*t*c2y + t**3*y))
                cur = (x, y)
            elif k == 4:
                if start: pts.append(start)
                cur = None
        dev = [tx(self.m, *p) for p in pts]
        if pa['style'] in (0, 2) and len(dev) >= 3:
            if pa['sh_r'] > 0:
                layer = Image.new('RGBA', self.img.size, (0,0,0,0))
                ld = ImageDraw.Draw(layer)
                ld.polygon([(x+pa['sh_x'], y+pa['sh_y']) for x, y in dev], fill=pa['sh_c'])
                layer = layer.filter(ImageFilter.GaussianBlur(pa['sh_r'] * self.scale * .7))
                self.img.alpha_composite(layer)
            d.polygon(dev, fill=pa['color'])
        if pa['style'] == 1:
            d.line(dev, fill=pa['color'], width=max(1, int(pa['stroke'] * sx(self.m))), joint='curve')

    def run(self, commands):
        for c in commands:
            op = c[0]
            if op == 0: self.stack.append(self.m)
            elif op == 1: self.m = self.stack.pop()
            elif op == 2: self.m = mat_mul(self.m, t_mat(c[1], c[2]))
            elif op == 3: self.m = mat_mul(self.m, s_mat(c[1], c[2]))
            elif op == 4: self.m = mat_mul(self.m, r_mat(c[1], c[2], c[3]))
            elif op == 5: pass
            elif op == 6:
                d = ImageDraw.Draw(self.img)
                d.rectangle((0, 0, *self.img.size), fill=argb(int(c[1])))
            elif op == 7:
                self.fill_geo('rect', c[1:5], self.paint_attrs(c[7]))
            elif op == 8:
                self.fill_geo('rrect', c[1:5], self.paint_attrs(c[7]), rx=c[5])
            elif op == 9:
                self.fill_geo('oval', c[1:5], self.paint_attrs(c[7]))
            elif op == 10:
                pa = self.paint_attrs(c[7]); d = ImageDraw.Draw(self.img)
                p1, p2 = tx(self.m, c[1], c[2]), tx(self.m, c[3], c[4])
                d.line([p1, p2], fill=pa['color'], width=max(1, int(pa['stroke'] * sx(self.m))))
            elif op == 11:
                self.draw_path(c[1], self.paint_attrs(c[2]))
            elif op == 12:
                self.draw_text(c[1], c[2], c[3], self.paint_attrs(c[4]))
            elif op == 13:
                img = atlas(c[1]); pa = self.paint_attrs(c[10])
                if img is None: continue
                sl, st, sr, sb = c[2:6]
                sl, st, sr, sb = max(0, sl), max(0, st), min(img.width, sr), min(img.height, sb)
                if sr <= sl or sb <= st: continue
                tile = img.crop((int(sl), int(st), int(sr), int(sb)))
                dl, dt = tx(self.m, c[6], c[7]); dr, db = tx(self.m, c[8], c[9])
                w, h = int(round(dr - dl)), int(round(db - dt))
                if w <= 0 or h <= 0: continue
                tile = tile.resize((w, h), Image.LANCZOS)
                if pa['color'][3] < 255:
                    tile = tile.copy()
                    a = tile.getchannel('A').point(lambda v: v * pa['color'][3] // 255)
                    tile.putalpha(a)
                self.img.alpha_composite(tile, (int(dl), int(dt)))

def backdrop(size):
    w, h = size
    top = np.array([18, 26, 42], np.float32)
    bot = np.array([8, 10, 20], np.float32)
    t = np.linspace(0, 1, h)[:, None, None]
    arr = top + (bot - top) * t
    arr = np.repeat(arr, w, axis=1).astype(np.uint8)
    img = Image.fromarray(arr, 'RGB').convert('RGBA')
    d = ImageDraw.Draw(img, 'RGBA')
    d.ellipse((w*.2, h*.18, w*.8, h*.5), fill=(46, 90, 130, 70))
    img = img.filter(ImageFilter.GaussianBlur(90))
    return img

def render_file(src, out, dev_w, dev_h, world_h, trim_banner=False):
    cmds = json.load(open(src, encoding='utf8'))
    if trim_banner:
        # drop the trailing instruction banner (rrect @y~429-491 + label texts)
        for i in range(len(cmds) - 1, -1, -1):
            c = cmds[i]
            if c[0] == 8 and abs(c[2] - 429) < 30 and abs(c[4] - 491) < 30:
                cmds = cmds[:i]
                break
    scale = dev_w / WORLD_W
    offy = (dev_h - world_h * scale) / 2
    bg = backdrop((dev_w, dev_h))
    r = Renderer(dev_w, dev_h, scale, offy)
    r.run(cmds)
    bg.alpha_composite(r.img)
    bg.convert('RGB').save(out, 'PNG')
    print(out)

if __name__ == '__main__':
    d = sys.argv[1]  # dir containing <name>.json + <name>-ipad.json
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    for name in ['gates', 'choir', 'flag', 'traffic', 'brain', 'win']:
        trim = name in ('traffic', 'brain')
        render_file(os.path.join(d, name + '.json'),
                    os.path.join(out, f'iphone_{name}.png'), 1290, 2796, 844, trim)
        ip = os.path.join(d, name + '-ipad.json')
        if os.path.exists(ip):
            render_file(ip, os.path.join(out, f'ipad_{name}.png'), 2048, 2732, 520.4, trim)
