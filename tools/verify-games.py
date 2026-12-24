# SPDX-License-Identifier: AGPL-3.0-only
"""Production check of the annotated games (app/raw/games.json) with the Stockfish of app/runtime.

  python tools/verify-games.py [--only ID] [--show]

Questions: the accepted moves must be among the best, the rejected ones must be worse.
Moves quoted in a comment must be legal in the position, before it, or later in the same line.
--show prints the evaluation of every variation and of every quoted sequence, to be read against the text.
"""
import argparse
import json
import pathlib
import re
import subprocess
import chess

parser = argparse.ArgumentParser()
parser.add_argument("--only")
parser.add_argument("--show", action="store_true")
parser.add_argument("--depth", type=int, default=18)
parser.add_argument("--cache", type=pathlib.Path, default=pathlib.Path.home()/".cache/lancemate-conteudo/sf-games.json")
args = parser.parse_args()
root = pathlib.Path(__file__).resolve().parent.parent
index = (root/"app/raw/content-index.js").read_text()
scores = {game["id"]: game for game in json.loads("["+re.search(r"\ngames:\[\n(.*?)\n\]", index, re.S)[1]+"]")}
evals = json.loads(args.cache.read_text()) if args.cache.exists() else {}
engine = subprocess.Popen(["node", str(root/"app/runtime/stockfish-19-lite-single.js")], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
engine.stdin.write("uci\nsetoption name Hash value 64\n")
problems = 0


def ask(board, lines=1):
    if board.is_checkmate():
        return [[-100000, "", []]]
    if board.is_game_over():
        return [[0, "", []]]
    key = f"{board.fen()}|{args.depth}|{lines}"
    if key not in evals:
        engine.stdin.write(f"setoption name MultiPV value {lines}\nposition fen {board.fen()}\ngo depth {args.depth}\n")
        engine.stdin.flush()
        found = {}
        for line in engine.stdout:
            if line.startswith("bestmove"):
                break
            match = re.search(r"multipv (\d+) score (cp|mate) (-?\d+)(?: \w+bound)? .* pv (.+)", line)
            if match:
                number = int(match[3])
                copy, sans = board.copy(stack=False), []
                for uci in match[4].split()[:6]:
                    sans.append(copy.san(chess.Move.from_uci(uci)))
                    copy.push_uci(uci)
                found[int(match[1])] = [number if match[2] == "cp" else (100000-number if number > 0 else -100000-number), sans[0], sans]
        evals[key] = [found[number] for number in sorted(found)]
    return evals[key]


def white(board):
    return ask(board)[0][0]*(1 if board.turn else -1)


def problem(text):
    global problems
    problems += 1
    print("PROBLEMA", text, flush=True)


def after(moves, ply):
    board = chess.Board()
    for san in moves[:ply]:
        board.push_san(san)
    return board


def quoted(where, text, moves, ply, extra=()):
    """Every {SAN} must be playable from a position the reader can reach from here."""
    positions = [after(moves, at) for at in range(max(0, ply-6), min(len(moves), ply+8)+1)]+list(extra)
    for san in re.findall(r"\{([^}]+)\}", text[0]):
        found = []
        for board in positions:
            for candidate in (board, None):
                if candidate is None:
                    if board.is_check():
                        continue
                    candidate = board.copy(stack=False)
                    candidate.push(chess.Move.null())
                try:
                    move = candidate.parse_san(san)
                except ValueError:
                    continue
                if san.rstrip("+#") != candidate.san(move).rstrip("+#") or san[-1:] in "+#" and candidate.san(move)[-1] != san[-1]:
                    continue
                copy = candidate.copy(stack=False)
                copy.push(move)
                found.append(copy)
        if not found and not (ply == len(moves) and san in moves):
            problem(f"{where}: {{{san}}} is not playable here")
        positions = found[:40]+positions[:200]


for game in json.loads((root/"app/raw/games.json").read_text()):
    if args.only and game["id"] not in args.only.split(","):
        continue
    where, moves = game["id"], scores[game["id"]]["score"].split()
    for chapter in game["chapters"]:
        quoted(f"{where} part {chapter['ply']}", chapter["text"], moves, chapter["ply"])
    for ply, text in game["notes"].items():
        quoted(f"{where} note {ply}", text, moves, int(ply))
    for ply, card in game["asks"].items():
        ply, name = int(ply), f"{where} question {ply}"
        board = after(moves, ply)
        lines = ask(board, min(8, board.legal_moves.count()))
        table, best = {san: score for score, san, _ in lines}, lines[0][0]
        shown = " ".join(f"{san}({score})" for score, san, _ in lines)
        for group in ("ok", "no"):
            for san, text in card.get(group, {}).items():
                copy = board.copy()
                copy.push_san(san)
                score = table.get(san)
                if score is None:
                    score = -ask(copy)[0][0]
                if group == "ok" and not card.get("judge") and best-score > 60 and not (score > 90000):
                    problem(f"{name}: {san}({score}) is not the best: {shown}")
                if group == "no" and not card.get("judge") and best-score < 60 and best < 90000:
                    problem(f"{name}: {san}({score}) is as good: {shown}")
                quoted(f"{name} {san}", text, moves, ply, [copy])
        others = [f"{san}({score})" for score, san, _ in lines if san not in card["ok"] and san not in card.get("no", {}) and best-score <= 30 and best < 90000]
        if others and not card.get("judge"):
            problem(f"{name}: also good {others}; best {shown}")
        for key in ("q", "hint", "other"):
            if card.get(key):
                quoted(f"{name} {key}", card[key], moves, ply)
    for line in game["variations"]:
        board = after(moves, line["ply"])
        report = [f"{white(board):+d}"]
        quoted(f"{where} variation {line['title'][0]}", line["intro"], moves, line["ply"])
        for san, text in line["steps"]:
            best = ask(board)[0]
            board.push_san(san)
            report.append(f"{san}({white(board):+d}{'' if best[1] == san else '; best '+best[1]})")
            quoted(f"{where} variation {san}", text, moves, line["ply"], [board.copy()])
        if args.show:
            print("  ", where, "|", line["title"][0], "|", " ".join(report), "| next", " ".join(ask(board)[0][2]), flush=True)
args.cache.write_text(json.dumps(evals))
print(problems, "problemas")
