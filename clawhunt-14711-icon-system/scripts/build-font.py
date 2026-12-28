#!/usr/bin/env python3
"""Build Northstar icon font (TTF/WOFF/WOFF2) + CSS + codepoints from reference/icons.js.
Stroke geometry (2px on 24 grid) is expanded to filled outlines: each flattened
segment becomes a quad, each vertex a round-cap disc. Requires fontTools + brotli."""
import re, json, math, os
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, 'reference/icons.js')).read()
icons = []
for m in re.finditer(r"I\('([^']+)','[^']+','[^']+','(.*)'\)", src):
    icons.append((m.group(1), m.group(2)))
assert len(icons) == 48, len(icons)

def attrs(tag):
    return {k: float(v) for k, v in re.findall(r'(\w+)="([\d.]+)"', tag)}

def arc_pts(x1, y1, rx, ry, large, sweep, x2, y2):
    # SVG endpoint arc -> polyline (no rotation in this icon set)
    if rx == 0 or ry == 0: return [(x2, y2)]
    dx, dy = (x1 - x2) / 2, (y1 - y2) / 2
    lam = dx*dx/(rx*rx) + dy*dy/(ry*ry)
    if lam > 1: rx *= math.sqrt(lam); ry *= math.sqrt(lam)
    num = rx*rx*ry*ry - rx*rx*dy*dy - ry*ry*dx*dx
    den = rx*rx*dy*dy + ry*ry*dx*dx
    co = math.sqrt(max(0, num/den)) * (1 if large != sweep else -1)
    cx = co*rx*dy/ry + (x1+x2)/2; cy = -co*ry*dx/rx + (y1+y2)/2
    def ang(x, y): return math.atan2((y-cy)/ry, (x-cx)/rx)
    a1, a2 = ang(x1, y1), ang(x2, y2)
    da = a2 - a1
    if sweep and da < 0: da += 2*math.pi
    if not sweep and da > 0: da -= 2*math.pi
    n = max(4, int(abs(da) / (math.pi/16)))
    return [(cx + rx*math.cos(a1 + da*i/n), cy + ry*math.sin(a1 + da*i/n)) for i in range(1, n+1)]

def flatten_path(d):
    toks = re.findall(r'[MLHVCSQAZmlhvcsqaz]|-?\d*\.?\d+', d)
    subs, cur, i, cmd, start, prev_c = [], [], 0, None, None, None
    def num():
        nonlocal i; v = float(toks[i]); i += 1; return v
    x = y = 0.0
    while i < len(toks):
        if re.match(r'[A-Za-z]', toks[i]): cmd = toks[i]; i += 1
        rel = cmd.islower(); c = cmd.upper()
        if c == 'M':
            x, y = num(), num()
            if rel and cur: x += cur[-1][0]; y += cur[-1][1]
            if cur: subs.append(cur)
            cur = [(x, y)]; start = (x, y); cmd = 'l' if rel else 'L'
        elif c == 'L':
            nx, ny = num(), num()
            if rel: nx += x; ny += y
            x, y = nx, ny; cur.append((x, y))
        elif c == 'H':
            nx = num() + (x if rel else 0); x = nx; cur.append((x, y))
        elif c == 'V':
            ny = num() + (y if rel else 0); y = ny; cur.append((x, y))
        elif c in 'CQ':
            pts = [(num(), num()) for _ in range(3 if c == 'C' else 2)]
            if rel: pts = [(px+x, py+y) for px, py in pts]
            p0 = (x, y)
            for k in range(1, 17):
                t = k/16; u = 1-t
                if c == 'C':
                    px = u**3*p0[0] + 3*u*u*t*pts[0][0] + 3*u*t*t*pts[1][0] + t**3*pts[2][0]
                    py = u**3*p0[1] + 3*u*u*t*pts[0][1] + 3*u*t*t*pts[1][1] + t**3*pts[2][1]
                else:
                    px = u*u*p0[0] + 2*u*t*pts[0][0] + t*t*pts[1][0]
                    py = u*u*p0[1] + 2*u*t*pts[0][1] + t*t*pts[1][1]
                cur.append((px, py))
            prev_c = pts[-2]; x, y = pts[-1]
        elif c == 'S':
            pts = [(num(), num()) for _ in range(2)]
            if rel: pts = [(px+x, py+y) for px, py in pts]
            c1 = (2*x-prev_c[0], 2*y-prev_c[1]) if prev_c else (x, y)
            p0 = (x, y)
            for k in range(1, 17):
                t = k/16; u = 1-t
                cur.append((u**3*p0[0]+3*u*u*t*c1[0]+3*u*t*t*pts[0][0]+t**3*pts[1][0],
                            u**3*p0[1]+3*u*u*t*c1[1]+3*u*t*t*pts[0][1]+t**3*pts[1][1]))
            prev_c = pts[0]; x, y = pts[1]
        elif c == 'A':
            rx, ry, _rot, large, sweep, nx, ny = num(), num(), num(), num(), num(), num(), num()
            if rel: nx += x; ny += y
            cur += arc_pts(x, y, rx, ry, large, sweep, nx, ny); x, y = nx, ny
        elif c == 'Z':
            if start: cur.append(start); x, y = start
            subs.append(cur); cur = []
        if c not in 'CS': prev_c = None
    if cur: subs.append(cur)
    return [s for s in subs if len(s) > 1]

