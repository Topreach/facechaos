# Composes marketing screenshots: teal swoosh backdrop + headline +
# phone-frame mockup = demo photo + REAL overlay command stream + controls.
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from render_shots import Renderer, font, split_runs, argb

HERE = os.path.dirname(os.path.abspath(__file__))
DUMPS = os.path.join(HERE, 'shots_m')
PHOTO = os.path.join(HERE, 'final', 'demo_player.png')
OUT = os.path.join(HERE, 'marketing')

TEAL_TOP, TEAL_BOT = (13, 68, 56), (6, 37, 30)
WHITE, YELLOW, MINT, LAV = (255, 255, 255), (255, 216, 77), (62, 210, 168), (183, 155, 255)
CREAM = (233, 220, 190)

ARIBLK = 'C:/Windows/Fonts/ariblk.ttf'
SEGUI = 'C:/Windows/Fonts/segoeui.ttf'
SEGB = 'C:/Windows/Fonts/seguisb.ttf'
EMOJI = 'C:/Windows/Fonts/seguiemj.ttf'

W, Y = WHITE, YELLOW
SHOTS = [
    ('gates',  [('MAKE A FACE.', W), ('BEAT THE GATE.', Y)], 'Match expressions. Earn coins.', False),
    ('melody', [('YOUR VOICE.', W), ('YOUR ADVENTURE.', Y)], 'Jump gaps. Cross fire. Go further.', False),
    ('stack',  [('SMILE.', W), ('STACK.', Y), ('WIN.', W)], 'Time your smile. Build your tower.', False),
    ('racing', [('YOUR VOICE.', W), ('YOUR SPEED.', Y)], 'Race the computer. Chase the finish.', False),
    ('dodge',  [('MOVE YOUR HEAD.', W), ('DODGE THE TRAFFIC.', Y)], 'Find the clear lane.', False),
    ('traffic',[('SAY THE ANSWER.', W), ('WIN THE COIN.', Y)], 'Speak or tap A, B, C - 14 quiz worlds.', True),
]
WORLD_W, WORLD_H = 390.0, 754.0


def sparkle(d, cx, cy, r, color):
    pts = [(cx, cy - r), (cx + r * .22, cy - r * .22), (cx + r, cy), (cx + r * .22, cy + r * .22),
           (cx, cy + r), (cx - r * .22, cy + r * .22), (cx - r, cy), (cx - r * .22, cy - r * .22)]
    d.polygon(pts, fill=color)


def backdrop(size, wide=False):
    w, h = size
    top = np.array(TEAL_TOP, np.float32)
    bot = np.array(TEAL_BOT, np.float32)
    t = np.linspace(0, 1, h)[:, None, None]
    arr = np.repeat(top + (bot - top) * t, w, axis=1).astype(np.uint8)
    img = Image.fromarray(arr, 'RGB').convert('RGBA')
    d = ImageDraw.Draw(img)
    if wide:
        arcs = [
            (-w * .02, h * -.55, w * .10, w * .012, YELLOW + (170,)),
            (w * .30, h * 1.55, w * .35, w * .015, MINT + (140,)),
            (w * .40, h * 1.60, w * .30, w * .012, LAV + (110,)),
            (w * .96, h * -.35, w * .18, w * .015, MINT + (170,)),
            (w * 1.04, h * .45, w * .16, w * .013, YELLOW + (160,)),
            (w * .92, h * 1.30, w * .22, w * .014, YELLOW + (150,)),
        ]
        sparks = [
            (w * .03, h * .10, w * .008, YELLOW), (w * .42, h * .16, w * .007, WHITE),
            (w * .50, h * .88, w * .009, YELLOW), (w * .24, h * .92, w * .006, LAV),
            (w * .58, h * .10, w * .007, WHITE), (w * .97, h * .82, w * .008, MINT),
        ]
    else:
        arcs = [
            (-w * .18, h * .30, w * .42, w * .045, MINT + (200,)),
            (w * 1.05, h * .16, w * .34, w * .05, YELLOW + (180,)),
            (w * 1.08, h * .62, w * .40, w * .06, MINT + (150,)),
            (-w * .06, h * .82, w * .30, w * .04, YELLOW + (160,)),
            (w * .5, h * 1.18, w * .75, w * .05, LAV + (120,)),
        ]
        sparks = [
            (w * .08, h * .20, w * .028, YELLOW), (w * .90, h * .12, w * .032, YELLOW),
            (w * .82, h * .34, w * .02, WHITE), (w * .10, h * .56, w * .022, YELLOW),
            (w * .94, h * .70, w * .026, WHITE), (w * .06, h * .74, w * .018, LAV),
            (w * .30, h * .90, w * .02, YELLOW), (w * .70, h * .92, w * .026, MINT),
        ]
    for (cx, cy, rad, wid, col) in arcs:
        d.ellipse((cx - rad, cy - rad, cx + rad, cy + rad), outline=col, width=int(wid))
    for (cx, cy, r, col) in sparks:
        sparkle(d, cx, cy, r, col + (255,))
    return img


