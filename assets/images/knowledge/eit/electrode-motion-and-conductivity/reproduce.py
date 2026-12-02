#!/usr/bin/env python3
"""Point-electrode EIT on the unit disk with a single circular inclusion.

Conformal invariance maps the inclusion to a concentric disk. Unit point
currents are preserved by the boundary map. The homogeneous Neumann kernel
is evaluated in closed form, plus an exponentially decaying Fourier correction.
Run with Python 3, NumPy and Matplotlib. Outputs go next to this script.
"""
import csv
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

OUT = Path(__file__).resolve().parent
N = 16
A = 0.70 * np.exp(1j * np.deg2rad(12))
R = 0.4
MODES = np.arange(1, 33)
DRIVES = {"E1–E2": [0], "All adjacent": range(N)}


def kernel(delta, contrast):
    h = contrast / (2 + contrast)
    t = h * R ** (2 * MODES)
    correction = -2 * t / ((1 + t) * MODES)
    return -np.log(2 * abs(np.sin(delta / 2))) + np.cos(delta[..., None] * MODES) @ correction


def protocol(drives):
    # Retain one representative of each reciprocal injection/measurement pair.
    channels = []
    for i in drives:
        j = (i + 1) % N
        for k in range(N):
            l = (k + 1) % N
            if {i, j}.isdisjoint({k, l}) and (k, l, i, j) not in channels:
                channels.append((i, j, k, l))
    return np.array(channels).T


def voltages(channels, contrast, angle_deg):
    theta = np.arange(N) * 2 * np.pi / N
    theta[0] += np.deg2rad(angle_deg)
    z = np.exp(1j * theta)
    theta = np.angle((z - A) / (1 - A.conjugate() * z))
    a, b, c, d = channels
    return (kernel(theta[c] - theta[a], contrast) - kernel(theta[c] - theta[b], contrast)
            - kernel(theta[d] - theta[a], contrast) + kernel(theta[d] - theta[b], contrast)) / np.pi


def experiment(channels):
    ref = voltages(channels, 0, 0)
    step = 1e-4
    s = (voltages(channels, step, 0) - voltages(channels, -step, 0)) / (2 * step)
    m = (voltages(channels, 0, step) - voltages(channels, 0, -step)) / (2 * step)
    cos_angle = np.dot(s, m) / (np.linalg.norm(s) * np.linalg.norm(m))
    rows = []
    for contrast, motion in [(0, 1), (.05, 0), (.05, 1)]:
        dv = voltages(channels, contrast, motion) - ref
        for model, columns in [('Fixed', s[:, None]), ('Joint', np.column_stack((s, m)))]:
            fit = np.linalg.lstsq(columns, dv, rcond=None)[0]
            residual = np.linalg.norm(dv - columns @ fit) / np.linalg.norm(dv)
            rows.append(dict(channels=len(dv), signed_cosine=cos_angle, true_contrast=contrast,
                             true_angle_deg=motion, fit=model, fitted_contrast=fit[0],
                             fitted_angle_deg=fit[1] if model == 'Joint' else '', relative_residual=residual))
    return rows


def verify_forward():
    channels = protocol(range(N))
    a, b, c, d = channels
    angles = np.arange(N) * 2 * np.pi / N
    angles[0] += np.deg2rad(1)
    def green(i, j):
        return -np.log(2 * np.abs(np.sin((angles[i] - angles[j]) / 2))) / np.pi
    reference = green(c, a) - green(c, b) - green(d, a) + green(d, b)
    assert np.allclose(voltages(channels, 0, 1), reference, rtol=1e-10, atol=1e-13)
    assert np.allclose(voltages(channels, .05, 1), voltages(channels[[2, 3, 0, 1]], .05, 1))


