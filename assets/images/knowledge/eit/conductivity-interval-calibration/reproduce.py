"""Two independent linear inverse modes. Run with Python 3; output is CSV."""
from math import sqrt
from statistics import NormalDist
import csv
import sys

TRUE_STD = 0.20
NOISE_STD = 0.10
CENTRAL_95 = NormalDist().inv_cdf(0.975)

def evaluate(gain, prior_std, voltage_offset):
    precision = prior_std ** -2 + (gain / NOISE_STD) ** 2
    bound = CENTRAL_95 / sqrt(precision)
    weight = gain / (NOISE_STD ** 2 * precision)
    error = NormalDist(weight * voltage_offset,
                       sqrt(((weight * gain - 1) * TRUE_STD) ** 2 + (weight * NOISE_STD) ** 2))
    return error.cdf(bound) - error.cdf(-bound), 2 * bound

def rows(prior_stds=(0.10, 0.20, 0.50)):
    for gain in (1.0, 0.10):
        for prior_std in prior_stds:
            for offset in (0.0, 0.10):
                coverage, width = evaluate(gain, prior_std, offset)
                yield (gain, prior_std, offset, coverage, width)

if __name__ == "__main__":
    output = csv.writer(sys.stdout, lineterminator="\n")
    output.writerow(("gain", "prior_std", "voltage_offset", "actual_coverage", "interval_width"))
    output.writerows(rows())
