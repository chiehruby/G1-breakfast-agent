"""Run each W13 stage, retain prior outputs on failure, and log the result."""
import argparse
from datetime import datetime
import os
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
STEPS = (
    ("collect/qburger_stores.py", "data/staging/stores_taipei_qburger.csv", False),
    ("collect/mwd_stores.py", "data/staging/stores_taipei_mwd.csv", False),
    ("collect/nanmen.py", "data/staging/nanmen_circle.csv", False),
    ("agent/trend_agent.py", "data/staging/events.json", True),
    ("agent/insight_agent.py", "data/staging/insights.json", True),
    ("build/build_site_data.py", "data/site/site_data.json", False),
)


def run(log, skip_gemini):
    def record(message):
        print(message, flush=True)
        log.write(message + "\n")
        log.flush()

    failures = skipped = passed = 0
    env = dict(os.environ, PYTHONIOENCODING="utf-8", SKIP_GEMINI=str(int(skip_gemini)))
    if skip_gemini:
        env.pop("GEMINI_API_KEY", None)
    for script, output, gemini_stage in STEPS:
        if skip_gemini and gemini_stage:
            record(f"[SKIP] {script} (SKIP_GEMINI=1)")
            skipped += 1
            continue

        path = ROOT / output
        previous = None
        snapshot_taken = False
        record(f"[START] {script}")
        try:
            if path.exists():
                previous = path.read_bytes()
            snapshot_taken = True
            result = subprocess.run(
                [sys.executable, script], cwd=ROOT, env=env, capture_output=True,
                encoding="utf-8", errors="replace", check=False,
            )
            for stream in (result.stdout, result.stderr):
                if stream.strip():
                    record(stream.rstrip())
            if result.returncode or not path.is_file() or not path.stat().st_size:
                raise RuntimeError(f"exit={result.returncode}; expected output: {output}")
        except (OSError, RuntimeError) as exc:
            failures += 1
            record(f"[FAIL] {script}: {exc}")
            if snapshot_taken:
                try:
                    if previous is None:
                        path.unlink(missing_ok=True)
                    elif not path.is_file() or path.read_bytes() != previous:
                        path.write_bytes(previous)
                        record(f"[RESTORED] {output}")
                except OSError as restore_error:
                    record(f"[RESTORE ERROR] {output}: {restore_error}")
        else:
            passed += 1
            record(f"[OK] {script}")
    record(f"[SUMMARY] passed={passed} failed={failures} skipped={skipped}")
    record(f"[OVERALL EXIT] {int(bool(failures))}")
    return int(bool(failures))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--skip-gemini", action="store_true")
    args = parser.parse_args()
    logs = ROOT / "logs"
    logs.mkdir(exist_ok=True)
    stamp = datetime.now().astimezone().strftime("%Y%m%d_%H%M%S_%f")
    path = logs / f"run_all_{stamp}_{os.getpid()}.log"
    print(f"[LOG] {path}", flush=True)
    with path.open("x", encoding="utf-8") as log:
        return run(log, args.skip_gemini or os.getenv("SKIP_GEMINI") == "1")


if __name__ == "__main__":
    sys.exit(main())
