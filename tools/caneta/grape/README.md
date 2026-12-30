# Grape

> LanceMate adapted relative links to files hosted in the original Grape repository at revision 1ca7e4a.

An open, on-device handwriting recogniser for pen and stylus ink. It reads
lines of handwriting from the pen's strokes (not from an image) and returns
text. Grape is the model behind the on-device reading in
[FineNotes](https://github.com/Joost-8/FineNotes), the handwriting notebook
plugin for Obsidian.

> **Work in progress.** Grape reads well on public test sets, but on real
> notes from writers it never saw it still gets about one character in
> thirteen wrong. The limit is data, not the network: there is far too little real
> stylus handwriting, from enough different writers, to train on. More real
> data is what will improve it most.

| | |
|---|---|
| File | [`grape-3.0.bin`](https://github.com/Joost-8/Grape/blob/1ca7e4a/grape-3.0.bin), 5.69 MB |
| SHA-256 | `43db407cee241db9ec009a0469e370c5cc68f37568352d6739f46ccf02701692` |
| Network | 5-layer bidirectional LSTM, 192 units per direction, reading Bézier curves, CTC, int8 weights (3.9 M parameters) |
| Language model | 6-gram character model in the same file |
| Language | English: Latin letters, digits, common symbols and the maths signs ∑ ∫ ≤ ≥ √ π (101 characters) |
| Licence | Apache 2.0, with the attributions in [`NOTICE`](NOTICE) |
| Status | Work in progress |

## What is here

- [`grape-3.0.bin`](https://github.com/Joost-8/Grape/blob/1ca7e4a/grape-3.0.bin): the model, network and language model in
  one file. Earlier versions are on the releases page (v1.0, v2.0).
- [`MODEL-CARD.md`](https://github.com/Joost-8/Grape/blob/1ca7e4a/MODEL-CARD.md): what it does, what it is for and not for,
  how it was trained, and on what data (written for Grape 2.0; 3.0 adds the
  donated handwriting and the maths signs).
- [`eval.md`](https://github.com/Joost-8/Grape/blob/1ca7e4a/eval.md): Grape 2.0's accuracy on held-out writers from every
  source.
- [`FORMAT.md`](https://github.com/Joost-8/Grape/blob/1ca7e4a/FORMAT.md): the file format, enough to write a reader in any
  language.
- [`NOTICE`](NOTICE): the datasets it was trained on, their authors and the
  terms they were used under. It must travel with every copy of the model.

- [`reader.py`](https://github.com/Joost-8/Grape/blob/1ca7e4a/reader.py): a plain-Python reader (numpy only) for model
  files of format 1, such as Grape 1.0 (the v1.0 release). Grapes 2.0 and
  3.0 are format 2, which also reads Bézier curves: FineNotes' reader
  (`src/recognition/hwr/`, `curves.ts`) is the reference for it.

FineNotes' own reader is TypeScript (`src/recognition/hwr/`).

## Use it

```bash
pip install numpy
python reader.py grape-1.0.bin line.json
```

`line.json` holds one line of handwriting:

```json
{"strokes": [{"points": [[12, 40], [13, 38], [15, 37]], "t0": 1712345678901},
             {"points": [[30, 41], [31, 35]], "t0": 1712345679120}]}
```

Points are `[x, y]` in any unit, with y pointing down as on a screen; the
line is normalised by its own size. `t0` (optional) is when the stroke
started, in milliseconds: with start times the strokes are read in writing
order, without them left to right. From Python:

```python
import reader
model = reader.load("grape-1.0.bin")
print(model.read(strokes, t0s))   # strokes: a list of [(x, y), ...] per stroke
```

## Accuracy, in short

Grape 3.0, on 11 writers who donated their handwriting and were held out
of training (926 lines): 7.8 % of characters wrong, against Grape 2.0's
9.8 %. Punctuation and spacing gain most.

Grape 2.0's character error rate with the language model, on writers the model never
saw: 1.0 % to 5.5 % across the public test sets (IAM-OnDB, UNIPEN,
DeepWriting, ImadocSen, BRUSH). On one writer's handwriting on an iPad it is
10 % (copied lines) to 13 % (real lecture notes). Details and every test set
are in [`eval.md`](https://github.com/Joost-8/Grape/blob/1ca7e4a/eval.md).

## Real data is the main constraint

The gap between the public test sets and real iPad notes is the gap between
the data Grape learned from and the ink it meets. Its training data is old
pen-tablet and whiteboard handwriting, plus synthetic lines built from it:
there is very little real stylus handwriting, on modern tablets, from many
writers, that may be used for an open model. Measurements so far point the
same way: Grape 2.0's cleaner labels, wider network and formula training
took the developer's real notes from 21 % to 13 % of characters wrong, and
real lines from the writer took them to 7 %. Grape 3.0 is the first trained
on handwriting FineNotes users donated, and it reads other people's
handwriting better for it.

## Fine-tuning works very well

Adapting Grape to one writer is cheap and very effective. On that writer's
copy sheet, 300 steps of tuning on their other lines take the character
error rate from 9.7 % to about 5 % (cross-validated), and the gain carries over
to text the tuning never saw. A tuning run takes under half a minute on a
GPU and a few minutes on a laptop CPU.

## Training data

Only data whose owners allow an open, commercially usable model: BRUSH and
IAM-OnDB (with their authors' written permission), UNIPEN, PluColl and
UJIpenchars2, plus synthetic lines built from their writers' ink, and, since
3.0, handwriting that FineNotes users chose to donate for training an open
model. The donated handwriting is not published, and the model file holds
no sample of any training data. The full list, with credits and the changes made
to each source, is in [`NOTICE`](NOTICE) and [`MODEL-CARD.md`](https://github.com/Joost-8/Grape/blob/1ca7e4a/MODEL-CARD.md).

## Licence

Copyright 2026 Joost (FineNotes). Licensed under the Apache License, Version
2.0: see [`LICENSE`](LICENSE). The attributions in [`NOTICE`](NOTICE) are part
of the licence terms and must be kept with the model.
