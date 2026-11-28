#!/usr/bin/env python3
"""Reproduce the article's isolated two-material spectral example."""

import argparse
import csv
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.ticker import PercentFormatter

FREQUENCY_KHZ = np.array([5, 10, 20, 40])
FLAT = np.full(4, 0.5)
SLOPE = np.array([-3, -1, 1, 3]) / np.sqrt(20)
TRUTH = np.array([0.65, 0.35])
NOISE_LEVELS = (0.005, 0.02, 0.05)
ANGLES = np.array([5, 15, 40])
CALIBRATION_RESIDUAL = 0.01
DRAWS = 20_000
SEED = 1128


def spectral_matrix(angle):
    half = np.deg2rad(angle / 2)
    shared = np.cos(half) * FLAT
    contrast = np.sin(half) * SLOPE
    return np.stack((shared + contrast, shared - contrast), axis=1)


def expected_relative_rmse(matrix, noise_sd):
    singular_values = np.linalg.svd(matrix, compute_uv=False)
    return noise_sd * np.linalg.norm(1 / singular_values) / np.linalg.norm(TRUTH)


def summarize():
    rng = np.random.default_rng(SEED)
    standard_noise = rng.standard_normal((DRAWS, len(FREQUENCY_KHZ)))
    rows = []
    for angle in ANGLES:
        matrix = spectral_matrix(angle)
        singular_values = np.linalg.svd(matrix, compute_uv=False)
        inverse = np.linalg.pinv(matrix)
        calibration_bias = np.linalg.norm(inverse @ (CALIBRATION_RESIDUAL * SLOPE)) / np.linalg.norm(TRUTH)
        for noise_sd in NOISE_LEVELS:
            errors = noise_sd * standard_noise @ inverse.T
            theory = expected_relative_rmse(matrix, noise_sd)
            observed = np.sqrt(np.mean(np.sum(errors**2, axis=1))) / np.linalg.norm(TRUTH)
            assert abs(observed / theory - 1) < 0.02
            rows.append(
                {
                    "angle_deg": angle,
                    "noise_sd": noise_sd,
                    "s_min": singular_values[-1],
                    "condition_number": singular_values[0] / singular_values[-1],
                    "theory_relative_rmse": theory,
                    "sample_relative_rmse": observed,
                    "relative_bias_from_slope_residual": calibration_bias,
                }
            )
    return rows


def plot(rows, output_dir):
    ink = "#182c3e"
    grey = "#4a6274"
    blue = "#1a5e9a"
    orange = "#a34521"
    green = "#176655"
    plt.rcParams.update(
        {
            "font.family": "DejaVu Sans",
            "font.size": 11,
            "axes.labelcolor": ink,
            "axes.edgecolor": "#7890a0",
            "text.color": ink,
            "xtick.color": grey,
            "ytick.color": grey,
            "figure.facecolor": "#ffffff",
            "savefig.facecolor": "#ffffff",
            "axes.spines.top": False,
            "axes.spines.right": False,
            "axes.axisbelow": True,
        }
    )
    fig = plt.figure(figsize=(10.4, 7.7), dpi=140)
    grid = fig.add_gridspec(2, 2, height_ratios=(0.95, 1.1))
    near, apart = (fig.add_subplot(grid[0, i]) for i in range(2))
    errors = fig.add_subplot(grid[1, :])
    fig.subplots_adjust(left=0.11, right=0.96, top=0.93, bottom=0.11, wspace=0.28, hspace=0.64)
    for axis, angle, name in [(near, 5, "(a)  5° spectral angle"), (apart, 40, "(b)  40° spectral angle")]:
        values = spectral_matrix(angle)
        axis.plot(FREQUENCY_KHZ, values[:, 0], "-o", color=blue, label="Material 1", lw=2.1, ms=5)
        axis.plot(FREQUENCY_KHZ, values[:, 1], "--s", color=orange, label="Material 2", lw=2.1, ms=5)
        axis.set_xscale("log", base=2)
        axis.set_xticks(FREQUENCY_KHZ, FREQUENCY_KHZ)
        axis.set(xlim=(4.6, 43.5), ylim=(0.18, 0.73), xlabel="Frequency (kHz)")
        axis.set_title(name, loc="left", weight="bold", pad=9)
        axis.grid(axis="y", color="#e2e9ee")
    near.set_ylabel("Unit-normalized response")
    near.legend(loc="lower left", frameon=False, fontsize=9)

    errors.set_title("(c)  Error in the two estimated coefficients", loc="left", weight="bold", pad=10)
    plot_angles = np.linspace(5, 60, 200)
    for noise_sd, color, style, marker in zip(NOISE_LEVELS, (green, blue, orange), ("--", "-", "-."), ("s", "o", "^")):
        errors.semilogy(
            plot_angles,
            [expected_relative_rmse(spectral_matrix(a), noise_sd) * 100 for a in plot_angles],
            style,
            color=color,
            lw=2,
            label=f"Noise SD {noise_sd:g}",
        )
        results = [row for row in rows if row["noise_sd"] == noise_sd]
        errors.plot(
            [row["angle_deg"] for row in results],
            [row["sample_relative_rmse"] * 100 for row in results],
            marker,
            color=color,
            markerfacecolor="white",
            markeredgewidth=1.6,
            ms=6.5,
        )
    errors.set(
        xlim=(3, 60),
        ylim=(0.9, 130),
        xlabel="Angle between normalized spectra (degrees)",
        ylabel="Relative vector RMSE (%)",
    )
    errors.set_xticks([5, 15, 25, 40, 55])
    errors.set_yticks([1, 3, 10, 30, 100])
    errors.yaxis.set_major_formatter(PercentFormatter(xmax=100, decimals=0))
    errors.grid(axis="y", color="#e2e9ee", which="major")
    errors.legend(loc="upper right", frameon=False, ncol=3, fontsize=9)

    fig.savefig(output_dir / "spectral-conditioning.png")
    plt.close(fig)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path("."))
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    rows = summarize()
    with (args.output / "spectral-conditioning.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    plot(rows, args.output)


if __name__ == "__main__":
    main()
