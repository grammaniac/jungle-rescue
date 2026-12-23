"""Plant one defect per copy of the game and see whether its check notices.

python3 plant.py GAME WORK [--v17 FOLDER] [--only TEXT] [--workers 2]

GAME is a checkout of the candidate, WORK an empty folder for the copies, and
--v17 a checkout of tag v17.0 for the checks that compare both versions.
Under each caught defect stands where the check stopped and what it said, to see
that it failed for the right reason.
The browser checks need Playwright, installed or on NODE_PATH. The checkout
itself is never changed. A control runs the same commands without a defect.
"""
import argparse, json, os, re, shutil, subprocess, time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

options = argparse.ArgumentParser()
options.add_argument("game", type=Path)
options.add_argument("work", type=Path)
options.add_argument("--v17", default="")
options.add_argument("--only", default="")
options.add_argument("--workers", type=int, default=2)
args = options.parse_args()
game = args.game.resolve()
git = subprocess.run(["git", "-C", game, "rev-parse", "--absolute-git-dir"],
                     capture_output=True, text=True, check=True).stdout.strip()
defects = [d for d in json.loads(Path(__file__).with_name("defects.json").read_text(encoding="utf-8"))
           if args.only in d["task"] + " " + d["name"] + " " + " ".join(d["run"])]


def reason(text):
    """The first error message, up to its stack, and the line of the check that raised it."""
    text = re.sub(r"\x1b\[\d+m", "", text)
    found = re.search(r"^(?:\w*Error(?: \[\w+\])?|[\w.]+): .*?(?=\n\s+at |\Z)", text, re.M | re.S)
    if not found:
        return "no message"
    place = re.search(r"(?:tests/(?!support/)|arcade/|scripts/)[\w/.-]+:\d+", text[found.start():])
    said = " ".join(found.group().split()).replace("AssertionError [ERR_ASSERTION]: ", "")
    return (place.group() + "  " if place else "") + said[:240]


def plant(item):
    number, defect = item
    copy = args.work.resolve() / f"copy{number}"
    shutil.rmtree(copy, ignore_errors=True)
    copy.mkdir(parents=True)
    for path in game.iterdir():
        if path.name in (".git", "node_modules", "dist", "docs"):
            continue
        if path.name == "assets":
            (copy / path.name).symlink_to(path)
        elif path.is_dir():
            shutil.copytree(path, copy / path.name)
        else:
            shutil.copy(path, copy)
    for name, old, new in defect["edits"]:
        file = copy / name
        source = file.read_text(encoding="utf-8")
        if source.count(old) != 1:
            return defect, "BAD EDIT", 0, "", name
        file.write_text(source.replace(old, new), encoding="utf-8")
    start, failed = time.time(), ""
    for command in defect["run"]:
        result = subprocess.run(command.replace("{v17}", args.v17).split(), cwd=copy, capture_output=True,
                                text=True, timeout=400, env={**os.environ, "GIT_DIR": git})
        if result.returncode:
            failed = reason(result.stderr)
            break
    shutil.rmtree(copy)
    if defect["name"].startswith("control"):
        verdict = "CONTROL FAILED" if failed else "control passes"
    else:
        verdict = "caught" if failed else "MISSED"
    return defect, verdict, time.time() - start, command, failed


with ThreadPoolExecutor(args.workers) as crew:
    results = list(crew.map(plant, enumerate(defects)))
for defect, verdict, seconds, command, line in results:
    print(f'{defect["task"]}  {verdict:14} {seconds:5.0f}s  {defect["name"]}  ·  {command}'
          + (f"\n      {line}" if line else ""))
planted = [r for r in results if not r[0]["name"].startswith("control")]
caught = sum(r[1] == "caught" for r in planted)
controls = [r for r in results if r not in planted]
print(f"{caught} of {len(planted)} planted defects caught, "
      f"{sum(r[1] == 'control passes' for r in controls)} of {len(controls)} controls pass")
raise SystemExit(caught != len(planted) or any(r[1] != "control passes" for r in controls))
