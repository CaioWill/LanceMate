# SPDX-License-Identifier: AGPL-3.0-only
"""Prepare the library of the Portuguese voices: verify the official sherpa-onnx archive for Android and take the arm64 file.

Usage: python3 tools/prepare-voice.py sherpa-onnx-static-link-onnxruntime-2.0.4.aar OUTPUT_FOLDER
Then build the app with LANCE_VOICE_LIBRARY=OUTPUT_FOLDER. The library is not changed.
"""

import hashlib
import sys
import zipfile
from pathlib import Path

ARCHIVE_SHA256 = "0a8a733aeec4da28f0a22375606ee1c7d8b9c7125babd707a9a0d4e3a3975087"
LIBRARY = "libsherpa-onnx-jni.so"

if len(sys.argv) != 3:
    raise SystemExit(__doc__)
archive, folder = Path(sys.argv[1]), Path(sys.argv[2])
if hashlib.sha256(archive.read_bytes()).hexdigest() != ARCHIVE_SHA256:
    raise SystemExit("SHA-256 inesperado para o arquivo do sherpa-onnx.")
folder.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(archive) as pack:
    (folder / LIBRARY).write_bytes(pack.read("jni/arm64-v8a/" + LIBRARY))
print(f"Biblioteca das vozes em português em {folder}.")
