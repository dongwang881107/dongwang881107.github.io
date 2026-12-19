"""Draw two bilingual figures using paths.csv from check_paths.py and the
published summary statistics in Yoon et al. (2018), section 8.1, Fig. 12,
doi:10.1145/3264955. Python 3.8+ standard library. No individual data.
"""
import csv
from pathlib import Path

root = Path(__file__).resolve().parent
with (root / 'paths.csv').open(encoding='utf-8') as src:
    rows = list(csv.DictReader(src))
ink, muted, teal, rust = '#17354c', '#486179', '#007565', '#ac401e'

def text(x, y, value, size=23, c=ink, anchor='start', weight=500):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{c}" '
            f'text-anchor="{anchor}" font-weight="{weight}">{value}</text>')

def write(file, h, shapes):
    start = (f'<svg xmlns="http://www.w3.org/2000/svg" width="660" height="{h}" '
             f'viewBox="0 0 660 {h}" font-family="Arial, PingFang SC, sans-serif">'
             '<rect width="100%" height="100%" fill="#f7fafc"/>')
    (root / f'{file}-{lang}.svg').write_text(start + '\n'.join(shapes) + '</svg>\n', encoding='utf-8')

for lang in ['zh', 'en']:
    zh = lang == 'zh'
    shapes = [text(24, 42, '删去第 3 帧后，哪一帧被改写？' if zh else 'Which estimate changes if frame 3 is lost?', 27, ink, 'start', 700)]
    labels = (['全帧', '漏帧 · 一步', '漏帧 · 两步', '调低 B · 一步'] if zh else
              ['Full sequence', 'Gap · one step', 'Gap · two steps', 'Lower B · one step'])
    for frame in range(1,6):
        x = 279 + 80*(frame-1)
        shapes += [text(x, 90, f'{frame}', 23, muted, 'middle')]
    shapes += [text(24, 90, '原始帧号' if zh else 'Frame number', 22, muted)]
    for n,(label,row) in enumerate(zip(labels,rows)):
        y = 136 + 70*n
        shapes.append(text(24, y+8, label, 22))
        sequence = dict(zip(map(int,row['frames'].split()),row['best']))
        for t,target in enumerate(rows[0]['truth'],1):
            x = 279 + 80*(t-1)
            state = sequence.get(t, '–')
            empty, wrong = t not in sequence, state != target
            c = muted if empty else ('white' if wrong else teal)
            bg = '#e7edf3' if empty else (rust if wrong else '#d7efe9')
            shapes += [f'<rect x="{x-33}" y="{y-27}" width="66" height="54" rx="9" fill="{bg}"/>',
                       text(x, y+9, state, 27, c, 'middle', 700)]
    shapes += [text(24, 420, '深色格标出与真值不同的估计，短横线表示漏帧。' if zh else 'Dark cells mark errors. A dash marks the lost frame.', 22, muted)]
    write('paths', 446, shapes)

    chart = [text(24, 41, '与拉伸前估计位置的距离（毫米）' if zh else 'Distance from the pre-stretch estimate (mm)', 26, ink, 'start', 700),
             text(24, 81, '点为均值，横线为均值 ± 1 个标准差' if zh else 'Dots show means. Lines span ±1 standard deviation.', 22, muted)]
    for tick in range(0, 13, 3):
        x = 204 + 34*tick
        chart += [f'<path d="M{x} 111V282" stroke="#d2dfe9" stroke-width="2"/>',
                  text(x, 311, tick, 21, muted, 'middle')]
    for y, cn, en, mean, sd in [(166, '拉伸中', 'During stretch', 4.59, 1.86),
                                (253, '释放后', 'After release', 7.59, 3.22)]:
        x, d = 204 + 34*mean, 34*sd
        chart += [text(24, y+8, cn if zh else en),
                  f'<path d="M{x-d} {y}H{x+d} M{x-d} {y-9}v18 M{x+d} {y-9}v18" stroke="{teal}" stroke-width="4"/>',
                  f'<circle cx="{x}" cy="{y}" r="10" fill="{teal}"/>',
                  text(x, y-20, f'{mean:.2f} ± {sd:.2f}', 22, ink, 'middle', 600)]
    write('stretch', 337, chart)