def logo(d, cx, cy, s):
    # smiley + FACE CHAOS
    f = font(ARIBLK, s * 1.05)
    tw = f.getlength('FACE CHAOS')
    total = s * 2.3 + tw
    ex = cx - total / 2 + s
    d.ellipse((ex - s, cy - s, ex + s, cy + s), fill=YELLOW)
    d.ellipse((ex - s * .55, cy - s * .3, ex - s * .15, cy + s * .1), fill=TEAL_BOT)
    d.ellipse((ex + s * .15, cy - s * .3, ex + s * .55, cy + s * .1), fill=TEAL_BOT)
    d.arc((ex - s * .6, cy - s * .1, ex + s * .6, cy + s * .7), 20, 160,
          fill=TEAL_BOT, width=int(s * .16))
    tx = ex + s * 1.3
    d.text((tx, cy), 'FACE ', font=f, fill=WHITE, anchor='lm')
    d.text((tx + f.getlength('FACE '), cy), 'CHAOS', font=f, fill=YELLOW, anchor='lm')


def headline(d, cx, y, lines, size, max_w):
    segs = [(t, c) for t, c in lines]
    # try one line; split into a line per segment when too wide
    f = font(ARIBLK, size)
    one_w = sum(f.getlength(t + ' ') for t, _ in segs)
    rows = [segs] if one_w <= max_w else [[s] for s in segs]
    # shrink until the widest row fits
    while True:
        widest = max(sum(f.getlength(t + ' ') for t, _ in row) for row in rows)
        if widest <= max_w or size < 30:
            break
        size *= .94
        f = font(ARIBLK, size)
    yy = y
    for row in rows:
        tw = sum(f.getlength(t + ' ') for t, _ in row)
        x = cx - tw / 2
        for t, col in row:
            d.text((x, yy), t, font=f, fill=col, stroke_width=int(size * .04),
                   stroke_fill=(6, 30, 25))
            x += f.getlength(t + ' ')
        yy += size * 1.15
    return yy


def draw_controls(layer, d):
    iw, ih = layer.size
    s = iw / WORLD_W
    # Games pill
    bx, by, bw, bh = 26 * s / 2.7, ih - 118 * s / 2.7, 120 * s / 2.7, 40 * s / 2.7
    d.rounded_rectangle((bx, by, bx + bw, by + bh), bh / 2, fill=YELLOW)
    fe = font(EMOJI, bh * .5); fb = font(SEGB, bh * .42)
    d.text((bx + bh * .34, by + bh * .5), '\U0001F3AE', font=fe, anchor='lm', embedded_color=True)
    d.text((bx + bh * .34 + bh * .55, by + bh * .52), 'Games', font=fb,
           fill=(60, 50, 20), anchor='lm')
    # Pause button
    px, py, pr = iw / 2, ih - 74 * s / 2.7, 34 * s / 2.7
    d.ellipse((px - pr, py - pr, px + pr, py + pr), fill=(240, 248, 244), outline=(255, 255, 255), width=int(pr * .1))
    d.ellipse((px - pr * .82, py - pr * .82, px + pr * .82, py + pr * .82), fill=(14, 92, 74))
    bw2 = pr * .22
    d.rounded_rectangle((px - pr * .4, py - pr * .38, px - pr * .4 + bw2, py + pr * .38), bw2 / 2, fill=WHITE)
    d.rounded_rectangle((px + pr * .4 - bw2, py - pr * .38, px + pr * .4, py + pr * .38), bw2 / 2, fill=WHITE)
    d.text((px, py + pr * 1.55), 'Pause', font=font(SEGUI, pr * .5), fill=WHITE, anchor='mm')
    # stop square
    d.rounded_rectangle((iw - 60 * s / 2.7, ih - 104 * s / 2.7, iw - 40 * s / 2.7, ih - 84 * s / 2.7),
                        4 * s / 2.7, fill=(240, 248, 244))


