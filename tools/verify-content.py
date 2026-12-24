# SPDX-License-Identifier: AGPL-3.0-only
"""Production check of the authored positions. The app never needs it.

  python tools/verify-content.py app/raw/endings.json [--cache DIR] [--depth 20]

Up to 7 pieces: Lichess tablebase (slow on purpose, cached). More pieces: the Stockfish that
ships in app/runtime, run with Node. mateN exercises are solved by brute force.
"""
import argparse
import json
import pathlib
import re
import subprocess
import time
import urllib.parse
import urllib.request
import chess

parser = argparse.ArgumentParser()
parser.add_argument("files", nargs="+")
parser.add_argument("--cache", type=pathlib.Path, default=pathlib.Path.home()/".cache/lancemate-conteudo")
parser.add_argument("--depth", type=int, default=20)
parser.add_argument("--only")
args = parser.parse_args()
root = pathlib.Path(__file__).resolve().parent.parent
store = args.cache/"tb.json"
known = json.loads(store.read_text()) if store.exists() else {}
evals_file = args.cache/"sf.json"
evals = json.loads(evals_file.read_text()) if evals_file.exists() else {}
problems = []
INVERSE = {"win": "loss", "loss": "win", "cursed-win": "blessed-loss", "blessed-loss": "cursed-win",
           "maybe-win": "maybe-loss", "maybe-loss": "maybe-win", "syzygy-win": "syzygy-loss", "syzygy-loss": "syzygy-win"}
SCORE = {"win": 1, "maybe-win": 1, "syzygy-win": 1, "cursed-win": 0, "draw": 0, "blessed-loss": 0, "loss": -1, "maybe-loss": -1, "syzygy-loss": -1}


def tablebase(board):
    key = board.fen().replace(" ", "_")
    if key not in known:
        for attempt in range(6):
            time.sleep(.3 if not attempt else 20*attempt)
            try:
                url = "https://tablebase.lichess.ovh/standard?fen="+urllib.parse.quote(key, safe="/_-")
                data = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "chess-content-check"}), timeout=25))
                break
            except Exception:
                continue
        else:
            raise SystemExit("tablebase unavailable")
        known[key] = {"c": data["category"], "dtm": data["dtm"], "dtz": data["dtz"],
                      "m": [[m["san"], m["category"], m["dtm"], m["dtz"]] for m in data["moves"]]}
    return known[key]


