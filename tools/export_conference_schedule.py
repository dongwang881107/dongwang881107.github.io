"""Export a public schedule snapshot from the local conference watchlist."""

import argparse
import json
from collections import Counter
from datetime import date, datetime, time, timedelta, timezone
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo


BEIJING = ZoneInfo("Asia/Shanghai")
AOE = timezone(timedelta(hours=-12))
EVENTS = {
    "registration_deadline": ("submission", "Paper registration deadline"),
    "abstract_deadline": ("submission", "Abstract deadline"),
    "paper_deadline": ("submission", "Full paper deadline"),
    "supplement_deadline": ("submission", "Supplementary material deadline"),
    "decision": ("decision", "Acceptance notification"),
    "early_acceptance": ("decision", "Early acceptance notification"),
    "conference": ("conference", "Conference"),
    "conference_session": ("conference", "Conference session"),
}
ENGLISH_LABELS = {
    "已注册摘要的Full论文全文截止": "Full paper deadline for registered abstracts",
    "投稿意向（摘要注册）截止": "Intention-to-submit registration deadline",
    "全文及补充材料截止": "Full paper and supplementary material deadline",
    "早期录用通知及评审发布": "Early acceptance and release of reviews",
    "回应后录用论文终稿截止": "Camera-ready deadline for papers accepted after rebuttal",
    "Full论文摘要注册截止": "Full paper abstract registration deadline",
    "Full论文全文截止": "Full paper submission deadline",
    "全文及附录截止": "Full paper and appendix deadline",
    "Regular/Special Session全文截止": "Regular / Special Session paper deadline",
    "Regular/Special Session全文截止（6页含参考文献）": "Regular / Special Session paper deadline (6 pages including references)",
    "最终结果": "Final decision",
    "Regular论文录用通知": "Regular paper acceptance notification",
    "Regular录用通知": "Regular paper acceptance notification",
    "作者通知最晚日期": "Latest author notification date",
    "主会": "Main conference",
    "主会会期": "Main conference",
    "会议整体会期": "Full conference dates",
    "会议整体会期（当届官网）": "Full conference dates",
    "主会技术场次": "Main technical sessions",
    "Sydney整体活动": "Sydney programme",
    "Sydney主会": "Sydney main conference",
    "Atlanta卫星整体活动": "Atlanta satellite programme",
    "Paris卫星整体活动": "Paris satellite programme",
}

# Additional lifecycle milestones shown in the detailed series directory.
MILESTONES = {
    "author_registration": "Author registration deadline",
    "author_response": "Author response window",
    "author_response_deadline": "Author response deadline",
    "author_response_start": "Author response opens",
    "camera_ready": "Camera-ready deadline",
    "discussion": "Author–reviewer discussion",
    "early_registration": "Early registration deadline",
    "first_stage_rejection": "First-stage rejection notification",
    "meta_review": "Meta-review period",
    "phase1_decision": "First-stage decision",
    "presentation_material": "Presentation materials due",
    "proceedings_preview": "Proceedings preview",
    "programme_open": "Online programme opens",
    "rebuttal_end": "Rebuttal deadline",
    "registration_open": "Registration opens",
    "review_due": "Review deadline",
    "review_period": "Review period",
    "reviews_release": "Reviews released to authors",
    "submission_open": "Submission opens",
    "technical_sessions": "Main technical sessions",
    "workshops": "Workshops",
}


def official_url(source):
    url = source["url"]
    parsed = urlsplit(url)
    if parsed.scheme not in {"https", "http"} or not parsed.hostname or parsed.username or parsed.password:
        raise ValueError(f"Invalid public URL for {source['source_id']}")
    return url


