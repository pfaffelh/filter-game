"""The picture of the filter game (its tile on the start page of the site): the neighbourhood filter of
a point x. Nested neighbourhoods of x, each inside the one before, shrink to x; none is a ball, as a
neighbourhood need not be one; each contains a small disc around x (dashed). Writes
FilterGame/img/fg-image.svg (1000 × 400, the shape of a tile):

    python3 tools/fg-image/make.py
"""
import math
from pathlib import Path

W, H = 1000, 400
X, Y = 500, 206                      # the point x
NAVY, GOLD, TAN, PAPER = '#2b3a55', '#b0782a', '#c9b48a', '#fffdf8'


def blob(r, seed, amp):
    """A smooth closed curve around x: radius r, wobbling by up to amp (sums of a few sines)."""
    pts = []
    for k in range(180):
        t = 2 * math.pi * k / 180
        wob = (math.sin(2 * t + seed) * 0.5 + math.sin(3 * t + 1.7 * seed) * 0.3 + math.sin(5 * t + 0.6 * seed) * 0.2)
        rr = r + amp * wob
        # wider than high, as the tile
        pts.append((X + 1.55 * rr * math.cos(t), Y + 0.92 * rr * math.sin(t)))
    d = f'M{pts[0][0]:.1f},{pts[0][1]:.1f}' + ''.join(f'L{x:.1f},{y:.1f}' for x, y in pts[1:]) + 'Z'
    return d


# radius, wobble: the gap between two of them is larger than their wobbles, so each lies inside the one before
rings = [(190, 26), (138, 20), (96, 15), (63, 11), (38, 7), (21, 4)]
parts = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">',
         '<!-- the neighbourhood filter of a point x (tools/fg-image/make.py) -->',
         f'<rect width="{W}" height="{H}" fill="{PAPER}"/>']
for i, (r, amp) in enumerate(rings):
    shade = 0.05 + 0.07 * i
    parts.append(f'<path d="{blob(r, 1.3 + 2.1 * i, amp)}" fill="{NAVY}" fill-opacity="{shade:.2f}" '
                 f'stroke="{GOLD if i % 2 == 0 else NAVY}" stroke-opacity="0.8" stroke-width="{2.2 - 0.2 * i:.1f}"/>')
# the small discs around x inside the neighbourhoods (dashed): a neighbourhood contains one
parts.append(f'<ellipse cx="{X}" cy="{Y}" rx="{1.55 * 12:.1f}" ry="{0.92 * 12:.1f}" fill="none" stroke="{NAVY}" '
             f'stroke-width="1.4" stroke-dasharray="3 3"/>')
parts.append(f'<circle cx="{X}" cy="{Y}" r="5" fill="{GOLD}" stroke="{NAVY}" stroke-width="1.5"/>')
# (with a light halo, as it stands on the dark inner neighbourhoods)
parts.append(f'<text x="{X + 9}" y="{Y - 8}" font-family="Georgia, serif" font-style="italic" font-size="22" fill="{NAVY}" '
             f'stroke="{PAPER}" stroke-width="4" paint-order="stroke">x</text>')
# the name of the filter, at the side
parts.append(f'<text x="{X + 1.55 * (190 + 26) + 22}" y="{Y + 10}" font-family="Georgia, serif" font-size="30" fill="{NAVY}">'
             f'𝓝 <tspan font-style="italic">x</tspan></text>')
# a hint of the space around: a few more points, not in the picture's focus
for (px, py) in [(90, 70), (150, 330), (880, 60), (930, 350), (60, 210)]:
    parts.append(f'<circle cx="{px}" cy="{py}" r="2.6" fill="{TAN}"/>')
parts.append('</svg>')
out = Path(__file__).resolve().parents[2] / 'FilterGame/img/fg-image.svg'
out.write_text('\n'.join(parts) + '\n')
print(out, out.stat().st_size, 'bytes')
