# SPDX-License-Identifier: AGPL-3.0-only
"""Rebuild the curated puzzle pack and its integrity manifest."""
import argparse
import csv
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "app"
selected = {"00Qqp": "mate", "005Bm": "mate", "0017R": "fork",
            "003S3": "pin", "006fF": "discoveredAttack", "0000D": "endgame"}

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--puzzles-csv", type=Path, help="CSV de puzzles CC0 descompactado")
args = parser.parse_args()
if args.puzzles_csv:
    import chess

    puzzles = {}
    with args.puzzles_csv.open(newline="", encoding="utf-8") as source:
        for row in csv.DictReader(source):
            key = row["PuzzleId"]
            if key not in selected:
                continue
            theme = selected[key]
            if theme not in row["Themes"].split():
                raise ValueError(f"O tema de {key} mudou no CSV.")
            first, *moves = row["Moves"].split()
            board = chess.Board(row["FEN"])
            board.push_uci(first)
            position = board.fen()
            for move in moves:
                board.push_uci(move)
            if theme == "mate" and not board.is_checkmate():
                raise ValueError(f"A solução de {key} não terminou em mate.")
            puzzles[key] = {"id": key, "fen": position, "rating": int(row["Rating"]),
                            "theme": theme, "moves": moves}
            if len(puzzles) == len(selected):
                break
    pack = {"format": 1, "id": "taticas-lichess-v1", "type": "puzzles", "license": "CC0-1.0",
            "title": "Táticas do Lichess", "items": [puzzles[key] for key in selected]}
    (root / "collections" / "taticas-lichess-v1.json").write_text(
        json.dumps(pack, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

manifest = []
for path in sorted((root / "collections").glob("*.json")):
    content = path.read_bytes()
    pack = json.loads(content)
    if pack["id"] != path.stem or path.suffix != ".json" or len(content) > 512 * 1024:
        raise ValueError(f"Pacote incompatível: {path.name}")
    header = {key: pack[key] for key in ("id", "type", "title", "license")}
    manifest.append({**header, "bytes": len(content), "sha256": hashlib.sha256(content).hexdigest()})
(root / "raw" / "collections.js").write_text(
    "/* SPDX-License-Identifier: AGPL-3.0-only */\nconst COLLECTION_CATALOG = "
    + json.dumps(manifest, ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
