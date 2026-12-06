import argparse
import json
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))

def write(path, data):
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    temp.replace(path)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--period-end", type=date.fromisoformat)
    parser.add_argument("--publish", action="store_true")
    args = parser.parse_args()
    now = datetime.now(ZoneInfo("Asia/Taipei"))
    today = now.date()
    end = args.period_end or today + timedelta(days=6 - today.weekday())
    if end.weekday() != 6 or (args.publish and end != today):
        parser.error("Publish only on the scheduled Sunday; preview dates must be Sundays.")
    start = end - timedelta(days=6)
    year, week, _ = start.isocalendar()
    filename = f"{year}-W{week:02}.json"
    period = f"{start}–{end}"
    root = Path("site/data/reports")
    target = root / filename
    if args.publish and target.exists() and read(target).get("placeholder") is not True:
        print(f"Published report already exists: {target}")
        return
    source_path = Path("data/approved-weekly") / filename
    if not source_path.is_file():
        parser.error(f"Missing approved weekly input: {source_path}")
    source = read(source_path)
    if source.get("approved") is not True or source.get("period") != period:
        parser.error("Input must explicitly approve this exact period.")
    coverage = source.get("coverage", {})
    if set(coverage) != {"qburger", "mwd", "laya", "macc"} or any(
        state not in {"complete", "partial", "missing"} for state in coverage.values()
    ):
        parser.error("Enter coverage for all four brands.")
    if all(state == "missing" for state in coverage.values()):
        parser.error("No brand has usable coverage.")
    events = source["events"]
    implications = source["q_burger_implication"]
    if not isinstance(events, list) or not all(
        isinstance(implications.get(lang), str) and implications[lang].strip() for lang in ("en", "zh")
    ):
        parser.error("Provide an event list and a bilingual approved analysis.")
    unique_ids = set()
    for event in events:
        day = date.fromisoformat(event["date"])
        if not start <= day <= min(today, end) or not event["event_id"] or event["event_id"] in unique_ids:
            parser.error("Event date is out of range or report event ID is invalid.")
        if not event["brand"] or not event["url"].startswith("https://") or not all(
            event["summary"].get(lang, "").strip() for lang in ("en", "zh")
        ):
            parser.error("Each event needs a brand, HTTPS source and bilingual summary.")
        unique_ids.add(event["event_id"])
    report = {
        "approved": True, "placeholder": False, "period": period,
        "run_date": today.isoformat(), "run_at": now.isoformat(),
        "run_source": "scheduled" if args.publish else "manual_preview",
        "coverage": coverage, "q_burger_implication": implications, "events": events,
    }
    if not args.publish:
        write(Path("weekly-report-preview.json"), report)
        print(f"Preview passed: {period}; {len(events)} events.")
        return
    index = read(root / "index.json")
    index["reports"] = [item for item in index["reports"] if item["file"] != filename]
    index["reports"].append({"file": filename, "period": period, "run_source": "scheduled"})
    index["reports"].sort(key=lambda item: item["period"])
    write(target, report)
    write(root / "index.json", index)
    print(f"Scheduled report written: {target}")

if __name__ == "__main__":
    main()