class Engine:
    process = None

    def ask(self, board, depth, lines=1):
        key = f"{board.fen()}|{depth}|{lines}"
        if key in evals:
            return evals[key]
        if not self.process:
            self.process = subprocess.Popen(["node", str(root/"app/runtime/stockfish-19-lite-single.js")], stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
            self.process.stdin.write("uci\nsetoption name Hash value 64\n")
        self.process.stdin.write(f"setoption name MultiPV value {lines}\nposition fen {board.fen()}\ngo depth {depth}\n")
        self.process.stdin.flush()
        found = {}
        for line in self.process.stdout:
            if line.startswith("bestmove"):
                break
            match = re.search(r"multipv (\d+) score (cp|mate) (-?\d+)(?: \w+bound)? .* pv (.+)", line)
            if match:
                value = int(match[3])
                found[int(match[1])] = [value if match[2] == "cp" else (100000-value if value > 0 else -100000-value), match[4].split()]
        result = [[score, board.san(chess.Move.from_uci(pv[0])), pv[:10]] for _, (score, pv) in sorted(found.items())]
        evals[key] = result
        return result


engine = Engine()


def value(board):
    """Result for White: 1, 0, -1, or None when only the engine can say."""
    if board.is_checkmate():
        return -1 if board.turn else 1
    if board.is_stalemate() or board.is_insufficient_material():
        return 0
    if len(board.piece_map()) <= 7 and not board.has_castling_rights(True) and not board.has_castling_rights(False):
        return SCORE.get(tablebase(board)["c"], 0)*(1 if board.turn else -1)
    return None


def centipawns(board):
    if board.is_checkmate():
        return -100000 if board.turn else 100000
    if board.is_game_over():
        return 0
    return engine.ask(board, args.depth)[0][0]*(1 if board.turn else -1)


def mates(board, moves):
    """Moves that force mate within `moves`."""
    good = []
    for move in list(board.legal_moves):
        san = board.san(move)
        board.push(move)
        if board.is_checkmate() or (moves > 1 and not board.is_game_over() and all(answered(board, reply, moves-1) for reply in list(board.legal_moves))):
            good.append(san)
        board.pop()
    return good


def gains(board, move):
    """Every reply loses a piece at once, or gets mated."""
    board.push(move)
    replies = list(board.legal_moves)
    result = bool(replies)
    for reply in replies:
        board.push(reply)
        good = bool(mates(board, 1))
        for take in board.legal_moves:
            piece = board.piece_type_at(take.to_square)
            if good or not board.is_capture(take) or not piece or piece == chess.PAWN:
                continue
            taker = board.piece_type_at(take.from_square)
            board.push(take)
            good = not board.is_attacked_by(board.turn, take.to_square) or (piece > taker and taker != chess.KING)
            board.pop()
        board.pop()
        result = result and good
    board.pop()
    return result


def answered(board, reply, moves):
    board.push(reply)
    result = bool(mates(board, moves))
    board.pop()
    return result


def card(where, data):
    kind, mode, fen = data["k"], data.get("m", ""), data.get("fen")
    if not fen:
        return
    board = chess.Board(fen)
    if not board.is_valid():
        return problems.append(f"{where}: impossible position {fen}")
    hero = 1 if board.turn else -1
    start = value(board)
    if kind == "play":
        wanted = 0 if mode == "draw" else 1
        if start is None:
            score = centipawns(board)*hero
            if (abs(score) > 80) if wanted == 0 else score < (150 if mode == "better" else 350):
                problems.append(f"{where}: play {mode}, engine says {score}")
        elif start*hero != wanted:
            problems.append(f"{where}: play {mode}, tablebase says {start*hero}")
    if data.get("moves") and kind in ("read", "mistake"):
        values, first = [start], None
        for step in data["moves"]:
            for san in step[0].split():
                board.push_san(san)
                values.append(value(board))
                first = first or san
        if start is not None:
            if kind == "read" and mode != "free" and any(item is not None and item != start for item in values):
                at = next(index for index, item in enumerate(values) if item is not None and item != start)
                problems.append(f"{where}: the line changes the result at half-move {at}: {values}")
            if kind == "mistake" and mode != "soft" and values[1] == start:
                problems.append(f"{where}: {first} does not change the result ({start}); keep: {[m[0] for m in tablebase(chess.Board(fen))['m'] if SCORE.get(INVERSE.get(m[1], m[1]), 0)*hero == start]}")
        elif kind == "mistake" and mode != "soft":
            before = centipawns(chess.Board(fen))*hero
            after_board = chess.Board(fen)
            after_board.push_san(first)
            after = centipawns(after_board)*hero
            if before-after < 70:
                problems.append(f"{where}: {first} costs only {before-after} ({before} -> {after}); best {engine.ask(chess.Board(fen), args.depth)[0][1]}")
    if kind == "ask":
        board = chess.Board(fen)
        right, wrong = set(data["ok"]), set(data.get("no", {}))
        if mode.startswith("mate"):
            found = set(mates(board, int(mode[4:])))
        elif mode == "keep":
            if start is None:
                return problems.append(f"{where}: keep needs 7 pieces or fewer")
            found = {m[0] for m in tablebase(board)["m"] if SCORE.get(INVERSE.get(m[1], m[1]), 0) == start*hero}
            if start*hero < 0:
                problems.append(f"{where}: the position is lost")
        elif mode == "gain":
            found = {board.san(move) for move in board.legal_moves if gains(board, move)}
        elif mode in ("engine", "idea", ""):
            lines = engine.ask(board, args.depth, min(6, board.legal_moves.count()))
            best = lines[0][0]
            found = {san for score, san, _ in lines if best-score <= 35}
            missing = right-{san for _, san, _ in lines}
            bad = {san for score, san, _ in lines if san in right and best-score > 60 and score < 300}
            text = " ".join(f"{san}({score})" for score, san, _ in lines)
            if bad or missing:
                problems.append(f"{where}: engine disagrees with {sorted(bad|missing)}: {text}")
            elif found-right and mode != "idea":
                problems.append(f"{where}: also good {sorted(found-right)}: {text}")
            return
        else:
            return
        if found != right:
            problems.append(f"{where}: right answers are {sorted(found)}, file has {sorted(right)}")
        if wrong & found:
            problems.append(f"{where}: marked wrong but correct: {sorted(wrong & found)}")


def opening_line(where, side, base, line):
    """The student's moves must be sound; the opponent may err, and the text says so."""
    board, moves = chess.Board(), [step[0] for step in base[:line.get("f", 0)]]
    start = len(moves)
    hero = side == "w"
    for index, san in enumerate(moves+[step[0] for step in line["moves"]]):
        if index >= start and board.turn == hero:
            top = engine.ask(board, 16, 1)[0]
            board.push_san(san)
            after = 0 if board.is_game_over() and not board.is_checkmate() else 100000 if board.is_checkmate() else -engine.ask(board, 16, 1)[0][0]
            if top[0]-after > 80 and after < 150:
                problems.append(f"{where}: {san} costs {top[0]-after} ({after}); best {top[1]}")
        else:
            board.push_san(san)
    if not board.is_game_over():
        score = engine.ask(board, 18, 1)[0][0]*(1 if board.turn == hero else -1)
        if score < -110:
            problems.append(f"{where}: ends at {score} for the student")


count = 0
try:
    for name in args.files:
        for item in json.loads(re.sub(r"^/\*.*?\*/\s*const \w+=|;\s*$", "", pathlib.Path(name).read_text(), flags=re.S)):
            if args.only and args.only not in item["id"]:
                continue
            for line in item.get("lines", []):
                opening_line(f"{item['id']} «{line['n'][0]}»", item["side"], item["lines"][0]["moves"], line)
            for holder in item.get("chapters", [item]):
                for index, data in enumerate(holder.get("cards", [])):
                    card(f"{item['id']}{'/'+holder['id'] if holder is not item else ''} #{index+1} {data['k']}", data)
                    count += 1
finally:
    store.write_text(json.dumps(known))
    evals_file.write_text(json.dumps(evals))
    if engine.process:
        engine.process.kill()
for text in problems:
    print("PROBLEMA", text)
print(count, "cartões conferidos;", len(problems), "problemas")
raise SystemExit(bool(problems))
