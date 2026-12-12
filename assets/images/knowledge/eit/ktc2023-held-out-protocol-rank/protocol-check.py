"""Reproduce the KTC2023 level-5 electrode protocol and empty-tank checks.

Download EvaluationData.zip from https://zenodo.org/records/10986692 and
extract evaluation_datasets/level5/ref.mat from its EvaluationData directory.
Run: python protocol-check.py ref.mat --csv empty-tank-residuals.csv
Dependencies: Python >=3.8, NumPy, SciPy. Native data columns are 1-based.
Only the reference file is read. No inclusion measurements are used.
"""
import argparse
import csv
import hashlib
import json
from io import BytesIO
from itertools import combinations
from pathlib import Path

import numpy as np
from scipy.io import loadmat

PRIME = 1009


def endpoints(pattern):
    positive = np.flatnonzero(pattern > 0)
    negative = np.flatnonzero(pattern < 0)
    assert len(positive) == len(negative) == 1
    assert pattern[positive[0]] == -pattern[negative[0]]
    return int(positive[0]) + 1, int(negative[0]) + 1


def symmetric_measurement(drive, pickup):
    """Coefficients of the signed voltage as a linear expression in symmetric Z."""
    row = {}
    for electrode, drive_sign in zip(drive, (1, -1)):
        for receiver, pickup_sign in zip(pickup, (1, -1)):
            key = tuple(sorted((electrode, receiver)))
            row[key] = row.get(key, 0) + drive_sign * pickup_sign
    return {key: value % PRIME for key, value in row.items() if value}


def reciprocal_rank(channels, drives, pickups):
    """Sparse elimination over a prime field gives a rational-rank lower bound."""
    pivots = {}
    for drive, pickup in channels:
        row = symmetric_measurement(drives[drive], pickups[pickup])
        while row:
            leading = min(row)
            coefficient = row[leading]
            if leading not in pivots:
                inverse = pow(coefficient, -1, PRIME)
                pivots[leading] = {
                    key: (value * inverse) % PRIME for key, value in row.items()
                }
                break
            for key, value in pivots[leading].items():
                remaining = (row.get(key, 0) - coefficient * value) % PRIME
                if remaining:
                    row[key] = remaining
                else:
                    row.pop(key, None)
    return len(pivots)


def drive_identity(injection, drives, kept, hidden):
    """Find a retained unit-current drive equal to two signed held-out drives."""
    amplitudes = injection.max(axis=0)
    unit = np.sign(injection).astype(int)
    for target in kept:
        for a, b in combinations(hidden, 2):
            for sign_a, sign_b in [(1, 1), (1, -1), (-1, 1), (-1, -1)]:
                combined = sign_a * unit[:, a] + sign_b * unit[:, b]
                if np.array_equal(unit[:, target], combined):
                    return {
                        'left': [target+1, drives[target], float(amplitudes[target])],
                        'right': [
                            [sign_a, a+1, drives[a], float(amplitudes[a])],
                            [sign_b, b+1, drives[b], float(amplitudes[b])],
                        ],
                    }
    raise ValueError('No two-drive witness found')


def audit(raw):
    fields = loadmat(BytesIO(raw), variable_names=['Injref', 'Mpat'])
    injection, pickup = fields['Injref'], fields['Mpat']
    assert injection.shape == (32, 76) and pickup.shape == (32, 31)
    drives = [endpoints(col) for col in injection.T]
    pickups = [endpoints(col) for col in pickup.T]
    assert pickups == [(i, i+1) for i in range(1, 32)]
    assert np.all(pickup.max(axis=0) == 1)
    kept = [j for j, pair in enumerate(drives) if min(pair) > 8]
    hidden = [j for j, pair in enumerate(drives) if min(pair) <= 8]
    retained = [(j,k) for j in kept for k in range(8,31)]
    added_receivers = [(j,k) for j in kept for k in range(8)]
    added_drives = [(j,k) for j in hidden for k in range(31)]
    first_two = retained + added_receivers
    rank = [reciprocal_rank(block, drives, pickups)
            for block in (retained, first_two, first_two + added_drives, added_drives)]
    # Each equals the analytic upper bound in the report.
    assert rank == [198, 286, 360, 360]
    amplitudes = injection.max(axis=0)
    return {
        'mat_sha256': hashlib.sha256(raw).hexdigest(),
        'archive_member': 'EvaluationData/evaluation_datasets/level5/ref.mat',
        'variables_read': ['Injref', 'Mpat'],
        'amplitude_range_mA': [float(amplitudes.min()), float(amplitudes.max())],
        'readouts_per_block': [len(retained), len(added_receivers), len(added_drives)],
        'rank_mod_prime_1009': rank,
        'rank_original_plus_whole_drive_holdout': reciprocal_rank(
            retained + added_drives, drives, pickups
        ),
        'cumulative_order': ['1012 original', '1012 plus 352', 'all 2356',
                             '992 whole-drive holdout alone'],
        'additional_dimensions': [rank[1] - rank[0], rank[2] - rank[1]],
        'drive_identity_native_MATLAB_columns': drive_identity(injection, drives, kept, hidden),
        'target_voltages_read': False,
        'model_evaluations': 0,
    }


def empty_tank(raw, csv_file):
    fields = loadmat(BytesIO(raw), variable_names=['Injref', 'Uelref'])
    current_a = fields['Injref'].max(axis=0) / 1000
    voltage_v = fields['Uelref'].reshape((31, 76), order='F')
    transfer = voltage_v / current_a
    measured = transfer[:, 4]
    predicted = transfer[:, 19] - transfer[:, 20]
    residual = measured - predicted
    if csv_file is not None:
        with csv_file.open('w', encoding='utf-8', newline='') as output:
            writer = csv.writer(output, lineterminator="\n")
            writer.writerow(['electrode_plus', 'electrode_minus', 'drive_5_ohm',
                             'drive_20_ohm', 'drive_21_ohm', 'predicted_5_ohm',
                             'residual_5_ohm'])
            for row in range(len(residual)):
                values = (measured[row], transfer[row, 19], transfer[row, 20],
                          predicted[row], residual[row])
                writer.writerow([row + 1, row + 2, *[f'{v:.10f}' for v in values]])
    return {
        'readings': len(residual),
        'relative_l2': float(np.linalg.norm(residual) / np.linalg.norm(measured)),
        'rms_ohm': float(np.sqrt(np.mean(residual**2))),
    }


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('reference_mat', type=Path)
    parser.add_argument('--csv', type=Path, help='write all 31 empty-tank residuals')
    args = parser.parse_args()
    raw = args.reference_mat.read_bytes()
    print(json.dumps({'protocol': audit(raw), 'empty_tank': empty_tank(raw, args.csv)}, indent=2))