def interior(dump_name, iw, ih, trim_banner):
    """demo photo + real overlay stream + chrome, sized iw x ih."""
    layer = Image.new('RGBA', (iw, ih), (0, 0, 0, 255))
    # photo top-anchored, scaled to interior width, then blur-stretched to fill
    ph = Image.open(PHOTO).convert('RGBA')
    pw, phh = ph.size
    nh = int(iw * phh / pw)
    ph = ph.resize((iw, nh), Image.LANCZOS)
    layer.alpha_composite(ph)
    gap_top = nh - 4
    if gap_top < ih:
        band = ph.crop((0, phh - 50, pw, phh)).resize((iw, ih - gap_top), Image.LANCZOS)
        band = band.filter(ImageFilter.GaussianBlur(40)).point(lambda v: v * .75)
        layer.alpha_composite(band.convert('RGBA'), (0, gap_top))
    cmds = json.load(open(os.path.join(DUMPS, dump_name + '.json'), encoding='utf8'))
    if trim_banner:
        for i in range(len(cmds) - 1, -1, -1):
            c = cmds[i]
            if c[0] == 8 and abs(c[2] - 429 * WORLD_H / 844) < 40 and abs(c[4] - 491 * WORLD_H / 844) < 40:
                cmds = cmds[:i]; break
    s = iw / WORLD_W
    r = Renderer(iw, ih, s, 0, opaque=False)
    r.run(cmds)
    layer.alpha_composite(r.img)
    d = ImageDraw.Draw(layer)
    draw_controls(layer, d)
    # honest label like the Android shots, under the stage badge
    d.text((iw * .38, 118 * s), 'Illustrative demo player', font=font(SEGUI, 4.2 * s),
           fill=(255, 255, 255, 200), anchor='mm')
    return layer


def build(name, lines, sub, trim, canvas):
    w, h = canvas
    img = backdrop(canvas)
    d = ImageDraw.Draw(img)
    ls = w * .030
    logo(d, w / 2, h * .052, ls)
    sub_y = headline(d, w / 2, h * .085, lines, w * .088, w * .96) + w * .012
    d.text((w / 2, sub_y), sub, font=font(SEGB, w * .035),
           fill=(240, 244, 240), anchor='mm')
    # phone frame — interior always keeps the 390x754 world aspect
    frame_top = int(sub_y + w * .045)
    fh = h - frame_top - int(h * .045)
    inner = int(fh * .013)
    ih = fh - 2 * inner
    iw = int(ih * WORLD_W / WORLD_H)
    fw = iw + inner * 2
    fx = (w - fw) // 2
    d.rounded_rectangle((fx, frame_top, fx + fw, frame_top + fh), fw * .09, fill=CREAM)
    d.rounded_rectangle((fx + inner, frame_top + inner, fx + fw - inner, frame_top + fh - inner),
                        fw * .07, fill=(8, 30, 26))
    # interior content clipped to rounded rect
    content = interior(name, iw, ih, trim)
    mask = Image.new('L', (iw, ih), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, iw, ih), fw * .06, fill=255)
    img.paste(content, (fx + inner, frame_top + inner), mask)
    # status bar hint inside frame top
    d.rounded_rectangle((fx + inner + iw * .32, frame_top + inner + 6,
                         fx + inner + iw * .68, frame_top + inner + 6 + ih * .012),
                        ih * .006, fill=(8, 30, 26))
    return img


def banner(name, canvas=(3840, 1646)):
    """Product-page header creative: logo + headline left, phone mockup right."""
    w, h = canvas
    img = backdrop(canvas, wide=True)
    d = ImageDraw.Draw(img)
    lm = int(w * .07)
    logo(d, lm + w * .07, h * .17, w * .016)
    yy = h * .26
    f = font(ARIBLK, h * .115)
    d.text((lm, yy), 'MAKE A FACE.', font=f, fill=WHITE,
           stroke_width=int(h * .005), stroke_fill=(6, 30, 25))
    d.text((lm, yy + h * .14), 'BEAT THE CHAOS.', font=f, fill=YELLOW,
           stroke_width=int(h * .005), stroke_fill=(6, 30, 25))
    d.text((lm, yy + h * .31), '29 hands-free mini-games - play with your face, head and voice.',
           font=font(SEGB, h * .045), fill=(240, 244, 240))
    d.text((lm, yy + h * .40), 'No touch needed. Record and share the fun.',
           font=font(SEGB, h * .045), fill=MINT)
    # phone mockup, right side, slight bleed off the bottom edge
    fh = int(h * 1.25)
    inner = int(fh * .012)
    ih = fh - 2 * inner
    iw = int(ih * WORLD_W / WORLD_H)
    fw = iw + inner * 2
    fx = int(w * .62)
    fy = int(h * .09)
    d.rounded_rectangle((fx, fy, fx + fw, fy + fh), fw * .09, fill=CREAM)
    d.rounded_rectangle((fx + inner, fy + inner, fx + fw - inner, fy + fh - inner),
                        fw * .07, fill=(8, 30, 26))
    content = interior(name, iw, ih, False)
    mask = Image.new('L', (iw, ih), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, iw, ih), fw * .06, fill=255)
    img.paste(content, (fx + inner, fy + inner), mask)
    return img


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for name, lines, sub, trim in SHOTS:
        for prefix, size in (('iphone', (1290, 2796)), ('ipad', (2048, 2732))):
            img = build(name, lines, sub, trim, size)
            p = os.path.join(OUT, f'{prefix}_{name}.png')
            img.convert('RGB').save(p)
            print(p)
    if len(sys.argv) > 1 and sys.argv[1] == 'banner':
        p = os.path.join(OUT, 'header_3840x1646.png')
        banner('gates').convert('RGB').save(p)
        print(p)
