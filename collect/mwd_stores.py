"""Stage the W12 stores_taipei_mwd.csv backup for the local pipeline."""
from pathlib import Path
from shutil import copyfileobj
import sys


def main() -> int:
    project = Path(__file__).resolve().parents[1]
    source = project.parent / "W12_Backup" / "W12_Backup" / "Role2" / "stores_taipei_mwd.csv"
    output = project / "data" / "staging" / "stores_taipei_mwd.csv"

    if not source.is_file():
        print(f"[MISSING INPUT] {source}", file=sys.stderr)
        if output.exists():
            print(f"[EXISTING OUTPUT UNVERIFIED] {output}", file=sys.stderr)
        return 2

    try:
        output.parent.mkdir(parents=True, exist_ok=True)
        with source.open("rb") as infile, output.open("xb") as outfile:
            copyfileobj(infile, outfile)
    except FileExistsError:
        if source.read_bytes() != output.read_bytes():
            print(f"[OUTPUT CONFLICT] {output}", file=sys.stderr)
            return 1
        print(f"[VERIFIED EXISTING] {output}")
        return 0
    except OSError as exc:
        print(f"[IO ERROR] {exc}", file=sys.stderr)
        return 1

    print(f"[COPIED] {source.name} -> {output}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