def polylines(body):
    out = []
    for tag in re.findall(r'<(path|circle|rect|ellipse)[^>]*/>', body):
        pass
    for m in re.finditer(r'<(path|circle|rect|ellipse)([^>]*)/>', body):
        kind, a = m.group(1), m.group(2)
        if kind == 'path':
            out += flatten_path(re.search(r'd="([^"]+)"', a).group(1))
        elif kind in ('circle', 'ellipse'):
            at = attrs(a); rx = at.get('r', at.get('rx')); ry = at.get('r', at.get('ry'))
            out.append([(at['cx']+rx*math.cos(t), at['cy']+ry*math.sin(t))
                        for t in [i*math.pi/24 for i in range(49)]])
        else:
            at = attrs(a); x, y, w, h, r = at['x'], at['y'], at['width'], at['height'], at.get('rx', 0)
            pts = []
            for cx, cy, a0 in [(x+w-r, y+r, -90), (x+w-r, y+h-r, 0), (x+r, y+h-r, 90), (x+r, y+r, 180)]:
                pts += [(cx+r*math.cos(math.radians(a0+15*k)), cy+r*math.sin(math.radians(a0+15*k))) for k in range(7)]
            pts.append(pts[0]); out.append(pts)
    return out

UPM = 1000; SCALE = UPM/24; HALF = 1.0  # 2px stroke
def glyph(body):
    pen = TTGlyphPen(None)
    def poly(pts):
        pts = [(round(px*SCALE), round(UPM-py*SCALE)) for px, py in pts]
        area = sum(x1*y2-x2*y1 for (x1, y1), (x2, y2) in zip(pts, pts[1:]+pts[:1]))
        if area < 0: pts.reverse()  # uniform winding: overlaps fill, never cancel
        pen.moveTo(pts[0])
        for p in pts[1:]: pen.lineTo(p)
        pen.closePath()
    for line in polylines(body):
        for (x1, y1), (x2, y2) in zip(line, line[1:]):
            dx, dy = x2-x1, y2-y1; L = math.hypot(dx, dy)
            if L < 1e-6: continue
            nx, ny = -dy/L*HALF, dx/L*HALF
            poly([(x1+nx, y1+ny), (x2+nx, y2+ny), (x2-nx, y2-ny), (x1-nx, y1-ny)])
        for x, y in line:  # round caps/joins
            poly([(x+HALF*math.cos(t), y+HALF*math.sin(t)) for t in [i*math.pi/8 for i in range(16)]])
    return pen.glyph()

names = ['.notdef'] + [n for n, _ in icons]
fb = FontBuilder(UPM, isTTF=True)
fb.setupGlyphOrder(names)
fb.setupCharacterMap({0xE001+i: n for i, (n, _) in enumerate(icons)})
glyphs = {'.notdef': TTGlyphPen(None).glyph()}
glyphs.update({n: glyph(b) for n, b in icons})
fb.setupGlyf(glyphs)
fb.setupHorizontalMetrics({n: (UPM, 0) for n in names})
fb.setupHorizontalHeader(ascent=UPM, descent=0)
fb.setupNameTable({'familyName': 'Northstar Icons', 'styleName': 'Regular',
                   'uniqueFontIdentifier': 'NorthstarIcons-1.0', 'fullName': 'Northstar Icons',
                   'psName': 'NorthstarIcons', 'version': 'Version 1.0'})
fb.setupOS2(sTypoAscender=UPM, sTypoDescender=0, usWinAscent=UPM, usWinDescent=0)
fb.setupPost()
os.makedirs(os.path.join(ROOT, 'font'), exist_ok=True)
for ext, flavor in [('ttf', None), ('woff', 'woff'), ('woff2', 'woff2')]:
    fb.font.flavor = flavor
    fb.save(os.path.join(ROOT, f'font/northstar-icons.{ext}'))
codepoints = {n: f'U+{0xE001+i:04X}' for i, (n, _) in enumerate(icons)}
json.dump(codepoints, open(os.path.join(ROOT, 'font/codepoints.json'), 'w'), indent=2)
css = """@font-face{font-family:'Northstar Icons';src:url('northstar-icons.woff2') format('woff2'),url('northstar-icons.woff') format('woff'),url('northstar-icons.ttf') format('truetype');font-weight:normal;font-style:normal;font-display:block}
.ns-icon{font-family:'Northstar Icons';font-style:normal;font-weight:normal;line-height:1;display:inline-block;-webkit-font-smoothing:antialiased}
""" + '\n'.join(f'.ns-{n}::before{{content:"\\{0xE001+i:04x}"}}' for i, (n, _) in enumerate(icons)) + '\n'
open(os.path.join(ROOT, 'font/northstar-icons.css'), 'w').write(css)
print(json.dumps({'ok': True, 'glyphs': len(icons), 'range': 'U+E001..U+E030'}))