def timing(event):
    """Return display fields and the interval's Beijing calendar boundaries."""
    source_zone = event.get("source_timezone")
    if event.get("iso_time"):
        original = datetime.fromisoformat(event["iso_time"])
        if original.utcoffset() is None:
            raise ValueError(f"Exact time has no offset: {event['iso_time']}")
        local = original.astimezone(BEIJING)
        local_day = local.date()
        original_zone = source_zone or original.strftime("%z")
        return {
            "start": local_day.isoformat(),
            "clock": local.strftime("%H:%M"),
            "expires": original.isoformat(timespec="seconds"),
            "timezone": BEIJING.key,
            "original": {
                "date": original.date().isoformat(),
                "clock": original.strftime("%H:%M"),
                "timezone": original_zone,
            },
        }, local_day, local_day

    start = date.fromisoformat(event["start_date"])
    end = date.fromisoformat(event.get("end_date") or event["start_date"])
    if end < start:
        raise ValueError("Conference event ends before it starts")
    fields = {"start": start.isoformat()}
    if event.get("end_date"):
        fields["end"] = end.isoformat()
    if source_zone:
        fields["timezone"] = source_zone
    # This boundary only controls list visibility. An unspecified time zone
    # follows the site's calendar; date-only events stay all-day in iCalendar.
    zone = AOE if source_zone == "UTC-12:00" else ZoneInfo(source_zone or BEIJING.key)
    fields["expires"] = datetime.combine(end + timedelta(days=1), time.min, zone).isoformat()
    first = datetime.combine(start, time.min, zone).astimezone(BEIJING).date()
    last = datetime.combine(end, time.max, zone).astimezone(BEIJING).date()
    return fields, first, last


def apply_checks(watchlist, checks):
    """Apply separately verified updates only to the matching source snapshot in memory."""
    if checks["snapshot"] != watchlist["verified_as_of"]:
        return
    stamp = checks["checked"]
    for key, url in checks["sources"].items():
        watchlist["sources"].append({"source_id": key, "url": url, "status": "ok"})
    for edition in watchlist["editions"]:
        for event in edition["events"]:
            if event.get("start_date") in checks["confirmed"].get(event["source_id"], []):
                event["date_checked_as_of"] = stamp
        update = checks["editions"].get(edition["edition_id"])
        if not update:
            continue
        edition.update({key: value for key, value in update.items() if key != "events"})
        replaced = {event["event_type"] for event in update["events"]}
        edition["events"] = [e for e in edition["events"] if e["event_type"] not in replaced]
        edition["events"].extend(dict(e, confidence="verified", reminder_eligible=True,
                                      date_checked_as_of=stamp) for e in update["events"])


def checked_on(event, edition, source):
    if event.get("date_checked_as_of"):
        return event["date_checked_as_of"]
    latest = source.get("latest_check") or {}
    if latest.get("status") == "ok" and latest.get("checked_as_of"):
        return latest["checked_as_of"]
    if source.get("observed_at"):
        return datetime.fromisoformat(source["observed_at"]).astimezone(BEIJING).date().isoformat()
    return edition.get("verified_as_of")


def pending_row(conference, source, *, unannounced=False):
    if unannounced:
        zh = "下一届日程待官方公布。"
        en = "The next edition's schedule has yet to be announced."
    else:
        zh = "官网日程暂定，等待确认。"
        en = "The dates on the official site are tentative."
    return {"conference": conference, "label_zh": zh, "label_en": en, "source": official_url(source)}


def calendar_phase(intervals, as_of, announced):
    def active(kinds):
        return any(kind in kinds and first <= as_of <= last for first, last, kind, _ in intervals)

    meetings = [last for _, last, kind, _ in intervals if kind in {"conference", "conference_session"}]
    if active({"conference", "conference_session"}):
        return "meeting"
    if meetings and max(meetings) < as_of:
        return "held"
    if active({"author_response", "discussion", "review_period"}):
        return "discussion"
    if any(kind == "decision" and last < as_of for _, last, kind, _ in intervals):
        return "preconference"
    if any(kind == "paper_deadline" and last < as_of for _, last, kind, _ in intervals):
        return "reviewing"
    return "cfp" if announced else "waiting"


