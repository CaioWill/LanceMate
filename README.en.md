<div align="center">

<img src="app/raw/lancemate-monogram.svg" width="88" height="88" alt="LanceMate logo">

# LanceMate

**Learn, play and understand your chess mistakes. Free, no ads, no internet needed.**

[Use in the browser](https://caiowill.github.io/LanceMate/app/) · [Download for Android](https://github.com/CaioWill/LanceMate/releases/latest) · [Download for Linux](https://github.com/CaioWill/LanceMate/releases/latest) · [Site](https://caiowill.github.io/LanceMate/?lang=en)

[![Version](https://img.shields.io/github/v/release/CaioWill/LanceMate?label=version&color=27654f)](https://github.com/CaioWill/LanceMate/releases/latest)
[![AGPL-3.0 licence](https://img.shields.io/badge/licence-AGPL--3.0-27654f)](LICENSE)
![Android, Linux and browser](https://img.shields.io/badge/runs%20on-Android%20%7C%20Linux%20%7C%20browser-27654f)

[Português](README.md) · English

<img src="website/assets/home-en-light.webp" width="180" alt="Home screen, with the next study step"> <img src="website/assets/tutor-en-light.webp" width="180" alt="The tutor shows on the board the capture the move allowed, and explains the mistake"> <img src="website/assets/plan-en-light.webp" width="180" alt="The tutor's plan, with one next step and the reason"> <img src="website/assets/puzzle-en-dark.webp" width="180" alt="A puzzle in the dark theme, with the board and the hint"> <img src="website/assets/play-en-dark.webp" width="180" alt="A game against the app in the dark theme"> <img src="website/assets/fix-en-light.webp" width="180" alt="The English tutor marks the wrong word in the written sentence and explains why">

</div>

## What it does

For people who are starting, and for people who already play and want to stop repeating the same mistakes.

- **Explains the mistake.** After the game, the tutor shows on the board what happened, tells you what to look at next time and suggests a lesson and puzzles about it.
- **Teaches from the start.** 20 lessons, 11,620 puzzles, 24 openings, 40 endings, 6 books and 20 annotated games.
- **Plays with you.** Against the app, at several levels, or with someone on the same device.
- **Analyses your games.** The ones played here and the ones from Lichess and Chess.com, with just the username.
- **It also teaches English.** A second course, for Portuguese speakers, from beginner to advanced (A1 to C1): 58 units, 5,800 sentences, 5,000 words, all with a card, more than 3,000 with their own drawing, 3 books, a listening series and a tutor that explains the mistake.
- **It talks with you in English.** On Android, with enough memory, you call one of six characters. Everything runs on the device, and your voice never leaves it. It is a separate download.

Chess is in Portuguese, English and Spanish. The English course is taught in Portuguese.

## Why it is different

- **Really free.** No paid plan, no ads, no purchases. The code is open.
- **Works without internet.** The lessons, the puzzles, the opponent and the analysis stay on the device. The internet is only used to download new versions and to fetch games from other sites.
- **Asks for no account** and has no tracker. Your games stay on your device, and you can save a copy in Settings.
- **The tutor points at the board.** It checks what happened piece by piece and uses explanations written beforehand. When it finds no clear reason, it says so.

## Install on Android

1. On the [releases](https://github.com/CaioWill/LanceMate/releases/latest) page, tap the file ending in `.apk`.
2. Open the file. If Android asks, allow installing apps from this browser.
3. Tap **Install**.

You need Android 8 or newer. The next versions arrive through the app itself. Android warns you that the app did not come from the store, because it is distributed here and not on the Play Store: [more about it](docs/perguntas.md) (in Portuguese).

## Use on a computer

- **Windows, Mac or anything else:** open the [browser version](https://caiowill.github.io/LanceMate/app/). After the first visit it also works without internet.
- **64-bit Linux:** download the file ending in `.deb` from the [releases](https://github.com/CaioWill/LanceMate/releases/latest) page and open it with your package installer.

On an iPhone, use the browser version. We have not tested it there yet, and there is no app in the App Store.

## Where the project stands

The app is ready to use. Only playing over the internet and taking your progress to another device ask for an account. It is free, for people aged 18 or over, and it exists in the Android app and in the browser. The moves and results in the lessons were checked by software, but no chess teacher has reviewed the content yet. What comes next is in the [roadmap](docs/roteiro.md) (in Portuguese).

## How to help

You do not need to code. [Report a problem with the app](https://github.com/CaioWill/LanceMate/issues/new/choose), test it on your phone, fix a translation or write an exercise. Start with [how to contribute](CONTRIBUTING.md) or pick one of the [first tasks](docs/primeiras-tarefas.md). They are in Portuguese, but issues in English or Spanish are welcome.

If you like, you can support it with a [card, through GitHub](https://github.com/sponsors/CaioWill), or with a [Pix](https://livepix.gg/lancemate), from Brazil. Supporting is optional and unlocks no feature: the app is free and the same for everyone. Anyone who wants it gets a thank you on their profile.

<!-- Supporters: hidden while there is nobody. The owner decides each name, and only who agreed to appear goes in. To show it, take away this mark and the one at the end, here and in README.md:
**Supporters:** [Name](https://example.org).
-->

Have a question? See the [common questions](docs/perguntas.md) (in Portuguese).

## For programmers

HTML, CSS and JavaScript, with no framework and no build step. With Git and Python 3:

```sh
git clone --depth 1 https://github.com/CaioWill/LanceMate.git
cd LanceMate
python3 -m http.server 3780 --directory app
```

Open `http://localhost:3780/`. The rest is in the [documentation](docs/README.md) (in Portuguese): [getting started](docs/comecar.md), [architecture](docs/arquitetura.md), [tests](docs/testes.md) and [publishing](docs/publicar.md).

## Licences

Code: [AGPL-3.0-only](LICENSE). Our own texts, positions and illustrations: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Other people's components are listed in [Credits](docs/creditos.md). See also [Privacy](PRIVACY.md), [Security](SECURITY.md) and [What is new](CHANGELOG.md).
