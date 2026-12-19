"""Rebuild force.csv and four SVGs with Python 3.8+ (standard library).
Mean errors: Arezoomand et al., Humanoids 2024, IV-C, p. 863.
DOI 10.1109/Humanoids58906.2024.10769959. No trial data are available here.
All five-pixel arrays are constructed examples, not sensor readings.
"""
import csv
from pathlib import Path

root = Path(__file__).resolve().parent
positions = [('Sparse', '稀疏重建', 4.84), ('Back-projection', '反投影', 9.37),
             ('Network', '神经网络', 0.57)]
examples = [('Reference', '参考', [0, .25, .50, .25, 0]),
            ('Gain × 0.8', '增益 × 0.8', [0, .20, .40, .20, 0]),
            ('Shift +1 px', '右移 1 格', [0, 0, .25, .50, .25])]
pitch, scale = 0.5, 5.6
rows = []
for name, _, s in examples:
    x = pitch * (s.index(max(s)) - 2)
    force = scale * max(s)
    rows.append([name, *s, x, round(force, 2), round(force - 2.8, 2)])
assert [row[-3:] for row in rows] == [[0, 2.8, 0], [0, 2.24, -.56], [.5, 2.8, 0]]
with (root / 'force.csv').open('w', encoding='utf-8', newline='') as f:
    out = csv.writer(f, lineterminator='\n')
    out.writerow(['synthetic_case', 's1', 's2', 's3', 's4', 's5', 'dx_mm', 'force_N', 'bias_N'])
    out.writerows(rows)

ink, muted, teal, blue = '#16344a', '#466078', '#007563', '#295c8c'
def label(x, y, text, size=23, color=ink, anchor='start', weight=500):
    return (f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-weight="{weight}" '
            f'font-size="{size}" fill="{color}">{text}</text>')

def write(name, h, content):
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="660" height="{h}" '
           f'viewBox="0 0 660 {h}" font-family="Arial, PingFang SC, sans-serif">'
           '<rect width="100%" height="100%" fill="#f7fafc"/>')
    (root / f'{name}-{lang}.svg').write_text(svg + '\n'.join(content) + '</svg>\n', encoding='utf-8')

for lang in ['zh', 'en']:
    zh = lang == 'zh'
    bar = [label(26, 43, '平均定位误差（毫米）' if zh else 'Mean contact location error (mm)', 29, ink, 'start', 700)]
    for i in range(0, 11, 2):
        x = 211 + i * 39
        bar += [f'<path d="M{x} 72V263" stroke="#d2dfe9" stroke-width="2"/>',
                label(x, 293, i, 22, muted, 'middle')]
    for i, (en, cn, v) in enumerate(positions):
        y, c = 103 + 64*i, teal if i == 2 else blue
        bar += [label(26, y+8, cn if zh else en, 23),
                f'<rect x="211" y="{y-14}" width="{39*v:.2f}" height="28" rx="4" fill="{c}"/>',
                label(220+39*v, y+8, f'{v:.2f}', 23, c, 'start', 700)]
    write('position', 316, bar)
    strips = [label(24, 42, '五个像素的读数示例' if zh else 'A five-pixel example', 28, ink, 'start', 700)]
    for x, h in zip([301, 491, 594], ['灰度', '位置差', '力估计'] if zh else ['Intensity', 'Shift', 'Force']):
        strips += [label(x, 90, h, 22, muted, 'middle')]
    for i, (en, cn, s) in enumerate(examples):
        y = 137 + i*77
        strips += [label(24, y+8, cn if zh else en)]
        for j, v in enumerate(s):
            x = 167 + j*54
            c = teal if v == max(s) else ('#b7d8e4' if v else '#e1ebf2')
            strips += [f'<rect x="{x}" y="{y-29}" width="52" height="58" rx="4" fill="{c}"/>',
                       label(x+26, y+8, f'{v:.2f}'.lstrip('0') if v else '0', 23,
                             'white' if c == teal else ink, 'middle', 600)]
        strips += [label(491, y+8, f'{rows[i][-3]:g} mm', 21, ink, 'middle'),
                   label(594, y+8, f'{rows[i][-2]:.2f} N', 22, ink, 'middle', 600)]
    write('peaks', 345, strips)