def series_directory(series, editions, sources, as_of):
    by_id = {edition["edition_id"]: edition for edition in editions}
    directory = []
    for series_id, entry in series.items():
        ed = by_id[entry["primary_edition_id"]]
        milestones = []
        intervals = []
        for event in ed["events"]:
            source = sources.get(event["source_id"])
            if not event.get("start_date") or not source or source["status"] != "ok":
                continue
            fields, first, last = timing(event)
            kind = event["event_type"]
            default = EVENTS[kind][1] if kind in EVENTS else MILESTONES.get(kind, kind.replace("_", " ").capitalize())
            milestones.append({
                "zh": event["label"], "en": ENGLISH_LABELS.get(event["label"], default),
                "type": kind, "first": first.isoformat(),
                **fields, "confidence": event["confidence"], "url": official_url(source),
            })
            if event["confidence"] == "verified":
                intervals.append((first, last, kind, milestones[-1]))
        record = {
            "id": series_id,
            "name": entry["display_name"],
            "group": entry.get("user_group"),
            "year": ed["year"] if ed["year_confirmation"] == "confirmed" else None,
            "home": official_url(sources[ed["official_home_source_id"]]),
            "cfp": ed["cfp_status"],
            "phase": calendar_phase(intervals, as_of, ed["cfp_status"] == "published"),
            "milestones": sorted(milestones, key=lambda ev: (ev["start"], ev.get("clock", ""))),
        }
        upcoming = [item for item in intervals if item[1] >= as_of]
        if upcoming:
            record["next"] = min(upcoming, key=lambda item: (max(as_of, item[0]), item[1], item[3].get("clock", "")))[3]
        portal = ed.get("submission_system") or {}
        if portal.get("url"):
            record["portal"] = official_url(portal)
        review = ed.get("visibility", {}).get("review_public")
        record["reviews"] = "public" if review is True else "private" if review is False else "unverified"
        alternatives = []
        for conflict in ed.get("conflicts", []):
            for alternative in conflict.get("alternatives", []):
                source = sources.get(alternative.get("source_id"))
                start = alternative.get("start") or alternative.get("date")
                if start and source:
                    alternatives.append({"field": conflict.get("field"), "start": start, "end": alternative.get("end"), "url": official_url(source)})
        if alternatives:
            record["alternatives"] = alternatives
        directory.append(record)
    return directory


def public_decisions(updates, series):
    """Only export the published summaries and public links, never local evidence paths."""
    rows = []
    seen = set()
    for result in updates["items"]:
        key = result["series"], result["year"]
        if key in seen or key[0] not in series or not result["links"]:
            raise ValueError(f"Invalid or duplicate conference result: {key}")
        seen.add(key)
        rows.append({
            "series": key[0], "year": key[1], "name": series[key[0]]["display_name"],
            "zh": result["zh"], "en": result["en"],
            "links": [
                {"url": official_url(link), "zh": link["zh"], "en": link["en"]}
                for link in result["links"]
            ],
        })
    return {"as_of": date.fromisoformat(updates["as_of"]).isoformat(), "items": rows}


