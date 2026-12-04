"""Compare the KIT4 photos against Hamilton and Hauptmann (2018), Fig. 12.

Usage:
  python match_ring_orientation.py target_photos.zip hamilton-2018.pdf OUTPUT_DIR

Dependencies: numpy, Pillow, PyMuPDF, matplotlib. The reference is the original
published PDF (DOI 10.1109/TMI.2018.2828303). Archive: Zenodo 1203914.
The reference photo from the paper is used in memory for comparison only.
"""

import argparse
import csv
import hashlib
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile

import fitz
import matplotlib
import numpy as np
from PIL import Image

matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.lines import Line2D


CASE = "target_photos/fantom_3_4.jpg"
PDF_SHA = "8c6887c23047375f14781a90e582bf680d909b7fd09d958f8c53a54930380242"
ZIP_SHA = "edba957aec9c3823c11d96e677f335e39267a0a1ba41f2a315d510902c2a8486"
PANEL_SHA = "78ea67515f04b2de5c47bdff1fb7064f7b6b9484910429718a80e8a91df4ca08"


def luminance(photo):
    return np.asarray(photo.convert("L").resize((100, 100), Image.Resampling.LANCZOS))


def similarity(a, b):
    return float(np.corrcoef(a.ravel(), b.ravel())[0, 1])


def check_digest(data, digest, label):
    if hashlib.sha256(data).hexdigest() != digest:
        raise ValueError(f"{label} does not match the documented edition.")


def compare(archive_path, paper_path):
    check_digest(paper_path.read_bytes(), PDF_SHA, "PDF")
    check_digest(archive_path.read_bytes(), ZIP_SHA, "Photo archive")
    with fitz.open(paper_path) as doc:
        page = doc[8]
        info = next(i for i in page.get_image_info(xrefs=True) if i["xref"] == 240)
        a, b, c, d, _, _ = info["transform"]
        if not (a > 0 and b == c == 0 and d > 0):
            raise ValueError("Unexpected PDF panel orientation")
        panel = doc.extract_image(240)["image"]
        check_digest(panel, PANEL_SHA, "Figure 12 photo")
        reference = luminance(Image.open(BytesIO(panel)))

    rows = []
    center = np.s_[13:87, 13:87]
    with ZipFile(archive_path) as archive:
        members = sorted(n for n in archive.namelist()
                         if n.startswith("target_photos/fantom_") and n.endswith(".jpg"))
        if len(members) != 38:
            raise ValueError(f"Expected 38 photos, found {len(members)}")
        photo = Image.open(BytesIO(archive.read(CASE))).convert("RGB")
        for member in members:
            sample = luminance(Image.open(BytesIO(archive.read(member))))
            for mirror in (False, True):
                aligned = np.fliplr(sample) if mirror else sample
                for turns in range(4):
                    rotated = np.rot90(aligned, -turns)
                    rows.append(dict(member=member, mirror_left_right=mirror,
                                     clockwise_degrees=90*turns,
                                     full_r=similarity(reference, rotated),
                                     center_r=similarity(reference[center], rotated[center])))
    return photo, sorted(rows, key=lambda r: -r["full_r"])


def draw(output, photo, rows):
    best = rows[0]
    original = next(r for r in rows if r["member"] == CASE
                    and not r["mirror_left_right"] and r["clockwise_degrees"] == 0)
    runner = next(r for r in rows if r["member"] != CASE)
    if (best["member"], best["clockwise_degrees"], best["mirror_left_right"]) != (CASE, 90, False):
        raise ValueError("Best full-image match differs from recorded result")
    if max(rows, key=lambda r: r["center_r"]) != best:
        raise ValueError("Best central-crop match differs from the full-image match")
    fig = plt.figure(figsize=(6.4, 6.2), facecolor="white")
    ink, muted, accent = "#172F41", "#465F70", "#006F67"

    def label(x, y, s, size=11, color=ink, weight="normal", ha="left"):
        fig.text(x, y, s, size=size, color=color, weight=weight, ha=ha, va="center")

    def rule(y):
        fig.add_artist(Line2D((.04,.96), (y,y), color="#D5E1E7", transform=fig.transFigure, lw=.85))

    label(.04,.955,"How is the KIT4 photo oriented?",19,weight="bold")
    label(.04,.900,"Case 3.4 from the public archive, shown twice",12,muted)
    for x, content, title in [(.04,photo,"Archive orientation"),
                              (.53,photo.transpose(Image.Transpose.ROTATE_270),"90° clockwise")]:
        label(x,.841,title,13,weight="bold")
        ax = fig.add_axes([x,.376,.43,.445])
        ax.imshow(content.resize((700,700), Image.Resampling.LANCZOS))
        ax.set_axis_off()
    label(.04,.332,"Photo correlation with the published panel",14,weight="bold")
    label(.04,.282,"Hamilton & Hauptmann (2018), Fig. 12, case 3.4",10.8,muted)
    label(.04,.218,"Archive case / rotation",10.7,muted)
    label(.694,.218,"Full image",10.7,muted,ha="right")
    label(.96,.218,"Central crop",10.7,muted,ha="right")
    rule(.192)
    for i, row in enumerate((original, best, runner)):
        y = .158 - .050*i
        case = row["member"].split("fantom_")[1].split(".jpg")[0].replace("_",".")
        angle = row["clockwise_degrees"]
        transform = "unrotated" if angle == 0 else f"{angle}° clockwise"
        weight, color = ("bold",accent) if row is best else ("normal",ink)
        label(.04,y,f"{case}  /  {transform}",11.6,color,weight)
        label(.694,y,f"{row['full_r']:.6f}",11.6,color,weight,"right")
        label(.96,y,f"{row['center_r']:.6f}",11.6,color,weight,"right")
    label(.04,.014,"Photo: Hauptmann et al. (2017), Zenodo 1203914, CC BY 4.0",9,muted)
    fig.savefig(output, dpi=200, facecolor="white")
    plt.close(fig)


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("photo_zip", type=Path)
    p.add_argument("paper_pdf", type=Path)
    p.add_argument("output_dir", type=Path)
    args = p.parse_args()
    args.output_dir.mkdir(parents=True, exist_ok=True)
    photo, rows = compare(args.photo_zip, args.paper_pdf)
    with (args.output_dir / "ring-orientation-matches.csv").open("w", newline="") as output:
        writer = csv.DictWriter(output, fieldnames=rows[0], lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    draw(args.output_dir / "ring-orientation.png", photo, rows)


if __name__ == "__main__":
    main()
