"""Reproduce the four-chamber note with Python 3 and chamber-means.csv in one directory.

VR, VL, DR and DL are integer means (%) from Borgmann et al. (2026),
Physiol. Meas. 47, 055026, Table 1, https://doi.org/10.1088/1361-6579/ae700f
© 2026 authors. CC BY 4.0, https://creativecommons.org/licenses/by/4.0/
Rows are reordered and recoded. No SDs or individual breaths are included.
Letters a,b,c,d name the VR,VL,DR,DL valves in that order.
The last column (per mille in valve order) and templates are a constructed
feasibility example for rounded means. Neither represents measured air flow.
"""
import csv
from fractions import Fraction
from pathlib import Path

regions = ("VR", "VL", "DR", "DL")
# Signed templates in hundredths of one percentage point.
templates = {
    "a": (8325, 348, 776, 551),
    "b": (-249, 8722, 276, 1251),
    "c": (253, -153, 8849, 1051),
    "d": (200, 200, 1151, 8449),
}
assert all(sum(q) == 10000 for q in templates.values())
opened, closed, means, errors = [], [], {}, []
with Path(__file__).with_name("chamber-means.csv").open(encoding="utf-8-sig", newline="") as src:
    for row in csv.DictReader(src):
        group = row["valves"]
        assert group not in means
        means[group] = [int(row[r]) for r in regions]
        w = [int(x) for x in row["weights"].split()]
        assert len(w) == len(group) and min(w) > 0 and sum(w) == 1000
        predicted = []
        for j, observed in enumerate(means[group]):
            (opened if "abcd"[j] in group else closed).append(observed)
            value = Fraction(sum(weight * templates[i][j] for i, weight in zip(group, w)), 100000)
            predicted.append(float(value))
            errors.append(abs(value - observed))
        print(group, predicted)
assert len(means) == 13 and len(opened) == 28 and len(closed) == 24
assert max(closed) < min(opened) and max(errors) < Fraction(1, 2)
print("open", len(opened), min(opened), max(opened), "closed", len(closed), min(closed), max(closed))
print("maximum error of variable weights (pp)", float(max(errors)))

# For a fixed gain per valve, the same t must work in both dorsal regions.
# Allow ±0.5 pp for the target and another ±0.5 for the convex mixture.
def interval(j):
    a, b, y = [means[s][j] for s in ("ac", "bd", "abcd")]
    return sorted(Fraction(y - b + sign, a - b) for sign in (-1, 1))

dr, dl = interval(2), interval(3)
print("DR", dr, "DL", dl)
assert dr[1] < dl[0]
# Linear combination eliminating t. This is a lower bound using only two ROIs.
def contrast(group):
    return 44 * means[group][2] + 41 * means[group][3]

assert contrast("ac") == contrast("bd")
bound = Fraction(abs(contrast("ac") - contrast("abcd")), 2 * (44 + 41))
print("necessary per-cell tolerance for fixed gains (pp)", bound)
assert bound > Fraction(1, 2)
