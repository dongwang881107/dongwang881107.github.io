"""Image-domain SSIM and contrast demonstration. No EIT measurements are used.

Run with Python 3, NumPy, SciPy and Matplotlib:
    python reproduce.py

The figure and CSV are written alongside this script. Units are S/m and pixels.
The fixed SSIM data range is 1 S/m for every image, independent of image extrema.
"""
from pathlib import Path
import csv

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import Circle
import numpy as np
from scipy.ndimage import gaussian_filter

OUTPUT = Path(__file__).resolve().parent
DATA_RANGE = 1.0  # S/m
SIGMA = 1.5       # pixels
WINDOW_RADIUS = 5


def smooth(image):
    """Separable normalized 11 x 11 discrete Gaussian, sigma 1.5 pixels."""
    return gaussian_filter(image, sigma=SIGMA, truncate=WINDOW_RADIUS / SIGMA,
                           mode="reflect")


def mean_ssim(reference, candidate, evaluation):
    """Gaussian local SSIM with population covariances and fixed dynamic range."""
    mu_ref, mu_candidate = smooth(reference), smooth(candidate)
    var_ref = smooth(reference ** 2) - mu_ref ** 2
    var_candidate = smooth(candidate ** 2) - mu_candidate ** 2
    cov = smooth(reference * candidate) - mu_ref * mu_candidate
    c1 = (0.01 * DATA_RANGE) ** 2
    c2 = (0.03 * DATA_RANGE) ** 2
    luminance = (2 * mu_ref * mu_candidate + c1) / (mu_ref ** 2 + mu_candidate ** 2 + c1)
    structure = (2 * cov + c2) / (var_ref + var_candidate + c2)
    return np.mean((luminance * structure)[evaluation])


def results():
    y, x = np.mgrid[-64:65, -64:65]
    r = np.hypot(x, y)
    target = r <= 4
    ring = (r >= 10) & (r <= 13)
    evaluation = r <= 52  # 52 + sqrt(2)*5 < tank radius of 60
    assert (target.sum(), ring.sum(), evaluation.sum(), (r <= 60).sum()) == (49, 224, 8497, 11289)
    background = np.full(x.shape, 0.30)
    reference = background + 0.20 * target
    # Values beyond the tank are a constant-background continuation of the reference.
    # SSIM windows and the target/ring regions never sample the tank exterior.
    images = [
        ("Reference", reference),
        ("Target erased", background),
        ("Target blurred", smooth(reference)),
        ("Target + ripple", reference + 0.015 * np.sin(2 * np.pi * x / 16)),
    ]
    contrast_ref = reference[target].mean() - reference[ring].mean()
    rows = []
    for name, image in images:
        target_mean, ring_mean = image[target].mean(), image[ring].mean()
        contrast = target_mean - ring_mean
        rows.append({
            "case": name,
            "ssim": mean_ssim(reference, image, evaluation),
            "target_mean_S_per_m": target_mean,
            "background_ring_mean_S_per_m": ring_mean,
            "contrast_S_per_m": contrast,
            "contrast_recovery_percent": 100 * contrast / contrast_ref,
        })
    return images, rows


def draw(images, rows):
    ink, muted = "#182e3e", "#435b69"
    fig = plt.figure(figsize=(5.6, 5.3), dpi=200, facecolor="white")
    fig.text(0.045, 0.928, "A missing target can still score 0.984", size=15,
             color=ink, weight="bold")
    fig.text(0.046, 0.877, "Central 33 × 33 pixels shown. SSIM uses the full evaluation disk.",
             size=9.1, color=muted)
    for i, ((name, image), row) in enumerate(zip(images, rows)):
        col, grid_row = i % 2, i // 2
        cx = 0.267 + 0.464 * col
        y0 = 0.585 - grid_row * 0.360
        ax = fig.add_axes((cx - 0.135, y0, 0.270, 0.217))
        im = ax.imshow(image[48:81, 48:81], cmap="cividis", vmin=0.28, vmax=0.52,
                       extent=(-16.5, 16.5, -16.5, 16.5), origin="lower", interpolation="nearest")
        ax.add_patch(Circle((0, 0), 4, fill=False, ec="white", linewidth=0.9,
                            linestyle=(0, (2.3, 2))))
        ax.set_axis_off()
        fig.text(cx, y0 + 0.233, name, ha="center", size=11.3, weight="bold", color=ink)
        fig.text(cx, y0 - 0.037, f"SSIM {row['ssim']:.3f}", ha="center", size=10.5, color=ink)
        recovery = row["contrast_recovery_percent"]
        if np.isclose(recovery, round(recovery)):
            recovery_text = str(round(recovery))
        else:
            recovery_text = f"{recovery:.1f}"
        fig.text(cx, y0 - 0.075, f"Contrast recovery {recovery_text}%", ha="center",
                 size=9.8, color=muted)
    cax = fig.add_axes([0.215, 0.084, 0.56, 0.018])
    scale = fig.colorbar(im, cax=cax, orientation="horizontal", ticks=[0.28, 0.30, 0.40, 0.50, 0.52])
    # Only label the two reference values, so the ticks stay legible on a phone.
    scale.set_ticks([0.30, 0.50], labels=["0.30", "0.50"])
    scale.outline.set_visible(False)
    scale.ax.tick_params(length=2, pad=1, labelsize=8, colors=muted)
    fig.text(0.5, 0.015, "Conductivity (S/m) · dotted circle marks the true target", size=8.8,
             ha="center", color=muted)
    fig.savefig(OUTPUT / "target-metrics.png", facecolor="white")
    plt.close(fig)


def main():
    images, rows = results()
    assert np.isclose(rows[0]["ssim"], 1)
    assert np.isclose(rows[1]["contrast_recovery_percent"], 0)
    assert rows[1]["ssim"] > rows[3]["ssim"]
    assert np.isclose(rows[3]["contrast_recovery_percent"], 100)
    with (OUTPUT / "target-metrics.csv").open("w", encoding="utf-8", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        for row in rows:
            writer.writerow({key: f"{value:.9f}" if key != "case" else value
                             for key, value in row.items()})
    draw(images, rows)


if __name__ == "__main__":
    main()
