"""Export public aggregate counts from the conference project's verified research index."""

import argparse
import hashlib
import json
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

SITE = Path(__file__).resolve().parents[1]
METHODS = ("physical", "unrolling", "pnp", "diffusion", "variational", "selfsupervised", "uncertainty")
TASKS = ("reconstruction", "inverse", "completion", "restoration", "segmentation", "registration")


def export(tracker):
    pointer = json.loads((tracker / "02_过程材料/research/latest_verified.json").read_text())
    source = (tracker / pointer["summary_path"]).resolve()
    source.relative_to((tracker / "03_交付物").resolve())
    content = source.read_bytes()
    if hashlib.sha256(content).hexdigest() != pointer["summary_sha256"]:
        raise ValueError("Research summary differs from the verified snapshot")
    summary = json.loads(content)
    pairs = {(r["method"], r["task"]): r["count"] for r in summary["matrix"]}
    return {
        "date": datetime.fromisoformat(summary["built_at"]).astimezone(ZoneInfo("Asia/Shanghai")).date().isoformat(),
        "abstracts": summary["analyzable_abstracts"],
        "title_only": summary["title_only"],
        "medical_abstracts": summary["medical_abstracts"],
        "theme_counts": summary["theme_counts"],
        "tag_counts": summary["label_counts"],
        "tasks": TASKS,
        "matrix": {m: {t: pairs.get((m, t), 0) for t in TASKS} for m in METHODS},
        "years": {year: {"papers": row["denominator"], "venues": len(row["series"]), "themes": row["themes"]}
                  for year, row in sorted(summary["years"].items())},
    }


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tracker", type=Path)
    parser.add_argument("--output", type=Path, default=SITE / "_data/conference_research_stats.json")
    args = parser.parse_args()
    args.output.write_text(json.dumps(export(args.tracker), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
