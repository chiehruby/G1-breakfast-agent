"""Write an explicitly empty Insight Agent stub result."""
import json
from datetime import datetime, timezone
from pathlib import Path

OUTPUT = Path(__file__).resolve().parents[1] / "data/staging/insights.json"


def main():
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    result = {
        "run_id": "W13-SKELETON-STUB",
        "run_date": datetime.now(timezone.utc).isoformat(),
        "model": "stub-no-api",
        "insights": [],
    }
    try:
        with OUTPUT.open("x", encoding="utf-8") as handle:
            json.dump(result, handle, indent=2)
    except FileExistsError:
        existing = json.loads(OUTPUT.read_text(encoding="utf-8-sig"))
        if not isinstance(existing, dict) or not isinstance(existing.get("insights"), list):
            raise ValueError("Existing insights.json has an invalid shape")
        print("[KEEP EXISTING] insights.json")
    else:
        print("[STUB] Empty insights.json created without Gemini")


if __name__ == "__main__":
    main()