def export_schedule(watchlist, as_of, horizon_days):
    if watchlist.get("schema_version") != 1:
        raise ValueError("Unsupported watchlist schema")
    through = as_of + timedelta(days=horizon_days)
    series = {row["series_id"]: row for row in watchlist["series"] if row["tracked"]}
    sources = {row["source_id"]: row for row in watchlist["sources"]}
    schedule = []
    pending = {}
    seen = set()
    for edition in watchlist["editions"]:
        conference_series = series.get(edition["series_id"])
        if not conference_series:
            continue
        name = conference_series["display_name"]
        if edition["year_confirmation"] != "confirmed":
            if edition["edition_id"] == conference_series["primary_edition_id"]:
                home = sources[edition["official_home_source_id"]]
                pending[name] = pending_row(name, home, unannounced=True)
            continue
        conference = f"{name} {edition['year']}"
        if edition["track"] != "Main Conference":
            conference += f" · {edition['track']}"
        if edition.get("pending_submissions"):
            has_dates = any(event["event_type"] == "conference" for event in edition["events"])
            pending[conference] = {
                "conference": conference, "source": official_url(sources[edition["official_home_source_id"]]),
                "label_zh": "会期已公布，投稿和录用通知日期待确认。" if has_dates else "届次已确认，会期及投稿节点待公布。",
                "label_en": "Meeting dates announced. Submission and notification dates are still pending." if has_dates else "Edition confirmed. Meeting dates and submission deadlines are pending.",
            }

        for event in edition["events"]:
            spec = EVENTS.get(event["event_type"])
            if not spec:
                continue
            dates, start, end = timing(event)
            if end < as_of or start > through:
                continue
            source = sources[event["source_id"]]
            if source["status"] != "ok":
                raise ValueError(f"Schedule event has no usable source: {event['source_id']}")
            if event["confidence"] == "tentative":
                pending.setdefault(conference, pending_row(conference, source))
                continue
            if event["confidence"] != "verified" or not event["reminder_eligible"]:
                continue

            kind, default_label = spec
            label = event["label"]
            key = (conference, kind, label, dates["start"], dates.get("end"), dates.get("clock"))
            if key in seen:
                continue
            seen.add(key)
            row = {
                "kind": kind,
                "uid": f"{edition['series_id']}-{edition['year']}-{event['event_type']}",
                "conference": conference,
                "label_zh": label,
                "label_en": ENGLISH_LABELS.get(label, default_label),
                **dates,
                "source": official_url(source),
            }
            ccf = conference_series.get("ccf_class")
            if ccf in {"A", "B", "C"}:
                row["ccf"] = ccf
            checked = checked_on(event, edition, source)
            if checked:
                row["checked"] = date.fromisoformat(checked).isoformat()
            schedule.append((max(start, as_of), dates.get("clock", ""), conference, kind, row))

    schedule.sort(key=lambda item: item[:-1])
    snapshot = {
        "as_of": as_of.isoformat(),
        "through": through.isoformat(),
        "verified_as_of": date.fromisoformat(watchlist["verified_as_of"]).isoformat(),
        "horizon_days": horizon_days,
        "events": [item[-1] for item in schedule],
        "pending": [pending[name] for name in sorted(pending)],
        "series": series_directory(series, watchlist["editions"], sources, as_of),
    }
    updates = watchlist.get("decision_updates")
    if updates and date.fromisoformat(updates["as_of"]) <= as_of:
        snapshot["decisions"] = public_decisions(updates, series)
    return snapshot


def main():
    output_path = Path(__file__).resolve().parents[1] / "_data" / "conference_schedule.json"
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("watchlist", type=Path, help="Path to the tracking project's watchlist.json")
    parser.add_argument("--as-of", type=date.fromisoformat, help="Window start (defaults to the latest applicable review)")
    parser.add_argument("--days", type=int, default=180, help="Days after the window start to include")
    parser.add_argument("--output", type=Path, default=output_path)
    args = parser.parse_args()
    if args.days < 1:
        parser.error("--days must be positive")

    watchlist = json.loads(args.watchlist.read_text(encoding="utf-8"))
    checks = json.loads(Path(__file__).with_name("conference_schedule_checks.json").read_text(encoding="utf-8"))
    as_of = args.as_of or date.fromisoformat(watchlist["verified_as_of"])
    if checks["snapshot"] == watchlist["verified_as_of"]:
        as_of = args.as_of or date.fromisoformat(checks["checked"])
        if as_of >= date.fromisoformat(checks["checked"]):
            apply_checks(watchlist, checks)
    data = export_schedule(watchlist, as_of, args.days)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    temporary_path = None
    try:
        with NamedTemporaryFile(mode="w", dir=args.output.parent, encoding="utf-8", delete=False) as out:
            temporary_path = Path(out.name)
            json.dump(data, out, ensure_ascii=False, indent=2)
            out.write("\n")
        temporary_path.replace(args.output)
    finally:
        if temporary_path is not None:
            temporary_path.unlink(missing_ok=True)
    print(Counter(event["kind"] for event in data["events"]), f"+ {len(data['pending'])} pending")


if __name__ == "__main__":
    main()
