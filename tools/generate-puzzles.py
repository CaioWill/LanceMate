# SPDX-License-Identifier: AGPL-3.0-only
"""Select the offline puzzle set from the CC0 Lichess puzzle database.

  python3 -m venv /path/venv && /path/venv/bin/pip install chess
  /path/venv/bin/python tools/generate-puzzles.py lichess_db_puzzle.csv.zst app/raw

The .zst file is read as a stream (zstd -dc) and never unpacked to disk. The choice is
deterministic: the same database gives the same files. The 75 puzzles that shipped first
(app/index.html and raw/puzzles.js) keep their IDs and are never selected again.
"""
import argparse
import collections
import csv
import heapq
import io
import json
import pathlib
import re
import subprocess
import chess

# Lichess tag -> letter stored in the files. core/puzzle-library.js has the same table.
THEMES = collections.OrderedDict([
    ("mate", "a"), ("fork", "b"), ("pin", "c"), ("skewer", "d"), ("discoveredAttack", "e"),
    ("sacrifice", "f"), ("promotion", "g"), ("defensiveMove", "h"), ("hangingPiece", "i"),
    ("endgame", "j"), ("deflection", "k"), ("attraction", "l"), ("interference", "m"),
    ("xRayAttack", "n"), ("trappedPiece", "o"), ("doubleCheck", "p"), ("backRankMate", "q"),
    ("smotheredMate", "r"), ("intermezzo", "s"), ("zugzwang", "t"), ("capturingDefender", "u"),
    ("clearance", "v"), ("exposedKing", "w"), ("quietMove", "x"), ("pawnEndgame", "y"),
    ("rookEndgame", "z"), ("bishopEndgame", "A"), ("knightEndgame", "B"), ("queenEndgame", "C"),
    ("queenRookEndgame", "D"),
])
BANDS = [600, 1000, 1250, 1500, 1750, 2050, 2601]   # six files, about one level each
QUOTA = collections.defaultdict(lambda: 56, {
    "mateIn1": 90, "mateIn2": 110, "mateIn3": 70, "mateIn4": 34, "fork": 90, "pin": 75,
    "defensiveMove": 66, "hangingPiece": 60, "sacrifice": 60, "endgame": 0,
})
PRIMARY = [name for name in THEMES if name not in ("mate", "endgame")]
MATES = ["mateIn1", "mateIn2", "mateIn3", "mateIn4"]
ENDINGS = {"pawnEndgame", "rookEndgame", "bishopEndgame", "knightEndgame", "queenEndgame", "queenRookEndgame"}

parser = argparse.ArgumentParser()
parser.add_argument("database")
parser.add_argument("output", type=pathlib.Path)
args = parser.parse_args()
root = pathlib.Path(__file__).resolve().parent.parent
shipped = set(re.findall(r'\["([A-Za-z0-9]{5})","[^"]+ [wb] ', (root/"app/index.html").read_text()
                         + (root/"app/raw/puzzles.js").read_text()))
for pack in (root/"app/collections").glob("*.json"):
    shipped |= set(re.findall(r'"([A-Za-z0-9]{5})"', pack.read_text()))


def band(rating):
    for index in range(len(BANDS)-1):
        if BANDS[index] <= rating < BANDS[index+1]:
            return index
    return None


def rows():
    if args.database.endswith(".zst"):
        process = subprocess.Popen(["zstd", "-dc", args.database], stdout=subprocess.PIPE)
        yield from csv.reader(io.TextIOWrapper(process.stdout, "utf-8", newline=""))
        process.wait()
    else:
        with open(args.database, newline="") as source:
            yield from csv.reader(source)


# Keep only the best candidates of each theme and level while reading.
pools = collections.defaultdict(list)
reader = rows()
next(reader)
read = 0
for row in reader:
    read += 1
    puzzle, fen, moves, rating, deviation, popularity, plays, tags, game = row[:9]
    rating, deviation, popularity, plays = int(rating), int(deviation), int(popularity), int(plays)
    level = band(rating)
    if level is None or deviation > 90 or popularity < 88 or plays < 150 or puzzle in shipped:
        continue
    count = moves.count(" ")+1
    if count % 2 or count > 10:
        continue
    tags = tags.split()
    names = [name for name in tags if name in THEMES or name in MATES]
    quality = (popularity+min(plays, 20000)/2000-deviation/20, plays, puzzle)
    for name in names:
        if name in ("mate", "endgame"):
            continue
        # A theme pool holds puzzles that really teach it: mates go to the mate pools.
        if "mate" in tags and name not in MATES and name not in ("backRankMate", "smotheredMate", "doubleCheck", "attraction", "deflection", "sacrifice"):
            continue
        entry = (quality, puzzle, fen, moves, rating, tuple(tags), game.split("#")[0].rsplit("/black", 1)[0])
        pool = pools[(name, level)]
        limit = QUOTA[name]*6+60
        if len(pool) < limit:
            heapq.heappush(pool, entry)
        elif entry > pool[0]:
            heapq.heapreplace(pool, entry)

chosen, ids, positions, games = [], set(), set(), set()
# Rare themes choose first, so that common ones do not use up their examples.
order = sorted({name for name, _ in pools}, key=lambda name: (sum(len(pools[(name, level)]) for level in range(6)), name))
for name in order:
    for level in range(6):
        taken = 0
        for _, puzzle, fen, moves, rating, tags, game in sorted(pools[(name, level)], reverse=True):
            if taken >= QUOTA[name]:
                break
            if puzzle in ids or game in games:
                continue
            board = chess.Board(fen)
            first, *line = moves.split()
            board.push(board.parse_uci(first))
            start = board.fen(en_passant="fen").split()
            key = " ".join(start[:4])
            if key in positions:
                continue
            for move in line:
                board.push(board.parse_uci(move))       # raises on an illegal move
            if "mate" in tags and not board.is_checkmate():
                raise SystemExit("mate not confirmed: "+puzzle)
            if any(len(move) == 5 and move[4] != "q" for move in line[1::2]):
                continue
            theme = "mate" if name in MATES else name
            rest = [tag for tag in THEMES if tag in tags and tag != theme]
            if theme in ENDINGS:
                rest = [tag for tag in rest if tag != "endgame"]+["endgame"]
            chosen.append((level, rating, puzzle, key, "".join(line), THEMES[theme]+"".join(THEMES[tag] for tag in rest)))
            ids.add(puzzle)
            positions.add(key)
            games.add(game)
            taken += 1

for old in args.output.glob("puzzles-*.json"):
    old.unlink()
total = 0
for level in range(6):
    lines = [[puzzle, key, "".join(line), rating, tags] for lv, rating, puzzle, key, line, tags in sorted(chosen) if lv == level]
    packed = [" ".join([puzzle, key, line, str(rating), tags]) for puzzle, key, line, rating, tags in lines]
    text = json.dumps(packed, separators=(",\n", ":"))
    (args.output/f"puzzles-{level+1}.json").write_text(text+"\n")
    total += len(text)
    print(f"puzzles-{level+1}.json: {BANDS[level]}-{BANDS[level+1]-1}, {len(packed)} puzzles, {len(text)/1024:.0f} KB")
primary = collections.Counter(tags[0] for *_, tags in chosen)
print("read", read, "| selected", len(chosen), "|", round(total/1024), "KB")
print(" ".join(f"{name}={primary[letter]}" for name, letter in THEMES.items()))
