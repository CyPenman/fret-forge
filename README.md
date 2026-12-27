# 🤘 Fret Forge

A guitar practice app for getting back into rock and metal. It is an installable web app (PWA): open it once in Chrome on Android, add it to the home screen, and it then runs full-screen and works offline.

Fret Forge is for players who can read a riff from tab but never learned the theory behind it. Built around the music of bands like Metallica, Avenged Sevenfold, Bullet for My Valentine, Rise Against and Wolfmother.

**Live app:** https://cypenman.github.io/fret-forge/ · **Full specification:** [docs/SPEC.md](docs/SPEC.md) (what was built, why, and how it works)

## What's inside

| | |
|---|---|
| **Daily session** | Choose 10–60 minutes. You get a planned routine: warm-up → picking hand → fretting hand → riffs → scales & improvising → your songs → a game. A timer moves you through each block. It tracks which hand has had less work this week and gives that hand more time. The plan changes every day: warm-ups rotate between classic drills, finger-permutation workouts and scale warm-ups, and the scales slot gives you a new key, box and pattern with an improvising task. Every other day (and every day at 60 minutes) there's song time: a part from your riff pack, carrying on through the song you're learning, or one of your own tabs. **🔀 Shuffle** re-rolls the day's plan. |
| **Learn** | 8 units / 46 short lessons. *Theory from Zero* (open from day one) explains notes, the root, intervals, scales, major vs minor, chords and keys, and rhythm, each with sounds to play. The other units run from power chords and palm muting through pentatonic boxes, bends and vibrato, natural minor, 3-notes-per-string runs, harmonic minor, Phrygian, twin-lead harmonies, sweeps and modes. No music-reading needed. |
| **Theory Guide** | Plain-English explanations of 85 terms (root, ♭3, octave, palm mute, Phrygian…), each with fretboard diagrams and sounds. Any word with a dotted underline, anywhere in the app, opens its explanation in a pop-up. |
| **45 original exercises** | Gallops, chugs, tremolo picking, spider walks, legato, string skipping, economy picking and twin leads. Each comes with animated tab (tap a note to hear it), picking directions, a drum-click or full playback, tempo buttons from ±1 to ±20, a tempo ramp ("speed trainer") and personal-best tracking. **✂ Bars** loops just the bars you're stuck on, in any exercise or Song Riffs part, until they're clean. |
| **Tools** | Tuner (mic plus reference tones), metronome with a speed trainer and tap tempo, jam tracks (rock / metal / gallop / punk / half-time / shuffle / ballad in any key, with a scale map), and a Scale Explorer for 12 scales in every position. The positions climb the neck in order (box 2 starts where box 1 ends, and so on), the shapes are checked against published charts, and Settings lets you say whether your guitar has 21, 22 or 24 frets. Blues and 7-note scales are shown as the pentatonic box you know plus their extra notes (3-notes-per-string shapes are there too). Each shape comes with drills that teach you to improvise rather than run the scale: root to root, groups of 3 and 4, thirds, chord tones, approach & land, along one string. There's also a 15-minute improv workout. It also explains how each scale is built, what it sounds like, and how it differs from its parent scale. |
| **Song Riffs** | Learn songs by the bands you like one part at a time: intro, verse, chorus, solo. Each part plays in its own tuning (with the second guitar's harmony where there is one), with the core move broken out, how to play it, and a link to the tab it came from. Band pages cover each band's style, the tunings and techniques in your songs, scales to know (opening the Scale Explorer), tone and practice tips. Filter by band, technique or level. The songs are excerpts of real songs, so they are **not in this repository**: they come in a riff pack file that you load on your phone (see below). |
| **Games** | Note Finder, Name That Note, Interval Ear, Chord Ear, Theory Quiz, and Play It Back (the mic listens, with an "I played it" fallback). Note Finder and Name That Note remember every answer and ask the notes you miss or answer slowly more often, with a **fretboard map** that shows which notes you know. |
| **Your tabs** | Paste tabs from Ultimate Guitar and similar sites, open Guitar Pro / MusicXML files, or save Songsterr links. Track each section from *new → learning → solid → nailed*. |
| **Motivation** | XP, levels ("Garage Rat" → "Metal God"), a daily streak with freezes, 26 badges, daily tempo challenges, a practice heat-map, and a pick-vs-fret hand balance chart. All of it can be switched off in Settings. |

Left-handed players can mirror every fretboard and tab with a toggle in Settings.

### Practising with an unplugged electric

An unplugged electric is quiet, so the mic can miss notes:
- Every mic feature has a fallback. The tuner has tap-to-hear reference tones, and Play It Back has an "I played it" button.
- Drag the **mic sensitivity** slider (Tuner) to the left, hold the phone near the guitar body, and pick firmly.

## Your tabs stay on your phone

Anything you import (pasted text, Guitar Pro files, links) is saved in the browser's storage **on your device only**. It is never uploaded or committed to this repository, and all the built-in riffs are original. **Riff packs** for Song Riffs work the same way: open **Practice → Song Riffs → 📂 Load riff pack** and pick the `fret-forge-riff-pack.json` file. The app checks it and keeps it on this device only. Use **Settings → ⬇ Back up** to save everything (progress, tabs and riff pack) to a file. Load it back with **⬆ Restore**, for example after moving to a new phone.

On Android you can also share a page into the app. In Chrome, open the tab page, tap **Share → Fret Forge**, and the page opens ready to save as a link or pasted tab.

## Put it on your phone

### 1. Turn on GitHub Pages (one-time)

GitHub Pages on a free account needs a **public** repository. The repository holds only app code and no personal tabs.

1. On GitHub, open the **fret-forge** repository → **Settings** → **General** → scroll to **Danger Zone** → **Change visibility** → **Public**.
2. **Settings** → **Pages** → *Build and deployment* → Source: **Deploy from a branch** → Branch: **main** / **(root)** → **Save**.
3. Wait a minute or two. The app is then live at **https://cypenman.github.io/fret-forge/**.

### 2. Install it

1. Open that link in **Chrome** on your Android phone.
2. Tap **⋮** → **Add to Home screen** (or **Install app**).
3. Open **Fret Forge** from the home screen. It runs full-screen and works offline from then on.

Updates: after a new version is pushed, the app picks it up the next time it's opened online and shows a "Fret Forge was updated" message. Close and reopen it to switch to the new version.

## Development

There is no build step. It is plain HTML, CSS and ES modules.

```bash
python3 -m http.server 8000          # then open http://localhost:8000
node --test tests/*.test.mjs         # unit tests (theory, tab parser and player, pitch detection, sessions, fret memory)
node tools/build-sw.mjs              # run after changing any app file: refreshes the offline cache list
```

Layout:

```
index.html, manifest.webmanifest, sw.js   PWA shell + offline service worker
css/app.css                               all styles
js/app.js                                 router, header, nav, share target
js/lib/                                   audio synth & sequencer, pitch detection, music theory,
                                          tab parser/renderer/player, fretboard, storage, session builder,
                                          fret memory (which notes you know, for the fretboard games)
js/content/                               lessons, exercises, badges, glossary, scale guide
js/views/, js/games/                      screens and games
vendor/alphatab/                          Guitar Pro renderer/player (loaded only when needed)
```

### Tab notation used by the built-in exercises

Bars are separated by `|` and steps by spaces, with 8, 12 or 16 steps per 4/4 bar. A step is `string:fret`:

| Syntax | Meaning |
|---|---|
| `-` | rest |
| `_` | hold (tie) the previous note |
| `6:0+5:2+4:2` | play several strings together (a chord) |
| `6:x` | dead note |

Modifiers go after the fret:

| Modifier | Meaning |
|---|---|
| `m` | palm mute |
| `h` | hammer-on |
| `p` | pull-off |
| `s` | slide |
| `~` | vibrato |
| `>` | accent |
| `b` / `b1` | bend: full / half |

## Credits & licences

- **alphaTab** (Guitar Pro rendering and playback): © Daniel Kuschny and contributors, [MPL-2.0](vendor/alphatab/LICENSE.txt). The "♪ alphaTab.net" attribution in rendered scores is kept visible as the project requires ([details](https://alphatab.net/docs/attribution)).
- **Sonivox** General MIDI soundfont: © Sonic Network Inc., [Apache-2.0](vendor/alphatab/soundfont/LICENSE).
- **Bravura** music font: © Steinberg Media Technologies, [SIL OFL 1.1](vendor/alphatab/font/Bravura-OFL.txt).
- **Oswald** display font: © The Oswald Project Authors, [SIL OFL 1.1](fonts/OFL-Oswald.txt).
- All lessons, exercises and riffs in this app are original. Band names are used only to describe musical styles. Riff packs are not part of the app or this repository; each riff in a pack credits the tab it came from.
