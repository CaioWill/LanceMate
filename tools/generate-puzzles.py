# SPDX-License-Identifier: AGPL-3.0-only
"""Select and verify an offline starter pack from the CC0 Lichess puzzle CSV."""
import argparse
import chess
import csv
import json

parser = argparse.ArgumentParser()
parser.add_argument("csv")
parser.add_argument("output")
args = parser.parse_args()
themes = ["fork","pin","skewer","discoveredAttack","sacrifice","promotion","defensiveMove","hangingPiece","endgame"]
samples = {theme:{} for theme in themes}
with open(args.csv) as csvfile:
    for row in csv.DictReader(csvfile):
        if not row.get("Themes") or not row.get("Moves"): continue
        tags = row["Themes"].split()
        moves = row["Moves"].split()
        if "mate" in tags or len(moves) not in (2,4,6,8) or int(row["Popularity"]) < 92 or int(row["NbPlays"]) < 400:
            continue
        rating=int(row["Rating"])
        band=0 if rating<1100 else 1 if rating<1600 else 2
        for theme in themes:
            if theme in tags:
                samples[theme].setdefault(band,[]).append(row)
found=[]
seen=set()
for theme, bands in samples.items():
    for band, rows in sorted(bands.items()):
        for row in sorted(rows,key=lambda r:-int(r["NbPlays"])):
            if row["PuzzleId"] in seen: continue
            b=chess.Board(row["FEN"])
            opponent, *line=row["Moves"].split()
            b.push_uci(opponent)
            start=b.fen()
            for move in line: b.push_uci(move)
            def node(remaining):
                if not remaining[1:]: return {remaining[0]:None}
                return {remaining[0]:[remaining[1],node(remaining[2:])]}
            found.append([row["PuzzleId"],start,int(row["Rating"]),(len(line)+1)//2,node(line),theme])
            seen.add(row["PuzzleId"])
            if sum(1 for item in found if item[5]==theme and
                (0 if item[2]<1100 else 1 if item[2]<1600 else 2)==band)>=2: break
with open(args.output,"w") as out:
    out.write("/* Lichess Puzzles, CC0 1.0 */\nconst EXTRA_PUZZLES = ")
    json.dump(found,out,separators=(",",":"))
    out.write(";\n")
print(len(found))
