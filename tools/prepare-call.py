# SPDX-License-Identifier: AGPL-3.0-only
"""Prepare the program of the call: verify the official llama.cpp archive for Android and drop what Android never loads.

Usage: python3 tools/prepare-call.py llama-b13664-bin-android-arm64.tar.gz OUTPUT_FOLDER
Then build the app with LANCE_CALL_PROGRAM=OUTPUT_FOLDER. The machine code is not changed: only symbols and debug data go.
"""

import hashlib
import struct
import sys
import tarfile
from pathlib import Path, PurePosixPath

ARCHIVE_SHA256 = "7dd124166b77c96baeb101586bed2178782ab265bf5487f026d2cd95c582883b"
PROGRAM = "llama-server"
LIBRARIES = {"libllama-server-impl.so", "libllama-common.so", "libmtmd.so", "libllama.so", "libggml.so", "libggml-base.so"}
SECTION, SEGMENT, HEADER = "<IIQQQQIIQQ", "<IIQQQQQQ", "<HHIQQQIHHHHHH"


def slim(data):
    """Keep the loaded segments of an arm64 ELF and rebuild a small section table."""
    if data[:4] != b"\x7fELF" or data[4] != 2:
        raise SystemExit("O arquivo não é um programa de 64 bits.")
    header = list(struct.unpack_from(HEADER, data, 16))
    program_at, section_at, programs, sections, names_at = header[4], header[5], header[9], header[11], header[12]
    segments = [struct.unpack_from(SEGMENT, data, program_at + 56 * i) for i in range(programs)]
    end = max([s[2] + s[5] for s in segments] + [program_at + 56 * programs])
    table = [list(struct.unpack_from(SECTION, data, section_at + 64 * i)) for i in range(sections)]
    names = table[names_at][4]
    keep = [i for i, s in enumerate(table) if i == 0 or s[2] & 2]
    moved = {old: new for new, old in enumerate(keep)}
    text, out = b"\0", []
    for index in keep:
        section = table[index][:]
        start = names + section[0]
        name = data[start:data.index(0, start)] if index else b""
        section[0] = len(text) if name else 0
        text += name + b"\0" if name else b""
        section[6] = moved.get(section[6], 0)
        if section[2] & 0x40:
            section[7] = moved.get(section[7], 0)
        out.append(section)
    own = len(text)
    text += b".shstrtab\0"
    result = data[:end]
    result += b"\0" * (-len(result) % 8)
    out.append([own, 3, 0, 0, len(result), len(text), 0, 0, 1, 0])
    result += text
    result += b"\0" * (-len(result) % 8)
    header[5], header[11], header[12] = len(result), len(out), len(out) - 1
    result = bytearray(result + b"".join(struct.pack(SECTION, *s) for s in out))
    struct.pack_into(HEADER, result, 16, *header)
    return bytes(result)


def main():
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    archive, folder = Path(sys.argv[1]), Path(sys.argv[2])
    if hashlib.sha256(archive.read_bytes()).hexdigest() != ARCHIVE_SHA256:
        raise SystemExit("SHA-256 inesperado para o arquivo do llama.cpp.")
    folder.mkdir(parents=True, exist_ok=True)
    found = set()
    with tarfile.open(archive) as pack:
        for member in pack:
            name = PurePosixPath(member.name).name
            if not member.isfile() or not (name == PROGRAM or name in LIBRARIES or name.startswith("libggml-cpu")):
                continue
            # Android only installs libraries, so the program takes the name of one.
            target = "libllama-server.so" if name == PROGRAM else name
            (folder / target).write_bytes(slim(pack.extractfile(member).read()))
            found.add(name)
    missing = (LIBRARIES | {PROGRAM}) - found
    if missing or not any(name.startswith("libggml-cpu") for name in found):
        raise SystemExit(f"Faltou no arquivo: {', '.join(sorted(missing)) or 'libggml-cpu'}.")
    print(f"Programa da ligação: {len(found)} arquivos em {folder}.")


if __name__ == "__main__":
    main()
