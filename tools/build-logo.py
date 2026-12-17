"""Builds the Mountain Cross Pharmacy logo files into assets/brand.
Usage: python3 tools/build-logo.py <fonts-dir> <out-dir>
fonts-dir holds head.ttf (Familjen Grotesk 700) and mono.ttf (JetBrains Mono 500)."""
import sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
F, OUT = sys.argv[1].rstrip('/') + '/', sys.argv[2]
NAVY, MINT, WHITE = '#12264a', '#bfe8d3', '#ffffff'

def text_path(font, s, size, x, y, track=0.0):
    t = TTFont(F + font); gs = t.getGlyphSet(); cmap = t.getBestCmap()
    upm = t['head'].unitsPerEm; hm = t['hmtx']; sc = size / upm; d = []; cx = x
    for ch in s:
        g = cmap.get(ord(ch))
        if g is None: continue
        pen = SVGPathPen(gs); gs[g].draw(TransformPen(pen, (sc, 0, 0, -sc, cx, y)))
        if pen.getCommands(): d.append(pen.getCommands())
        cx += hm[g][0] * sc + track * size
    return ' '.join(d), cx - x - track * size

def mark(x, y, s, body, peak, gap):
    """The mark on a 100-unit grid scaled by s: the green-cross sign of a pharmacy
    standing in front of Mount Cameroon, crater and all. `gap` is the background
    colour, used as a thin outline that separates the cross from the mountain."""
    def P(pts): return 'M' + ' L'.join(f'{x + px * s:.2f} {y + py * s:.2f}' for px, py in pts) + 'Z'
    mountain = [(0, 62), (30, 30), (40, 17), (45, 11), (48, 14), (52, 14), (55, 11), (60, 17), (70, 30), (100, 62)]
    a, b, c, d = 18, 40, 60, 82          # cross: arms 20 wide, 64 across
    cross = [(b, 32), (c, 32), (c, 50), (d, 50), (d, 70), (c, 70), (c, 96), (b, 96), (b, 70), (a, 70), (a, 50), (b, 50)]
    return (f'<path d="{P(mountain)}" fill="{peak}"/>'
            f'<path d="{P(cross)}" fill="{body}" stroke="{gap}" stroke-width="{5 * s:.2f}" stroke-linejoin="miter" paint-order="stroke"/>')

def svg(w, h, body, title='Mountain Cross Pharmacy'):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" '
            f'width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n')

def write(name, s): open(f'{OUT}/{name}', 'w').write(s)

# Full logo: mark, two-line wordmark, mono tag line.
l1, w1 = text_path('head.ttf', 'Mountain', 40, 112, 44)
l2, w2 = text_path('head.ttf', 'Cross', 40, 112, 84)
tg, wt = text_path('mono.ttf', 'PHARMACY · BUEA', 11, 114, 104, track=0.18)
W = 112 + max(w1, w2, wt) + 6
for name, ink, peak, bg in (('logo.svg', NAVY, MINT, WHITE), ('logo-light.svg', WHITE, MINT, NAVY)):
    write(name, svg(W, 112, mark(0, 6, 1, ink, peak, bg) + f'<path d="{l1} {l2} {tg}" fill="{ink}"/>'))

# Nav logo: mark + one-line name.
n1, nw = text_path('head.ttf', 'Mountain Cross', 44, 112, 66)
write('logo-nav.svg', svg(112 + nw + 4, 100, mark(0, 2, 0.96, NAVY, MINT, WHITE) + f'<path d="{n1}" fill="{NAVY}"/>'))

# Mark alone, favicon (navy tile, white cross, mint peak).
write('mark.svg', svg(100, 100, mark(0, 2, 1, NAVY, MINT, WHITE)))
write('favicon.svg', svg(100, 100, f'<rect width="100" height="100" rx="22" fill="{NAVY}"/>' + mark(10, 8, 0.8, WHITE, MINT, NAVY)))
