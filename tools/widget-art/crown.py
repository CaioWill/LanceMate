#!/usr/bin/env python3
# SPDX-License-Identifier: AGPL-3.0-only
"""Writes friend_done_<person>.xml: the finished-day face with a crown seated on each hairstyle.

Edit CROWN or the face below and run `python3 tools/widget-art/crown.py`.
Every friend_*.xml is drawn at SCALE around the feet, which leaves room above the hair for the crown.
"""
import pathlib, re

RES = pathlib.Path(__file__).resolve().parents[2] / "android/res/drawable"
SCALE = 0.92
# person: (centre x, base y, tilt in degrees), in the 120x120 canvas, after scaling
CROWN = {
    "clari": (57.6, 23.0, -6), "maya": (57.6, 23.0, 6), "zoe": (57.7, 23.0, 0),
    "kai": (59.2, 22.9, 7), "diego": (57.0, 22.6, -5), "finn": (58.8, 23.0, 8),
}
GOLD, INK, SHINE, GEM = "#FFBF35", "#302538", "#FFFCED", "#D94B54"


def path(data, fill="#00000000", stroke=None, width=2.0):
    line = f'<path android:fillColor="{fill}"'
    if stroke:
        line += (f' android:strokeColor="{stroke}" android:strokeWidth="{width}"'
                 ' android:strokeLineCap="round" android:strokeLineJoin="round"')
    return f'{line} android:pathData="{data}"/>'


def dot(x, y, r, fill, stroke=None, width=1.6):
    return path(f"M{x - r},{y}a{r},{r} 0 1 0 {2 * r},0a{r},{r} 0 1 0 {-2 * r},0Z", fill, stroke, width)


def crown(x, y, tilt):
    parts = [path("M-14,0L-16.5,-12L-7.5,-6.5L0,-15L7.5,-6.5L16.5,-12L14,0Q0,4 -14,0Z", GOLD, INK),
             path("M-11.5,-2.6Q0,0.4 11.5,-2.6", stroke=SHINE),
             dot(-16.5, -12, 2.3, SHINE, INK), dot(0, -15, 2.3, SHINE, INK), dot(16.5, -12, 2.3, SHINE, INK),
             dot(0, -5.4, 2.2, GEM)]
    body = "\n        ".join(parts)
    return (f'<group android:translateX="{x}" android:translateY="{y}" android:rotation="{tilt}">\n'
            f"        {body}\n    </group>")


def scaled(paths):
    body = "\n        ".join(paths)
    return (f'<group android:pivotX="60" android:pivotY="110" android:scaleX="{SCALE}" android:scaleY="{SCALE}">\n'
            f"        {body}\n    </group>")


HEAD = ('<?xml version="1.0" encoding="utf-8"?>\n<!-- SPDX-License-Identifier: AGPL-3.0-only -->\n'
        '<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="120dp" '
        'android:height="120dp" android:viewportWidth="120" android:viewportHeight="120">\n    ')


def paths_of(file):
    return re.findall(r"<path [^>]*/>", file.read_text())


def main():
    done = RES / "friend_done.xml"
    if done.exists():  # first run: the old shared face, without its off-centre crown
        face = [p for p in paths_of(done) if "M75,23L77,8" not in p and "M81,20L98,25" not in p]
    else:
        face = paths_of(RES / "friend_done_clari.xml")[: -6]
    for file in sorted(RES.glob("friend_*.xml")):
        if file == done or file.name.startswith("friend_done_"):
            continue
        text = file.read_text()
        if "android:scaleX" not in text:
            file.write_text(HEAD + scaled(paths_of(file)) + "\n</vector>\n")
    for person, place in CROWN.items():
        (RES / f"friend_done_{person}.xml").write_text(
            HEAD + scaled(face) + "\n    " + crown(*place) + "\n</vector>\n")
    done.unlink(missing_ok=True)


if __name__ == "__main__":
    main()
