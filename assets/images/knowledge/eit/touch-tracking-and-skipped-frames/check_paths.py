"""Synthetic four-cell tracking example. Run with Python 3.8+ to write paths.csv.

No measured voltages are used. P[i][j] goes from i to j. The state-independent
factor in each emission is omitted, so scores only rank paths within a case.
P squared marginalizes over an unobserved state between two retained frames.
"""
import csv
from fractions import Fraction as F
from itertools import product
from math import prod
from pathlib import Path

cells = "ABCD"
I = range(4)
pi = [F(d, 10) for d in (2, 3, 3, 2)]
P = [[F(int(abs(i-j) <= 1), d) for j in I] for i, d in enumerate((2, 3, 3, 2))]
P2 = [[sum(P[i][k]*P[k][j] for k in I) for j in I] for i in I]
assert all(sum(row) == 1 for row in P)
assert all(sum(pi[i]*P[i][j] for i in I) == pi[j] for j in I)
assert P[0][2] == 0 and P2[0][2] == F(1, 6)

truth = "AABCD"
w = [[F(97 if c == target else 1, 100) for c in cells] for target in truth]


def evaluate(case, frames, transitions, weights, expected):
    """Enumerate every retained path with exact arithmetic, including ties."""
    assert len(transitions) == len(frames) - 1
    assert all(min(row) > 0 and sum(row) == 1 for row in weights)
    reference = "".join(truth[t-1] for t in frames)
    scores = {}
    for q in product(I, repeat=len(frames)):
        emission = prod(weights[t-1][i]/pi[i] for t, i in zip(frames, q))
        motion = prod(M[i][j] for M, i, j in zip(transitions, q, q[1:]))
        scores["".join(cells[i] for i in q)] = pi[q[0]] * emission * motion

    top, second = sorted(set(scores.values()), reverse=True)[:2]
    best = [p for p, s in scores.items() if s == top]
    runners = [p for p, s in scores.items() if s == second]
    assert best == [expected]
    assert (scores[reference] == 0) == (P2 not in transitions and len(frames) == 4)
    errors = sum(i != j for i, j in zip(reference, best[0]))
    return [case, " ".join(map(str, frames)), reference, scores[reference],
            best[0], top, len(best), errors, " ".join(runners), second]


full, gap = (1, 2, 3, 4, 5), (1, 2, 4, 5)
# Optional sensitivity check. Only frame 2 changes. Its peak is still A.
sharper = w.copy()
sharper[1] = [F(9799, 10000), F(1, 10000), F(1, 100), F(1, 100)]
rows = [
    evaluate("full", full, [P, P, P, P], w, "AABCD"),
    evaluate("gap_one_step", gap, [P, P, P], w, "ABCD"),
    evaluate("gap_two_steps", gap, [P, P2, P], w, "AACD"),
    evaluate("gap_one_step_sharper", gap, [P, P, P], sharper, "AAAA"),
]
with Path(__file__).with_name("paths.csv").open("w", newline="", encoding="utf-8") as f:
    out = csv.writer(f, lineterminator="\n")
    out.writerow(["case", "frames", "truth", "truth_score", "best", "best_score",
                  "n_best", "errors", "runners_up", "runner_up_score"])
    for row in rows:
        print(row[0], row[4], float(row[5]), row[8], float(row[9]))
        out.writerow(row)