def plot(rows):
    from matplotlib.lines import Line2D
    from matplotlib.patches import Circle
    blue, gold, ink, grey = '#234E79', '#A94419', '#203345', '#647785'
    plt.rcParams.update({'font.family': 'DejaVu Sans', 'font.size': 11, 'text.color': ink,
                         'axes.labelcolor': ink, 'xtick.color': grey, 'ytick.color': grey,
                         'axes.spines.top': False, 'axes.spines.right': False})
    fig, axes = plt.subplots(2, 2, figsize=(11.3, 7.6))
    fig.subplots_adjust(left=.09, right=.97, bottom=.10, top=.92, hspace=.58, wspace=.31)
    geometry, signal = axes[0]
    geometry.set_title('A   Disk and candidate inclusion', loc='left', fontweight='bold')
    geometry.set_aspect('equal', adjustable='datalim')
    geometry.add_patch(Circle((0, 0), 1., edgecolor=ink, facecolor='#EFF3F4', lw=1.5))
    center = A * (1 - R ** 2) / (1 - abs(A) ** 2 * R ** 2)
    radius = R * (1 - abs(A) ** 2) / (1 - abs(A) ** 2 * R ** 2)
    geometry.add_patch(Circle((center.real, center.imag), radius, color='#7FBAC2'))
    points = np.exp(2j * np.pi * np.arange(N) / N)
    geometry.scatter(points.real, points.imag, color=blue, s=14, zorder=3)
    geometry.scatter([1], [0], color=gold, s=30, zorder=4)
    geometry.annotate('E1 moves +1°', xy=(1, 0), xytext=(1.18, -.35), fontsize=10,
                      ha='left', arrowprops={'arrowstyle': '-', 'color': gold}, color=gold)
    geometry.annotate('E2', xy=(points[1].real, points[1].imag), xytext=(1.12, .47), color=blue)
    geometry.set(xlim=(-1.18, 2.1), ylim=(-1.16, 1.16))
    geometry.axis('off')

    channels = protocol([0])
    step = 1e-4
    s = voltages(channels, step, 0) - voltages(channels, -step, 0)
    m = voltages(channels, 0, step) - voltages(channels, 0, -step)
    signal.plot(channels[2] + 1, s / np.linalg.norm(s), 'o-', ms=4, color=blue, label='Inclusion contrast')
    signal.plot(channels[2] + 1, m / np.linalg.norm(m), 's--', ms=4, color=gold, label='E1 position')
    signal.set_title('B   Drive E1–E2', loc='left', fontweight='bold')
    signal.set(xlabel='Start electrode of voltage pair', ylabel='Unit-norm sensitivity', xticks=[3, 6, 9, 12, 15])
    signal.legend(frameon=False, loc='best', fontsize=10)
    conditions = [(0, 1), (.05, 0), (.05, 1)]
    ticks = np.arange(len(conditions))
    for ax, protocol_name, title in zip(axes[1], DRIVES, ['C   One drive · 13 channels', 'D   All drives · 104 channels']):
        ax.set_title(title, loc='left', fontweight='bold')
        for offset, model, color in [(-.17, 'Fixed', blue), (.17, 'Joint', gold)]:
            values = [100 * next(r['fitted_contrast'] for r in rows
                     if r['protocol'] == protocol_name and (r['true_contrast'], r['true_angle_deg']) == cond
                     and r['fit'] == model) for cond in conditions]
            ax.bar(ticks + offset, values, width=.30, color=color)
        for x, (c, _) in zip(ticks, conditions):
            ax.plot([x - .36, x + .36], [100 * c] * 2, ':', lw=2.1, color=ink)
        ax.set(xticks=ticks, xticklabels=['E1 +1°', 'Target +5%', 'Both'], ylim=(-2, 24),
               ylabel='Estimated contrast (%)', yticks=[0, 5, 10, 15, 20])
        ax.grid(axis='y', lw=.5, alpha=.28)
        ax.set_axisbelow(True)
    fig.legend(handles=[Line2D([], [], color=blue, lw=8, label='Position fixed'),
                        Line2D([], [], color=gold, lw=8, label='Position fitted'),
                        Line2D([], [], color=ink, ls=':', lw=2, label='True contrast')],
               loc='lower center', ncol=3, frameon=False, fontsize=10)
    fig.savefig(OUT / 'motion-fit.png', dpi=140, facecolor='white')
    plt.close(fig)


if __name__ == '__main__':
    verify_forward()
    rows = []
    for name, drives in DRIVES.items():
        channels = protocol(drives)
        for row in experiment(channels):
            rows.append(dict(protocol=name, **row))
    assert {r['channels'] for r in rows} == {13, 104}
    with (OUT / 'motion-fit.csv').open('w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=rows[0], lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)

    plot(rows)
