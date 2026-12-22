# SPDX-License-Identifier: AGPL-3.0-only
"""Generate the bundled WOFF2 subsets from the verified upstream TTFs."""

import argparse
import hashlib
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont


NUNITO_TTF_SHA256 = "bb55a5ca5c2042335b3991af27c4d0705d0ef41cac6164ac737fd8f2a1e85207"
DEJAVU_TTF_SHA256 = "7da195a74c55bef988d0d48f9508bd5d849425c1770dba5d7bfc6ce9ed848954"

# Latin coverage of the former embedded face, including combining accents.
NUNITO_CHARS = (
    "U+0020-007E,U+00A0-00FF,U+0102,U+0131,U+0152-0153,U+02BB-02BC,"
    "U+02C6,U+02DA,U+02DC,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,"
    "U+2009,U+200B,U+2013-2014,U+2018-201A,U+201C-201E,U+2022,U+2026,"
    "U+2032-2033,U+2039-203A,U+2044,U+20AC,U+2122,U+2212,U+2215"
)


def write_subset(source, destination, expected_sha256, characters):
    if hashlib.sha256(source.read_bytes()).hexdigest() != expected_sha256:
        raise SystemExit(f"SHA-256 inesperado para {source.name}.")
    options = subset.Options()
    options.name_IDs = ["*"]
    options.name_languages = ["*"]
    with TTFont(source, recalcTimestamp=False) as font:
        keep = subset.parse_unicodes(characters)
        if set(keep) - font.getBestCmap().keys():
            raise SystemExit(f"Glifos ausentes em {source.name}.")
        builder = subset.Subsetter(options=options)
        builder.populate(unicodes=keep)
        builder.subset(font)
        font.flavor = "woff2"
        font.save(destination)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--nunito", type=Path, required=True)
    parser.add_argument("--dejavu", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    write_subset(args.nunito, args.output / "nunito-latin.woff2", NUNITO_TTF_SHA256, NUNITO_CHARS)
    write_subset(args.dejavu, args.output / "dejavu-chess.woff2", DEJAVU_TTF_SHA256, "U+265A-265F")


if __name__ == "__main__":
    main()
