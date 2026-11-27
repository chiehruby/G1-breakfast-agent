"""Bundle publishable rows and report unavailable inputs."""
import csv
import json
from pathlib import Path
from tempfile import NamedTemporaryFile

ROOT = Path(__file__).resolve().parents[1]
STAGING = ROOT / "data/staging"
OUTPUT = ROOT / "data/site/site_data.json"
INPUTS = {
    "qburger_stores": "stores_taipei_qburger.csv",
    "mwd_stores": "stores_taipei_mwd.csv",
    "nanmen": "nanmen_circle.csv",
    "events": "events.json",
    "insights": "insights.json",
}


def read_rows(path, key):
    with path.open(encoding="utf-8-sig", newline="") as handle:
        if path.suffix == ".csv":
            reader = csv.DictReader(handle)
            if not reader.fieldnames:
                raise ValueError(f"Missing CSV header in {path.name}")
            return list(reader)
        rows = json.load(handle)
    if isinstance(rows, dict):
        rows = rows.get(key)
    if not isinstance(rows, list) or any(not isinstance(row, dict) for row in rows):
        raise ValueError(f"Invalid row list in {path.name}")
    return rows


def main():
    bundle = {"mode": "w13-skeleton", "missing_inputs": [], "counts": {}}
    for key, filename in INPUTS.items():
        try:
            rows = read_rows(STAGING / filename, key)
        except FileNotFoundError:
            bundle["missing_inputs"].append(filename)
            rows = []
        bundle[key] = [row for row in rows if row.get("publish_state") == "auto_checked"]
        bundle["counts"][key] = {"read": len(rows), "published": len(bundle[key])}

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with NamedTemporaryFile(
        mode="w", encoding="utf-8", dir=OUTPUT.parent, delete=False
    ) as handle:
        temporary = Path(handle.name)
        try:
            json.dump(bundle, handle, ensure_ascii=False, indent=2)
            handle.close()
            temporary.replace(OUTPUT)
        finally:
            handle.close()
            temporary.unlink(missing_ok=True)
    print(f"[BUILT] {OUTPUT.relative_to(ROOT)}")
    print(f"[MISSING INPUTS] {', '.join(bundle['missing_inputs']) or 'none'}")


if __name__ == "__main__":
    main()
