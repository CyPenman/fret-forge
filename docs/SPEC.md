# Fret Forge: Project Specification

| | |
|---|---|
| **What it is** | An installable web app (PWA) for relearning electric guitar, aimed at rock and metal |
| **Live app** | https://cypenman.github.io/fret-forge/ |
| **Code** | https://github.com/CyPenman/fret-forge (branch `main`, served by GitHub Pages) |
| **Status** | Version 1 complete: core app plus the theory explanations |
| **Last updated** | 27 December 2026 |

This document explains what was built, why it was built that way, and how it works. The [README](../README.md) is the short user guide. This is the long version, covering requirements, decisions, design, content and testing.

---

## 1. Summary

Fret Forge is a practice partner for someone coming back to guitar after years away. They can still read a riff from tab but never learned music theory. Each session is planned and timed and trains both hands. A learning path runs from power chords to modes, and every theory word in the app opens a plain-English explanation. There are 45 original riffs and exercises, a Song Riffs screen for parts of real songs by the player's favourite bands (loaded from a riff pack kept on the phone), plus tools (tuner, metronome, jam tracks, Scale Explorer) and six fretboard and ear-training games. The player's own tabs stay on their phone.

It runs in Chrome on Android, installs to the home screen like a native app, and works fully offline after the first visit.

---

## 2. Background and goals

### The player

- Played guitar when younger. Can read and play riffs from tab, but knows **no theory**.
- Listens to **rock and metal**: Rise Against, Avenged Sevenfold, Wolfmother, Metallica, Bullet for My Valentine.
- Practises on an **unplugged electric guitar**. That is quiet, so microphone note detection is unreliable.
- Session length **varies** from day to day.
- **Right-handed**.
- Uses an **Android phone**.

### Goals (from the original request)

1. Learn scales and melodies (lead playing).
2. Train **both hands**: the picking hand and the fretting hand.
3. Be **fun and engaging**, to keep up the habit of practising.
4. Work with the songs the player actually wants to learn (their own tabs).
5. Added later at the player's request: **explain all the theory fully, with examples**. The prompt was: *"I have no idea what a 'root' is."*

---

## 3. Research

Before any design work, other guitar apps and practice material were reviewed:

| Source | Takeaway |
|---|---|
| **Yousician**, **Simply Guitar** | Listen through the mic and score you like a game. Fun, but aimed at complete beginners. |
| **Fender Play** | Video lessons, with technique taught through songs. |
| **Rocksmith+** | Plug in a real guitar and play along to real songs. |
| **Guitar Tricks**, **TrueFire**, **Justin Guitar** | Reviewers recommend these once the beginner apps run out. |
| Metal practice routines (Guitar World, Guitar Player, Riffhard, Gus G warm-ups) | Split time evenly between **picking-hand** work (alternate, economy, string skipping) and **fretting-hand** work (legato, strength, stretches). Start slow and clean, then add short speed bursts. |
| Open-source pitch detection (Pitcha, Tuneo) | Detecting notes through the mic in the browser is practical. |

**The gap:** none of these apps is built around rock and metal, or around *coming back* to guitar. Fret Forge targets that gap. It borrows the daily-routine structure of metal practice plans, the game feel of Yousician, and the "learn through riffs" idea of Fender Play and Rocksmith.

Sources: [Simply Guitar vs Yousician](https://www.guitarworld.com/features/simply-guitar-vs-yousician), [Fender Play vs Yousician](https://equipboard.com/posts/fender-play-vs-yousician), [Best electric guitar apps](https://preply.com/en/blog/best-electric-guitar-learning-apps/), [51 chops exercises](https://www.guitarplayer.com/technique/51-exercises-with-tab-audio), [15-minute shred routine](https://guitarworld.com/lessons/three-steps-shred-fundamental-daily-practice-techniques-about-15-minutes), [How to practice metal guitar](https://www.riffhard.com/how-to-practice-metal-guitar), [Gus G warm-ups](https://www.guitarworld.com/lessons/techniques/gus-g-guitar-warm-ups), [Pitcha](https://github.com/sevagh/Pitcha).

---

## 4. Decisions

These were agreed with the player in two rounds of questions before building, plus one round of feedback afterwards.

| Question | Decision | Why |
|---|---|---|
| Native Android app or web app? | **Installable web app (PWA)** | No Play Store, no Android build tools and no signing. It installs from Chrome, runs full-screen, works offline, and updates by pushing to GitHub. |
| Starting level | **"Riffs, no theory"** | Lessons start from tab and riffs, and theory is introduced gently. |
| Guitar setup | **Unplugged electric** | Every mic feature needs a non-mic fallback, a sensitivity slider, and the browser's voice processing turned off. |
| Session length | **Varies** | The session builder offers 10, 15, 20, 30, 45 or 60 minutes. |
| Handedness | **Right-handed, with a left-handed toggle** | One setting mirrors every fretboard and tab. |
| Engagement features | **All of them, kept light and switchable** | XP, levels, streaks, badges and challenges. One switch in Settings turns them all off. |
| Songs and tabs | **Imported on the phone; nothing copyrighted in the code** | The player's tabs (pasted text, Guitar Pro files, links) live only in the phone's browser storage. Every built-in riff and exercise is original, and band names are used only to describe a style. This keeps the public repository free of copyrighted material. |
| Riffs from real songs (later requests) | **A Song Riffs screen; the songs come in a riff pack loaded on the phone** | The player asked for legato riffs from real metal songs, then for whole song sections (intro, verse, chorus, bridge, solo) from their favourite bands, for personal use. Committing them would publish them through the public repository and the live site (making the repository private would take the free GitHub Pages site down, and a Pages site stays public even on a paid plan). So the app has the screen, and the riffs travel in a file the player loads once, stored on the phone like imported tabs. See section 8. |
| Name | **Fret Forge** | |
| Hosting | **A new GitHub repository, served by GitHub Pages** | Free, HTTPS (which the mic and offline support need), and nothing to run. The repository was made public so Pages can serve it. |
| Theory (feedback after version 1) | **Explain every term, everywhere, with examples and sounds** | Added as a second phase: the Theory Guide, tappable terms, the Theory from Zero unit and the scale breakdowns. |

---

## 5. Functional specification

### 5.1 Navigation

The bottom navigation bar has five tabs: **Home**, **Learn**, **Practice**, **Tabs** and **Progress**. The header shows the current streak 🔥 and level ⭐. Both link to Progress, and Settings sits under the Progress tab.

| Route | Screen |
|---|---|
| `#/` | Home |
| `#/session` | Daily session runner |
| `#/learn`, `#/lesson/:id` | Learning path and lessons |
| `#/theory`, `#/theory/:term` | Theory Guide and its term pages |
| `#/practice`, `#/exercise/:id` | Exercise library and the exercise player |
| `#/tool/tuner`, `metronome`, `jam`, `scales` | Tools |
| `#/game/:id` | Games |
| `#/tabs`, `#/tabs/add`, `#/song/:id` | The player's tabs |
| `#/me`, `#/settings` | Progress and Settings |

### 5.2 First run (onboarding)

The first run is a short welcome. It asks for an optional name, the usual session length and the tuning the player uses most, and explains how the app works: daily sessions, the learning path, original riffs and your own tabs.

### 5.3 Home

The Home screen shows:
- a time-of-day greeting
- a **Start session** button with a length picker, or **Resume** if a session is running
- today's **daily challenge**
- **Continue learning**: the next lesson in the main path and the next *Theory from Zero* lesson
- a hand-balance meter for the last 7 days
- quick links to the tools
- the songs being learned

### 5.4 Daily session

The player picks a length, and the app builds a timed routine from fixed templates (in minutes):

| Length | Warm-up | Picking hand | Fretting hand | Riffs | Lead | Your song | Game |
|---|---|---|---|---|---|---|---|
| 10 | 2 | 3 | 3 | | | | 2 |
| 15 | 2 | 3 | 2 | 3 | 3 | | 2 |
| 20 | 3 | 4 | 3 | 5 | 3 | | 2 |
| 30 | 3 | 6 | 6 | 7 | 5 | | 3 |
| 45 | 5 | 8 | 8 | 10 | 9 | | 5 |
| 60 | 5 | 10 | 10 | 12 | 10 | 8 | 5 |

How each slot gets filled:
- **Hand balancing.** The app tracks minutes for each hand over the last 7 days. If one hand has had less than 42% of the time, minutes move from the other hand's slot to the weaker one.
- **Exercise choice.** Only unlocked exercises are used. Each one gets a score: days since it was last practised (up to 14), +4 if it belongs to the lesson currently being studied, plus a little randomness seeded by the date. The highest score wins. The same day and length always give the same plan, unless the player taps **🔀 Shuffle** on Home to re-roll it. Finishing a session block (30 seconds or more) counts as practising that exercise, even if its tab was never played, so the next day's plan moves on.
- **Warm-up rotation.** The warm-up cycles daily through three kinds: a classic warm-up from the library; a **finger workout**, which uses one of 14 finger orders (1-3-2-4, 2-4-1-3…) at a random fret, played straight, as a diagonal climb, or with string skipping; and a **scale warm-up** (see below).
- **Scale workouts.** Every other day the Lead slot is a generated scale drill instead of a fixed exercise. Each drill uses a key, a scale the player has reached on the learning path, a box and a pattern (see 5.7). The block also shows one rule from the improvisation workout, with links to the Jam Room and the shape. The Practice tab shows a separate *Today's scale workout* that opens in the Scale Explorer.
- **Song time.** On alternate days, with at least 15 minutes, the Riffs slot becomes song time; the 60-minute session's song slot is song time every day. Song time is a part from the riff pack (**Song Riffs**, see 5.7a) or one of your own tabs (**Your songs**, the one that has gone longest without practice). With both, it goes to whichever you practised longer ago, and a second song slot on the same day goes to the other one.
- **Which Song Riffs part** (`pickRiffPart`). Each part gets a score: a part you have started but not yet got up to its goal tempo scores 5 + days since you last played it (up to 14), so it keeps coming back, longest-waiting first; a new part scores 4 − 1.5 per level above Starter, +4 if the part before it in the same song has been played (carry on through a song you're learning), +1 if it opens a song; a part already at its goal tempo scores days ÷ 2 (review now and then). Parts in a tuning with different string gaps from yours (Drop D when you play in standard) lose 8, so you aren't asked to retune mid-session unless nothing else is left; E♭ or D standard parts count as playable in standard (same frets, different key). A little seeded randomness breaks ties. The block shows the part in the exercise player, a tuning note when the part's tuning differs from yours, how to play it, and a link to its song page (core move, tips, band).
- **Game.** The game slot picks the least-played game, apart from the mic-based one.
- **Full length guaranteed.** When few exercises are unlocked, early on, an exercise may repeat (never twice in a row). The session always fills the chosen length.

A timer moves through the blocks. The session keeps running if the player leaves to look at a tab, and when it finishes the minutes are logged against each hand.

### 5.5 Learning path

There are **8 units and 46 lessons**. A unit opens once 2 lessons of the unit it depends on are done. Within a unit, lessons open in order. **Unlock everything** in Settings removes these locks.

| Unit | Opens after | Lessons |
|---|---|---|
| Back in the Saddle | — | Tune Up & Warm Up · Power Chords Revisited · Palm Muting & the Chug · Downpicking Stamina · Alternate Picking Basics |
| Theory from Zero | — | Notes & Frets · The Root: Home Base · Intervals: What the Numbers Mean · Scales: A Menu of Notes · Major vs Minor · Chords, Keys & Roman Numerals · Rhythm & Reading Tab |
| Riff Workshop | Back in the Saddle | The Gallop · Pedal-Point Riffs · Punk Drive · Stoner Fuzz Boogie · Metalcore Chugs & Breakdowns · Tremolo Picking |
| Fretboard Foundations | Back in the Saddle | The Musical Alphabet · Notes on the E & A Strings · Octave Shapes · Notes on All Six Strings · Intervals on the Neck |
| Pentatonic Power | Fretboard Foundations | Minor Pentatonic Box 1 · Bends & Vibrato · Hammer-ons & Pull-offs · Connecting the Boxes · Boxes 4 & 5 · The Blues Note · Your First Solo |
| Minor Key Metal | Pentatonic Power | Natural Minor · Scale Sequences · Harmonic Minor · Phrygian Darkness · Harmonised Twin Leads |
| Speed & Precision | Riff Workshop | String Crossing · 3-Note-per-String Runs · Legato Runs · String Skipping · Economy Picking · Sweep Picking Basics |
| Theory That Makes Sense | Fretboard Foundations | Chords from Scales · Keys & Minor Progressions · Relative Major & Minor · Why Riffs Work · Modes for Metal |

**Lesson building blocks.** Lessons are data, not code, and each lesson is a list of blocks:

| Block | Shows |
|---|---|
| `p`, `list`, `tip` | Text, bullet lists, highlighted tips |
| `shape` | A chord or note shape on a fretboard |
| `window`, `scale` | A scale diagram with interval labels; the notes that make that scale distinctive can be highlighted in purple |
| `table` | A table, e.g. every interval with its fret count and sound |
| `play` | Buttons that play notes, chords, bends and slides so you can **hear** an idea |
| `ex` | An embedded exercise with tab and player |
| `quiz` | A quick multiple-choice check |
| `link` | A link to a tool or game |

Finishing a lesson gives 50 XP. Each lesson ends with **"Words in this lesson"**, the theory terms it used, each tappable for revision.

### 5.6 Theory explanations (phase 2)

This was added after the player said they didn't know what a "root" was. The aim is that **no theory word appears anywhere without an explanation one tap away**.

- **Theory Guide** (`#/theory`): 85 terms in seven groups:

  | Group | Terms |
  |---|---|
  | Start here | 6 |
  | Notes & the fretboard | 15 |
  | Intervals | 12 |
  | Scales, keys & sound | 10 |
  | Chords, progressions & songs | 12 |
  | Rhythm & reading tab | 13 |
  | Techniques | 17 |

  Each term has a one-line summary, a plain-English explanation, examples, a fretboard diagram where it helps, buttons to hear it, and links to related terms.
  - Search understands guitar shorthand: typing `b3` finds ♭3, and `#` matches ♯.
  - There is also a list linking to all 12 scale breakdowns.
- **Tappable terms everywhere.** Any word with a dotted underline opens its explanation in a pop-up. That applies in lessons, exercise tips, game intros, the tuner, the metronome, the jam room and the Scale Explorer. Related terms inside a pop-up open in its place, so only one pop-up is ever open, and *Open in the Theory Guide* jumps to the full page.
- **Every interval** (♭2 up to the octave) has its own page:
  - how many frets it spans and what it sounds like
  - where it is used in rock and metal
  - a diagram
  - buttons to hear the two notes one after the other, together, and compared with the root alone
- **Theory from Zero** is a unit open from day one. Its seven lessons build the ideas in order: notes → root → intervals → scales → major/minor → chords and keys → rhythm and tab.
- **Diagram legend.** Every diagram uses the same colour code: the **root is red, labelled R**; other notes are blue and labelled with their interval; a scale's **signature notes are purple**.
- **Correct note names.** Notes are named the way a musician would write them for the key. For example, the ♭5 of A is E♭, not D♯.

### 5.7 Scale Explorer

The Scale Explorer covers 12 scales in any key, on the whole neck or in hand-sized positions. Dots can show intervals or note names, and tapping a dot plays it. **Highlight → Chord tones** greys out everything except the root, 3rd and 5th: the notes to land on.

**Positions.**
- **Boxes (default):** every scale has five positions, built on the pentatonic box the player already knows. The natural minor box is the minor pentatonic box plus the 2 and ♭6. The blues box is the minor pentatonic box plus the ♭5. Notes added to the box are coloured, so the 7-note scales and the blues scale read as "the box plus a few notes". Pentatonic notes keep their box fingering (`theory.boxPosition`).
- **3 per string:** 7-note scales also offer their seven 3-notes-per-string shapes for fast runs (`theory.npsPosition`).
- **Order up the neck.** Position 1 is the one with the root as its lowest note on the low E string, placed as low as it fits. Each next position starts on the next scale note, so the positions climb the neck in order and neighbours overlap: on every string, the higher note of box N is the lower note of box N+1, and after the last position the first repeats 12 frets up. In A minor pentatonic the boxes sit at frets 5–8, 7–10, 9–13, 12–15 and 14–17, with box 1 again at the 17th fret ([guitar.com](https://guitar.com/lessons/beginner/essential-blues-guitar-lessons-pt-14-the-minor-pentatonic-scale-shapes-4-5/)). The caption gives each position's frets.
- **The top of the neck.** Settings → *Frets on your guitar* (21, 22 or 24; default 22) sets the highest fret. A position that would run past it is drawn 12 frets lower (the same shape an octave down, just below position 1) and the caption says so. With 24 frets every box fits in order in every key; a few 3-per-string positions in the highest keys still drop an octave. When box 1 can't fit at the nut (E major pentatonic needs a fret below the root), it sits at the 12th fret and the caption explains why.
- **Where the extra notes go.** An added note between the two box notes on a string goes on that string. One that falls between two strings could go at the top of the lower string or the bottom of the higher one. The whole box is chosen at once, in this order: the smallest overall stretch; then no single string stretched wider than needed; then stretching back with the index finger rather than up with the pinky; then the low E and high e strings holding the same notes; then fewer notes crowded on one string. A note just above the box on the high e is kept only when that makes the shape more complete without breaking these rules.
- **Checked against published charts.** The pentatonic, blues and natural minor boxes in A match the guitarscale.org shape diagrams note for note. For example, A natural minor box 1 is 5 7 8 / 5 7 8 / 5 7 / 4 5 7 / 5 6 8 / 5 7 8, and the blues box 2 puts the ♭5 on the low E 11th fret, G 8th and high e 11th. A harmonic minor uses the 5th- and 7th-position fingerings from [Guitar World](https://www.guitarworld.com/lessons/get-to-know-a-staple-of-gypsy-jazz-the-a-harmonic-minor-scale) (G♯ on the high e 4th fret; four notes on the D string from the 6th fret). Published harmonic minor charts don't agree on every note, so the app uses the rule above consistently. Major box 2 keeps the major pentatonic box intact, where some charts move one of its notes.

**🎯 Practise this shape.** Seven drill patterns, generated as playable tab for the chosen key, scale and position (`js/lib/drills.js`). Each pattern has its own reason:

| Drill | What it trains |
|---|---|
| Root to root | Starting and ending on home, not on the lowest dot |
| Groups of 3 / Groups of 4 | Sequences: learning the spaces between notes instead of running the scale like a ladder |
| Thirds | Melodic leaps instead of step-by-step runs |
| Chord tones only | The arpeggio hidden in the shape: the safe landing notes |
| Approach & land | Two scale notes leading into a held chord tone, the basic move of a solo |
| Along one string | How the boxes connect horizontally |

**🎤 Improvise with it.** A 15-minute workout of six one-rule steps: find home (end on the root); a three-note solo (rhythm over notes); question and answer; land on chord tones; the scale's colour notes (per-scale advice in `js/content/improv.js`, e.g. treat the blues ♭5 as a passing note); and sliding into the next box (or the previous one, when the next would run past the top fret). It includes a root drone and a link to the Jam Room in the same key.

The research behind this: running scales up and down builds familiarity with the notes, while sequences teach the intervals between them ([Premier Guitar](https://www.premierguitar.com/lessons/joe-gores-the-subversive-guitarist-dont-think-scales-think-sequences), [Guitar World](https://www.guitarworld.com/lessons/scale-sequences-15-hot-patterns-will-fire-your-solos)). Improvising well means targeting chord tones and bridging between them ([TrueFire](https://learn.truefire.com/how-to-improvise-on-guitar)). Natural minor positions contain the minor pentatonic boxes plus the 2 and ♭6 ([Applied Guitar Theory](https://appliedguitartheory.com/lessons/natural-minor-scale/)). The blues ♭5 works best as a passing note ([Guitar World](https://www.guitarworld.com/lessons/taking-blues-scale-to-rock-and-metal)).

| Scale | Explained as a change to |
|---|---|
| Minor Pentatonic | Natural Minor, with the 2 and ♭6 removed |
| Blues | Minor Pentatonic, with the ♭5 added |
| Natural Minor (Aeolian) | Minor Pentatonic, with the 2 and ♭6 added |
| Harmonic Minor | Natural Minor, with the ♭7 raised to 7 |
| Phrygian | Natural Minor, with the 2 lowered to ♭2 |
| Dorian | Natural Minor, with the ♭6 raised to 6 |
| Phrygian Dominant | Phrygian, with the ♭3 raised to 3 |
| Major Pentatonic | Major, with the 4 and 7 removed |
| Major (Ionian) | Major Pentatonic, with the 4 and 7 added |
| Mixolydian | Major, with the 7 lowered to ♭7 |
| Lydian | Major, with the 4 raised to ♯4 |
| Locrian | Phrygian, with the 5 lowered to ♭5 |

Each scale has a full breakdown:
1. **Overview**: what it is, how it sounds, a button to play the scale, a button to hear it over a backing note (a drone), and a link to jam with it.
2. **How it's built**:
   - the formula (e.g. R ♭3 4 5 ♭7)
   - a table giving each note's name, label, fret count, interval name, and step from the previous note
   - the whole-step/half-step pattern
   - the scale laid out along a single string
3. **Compared with its parent scale**: e.g. *"Same as E Natural Minor, except the 2 becomes a ♭2 — F♯ moves down one fret to F."* The changed notes are purple on the fretboard.
4. **Where you'll hear it** and **how to use it**.

### 5.7a Song Riffs

A standalone section (Practice → Tools → **🤘 Song Riffs**, route `#/tool/riffs`; the earlier `#/tool/legato` still works) for learning parts of real songs by the bands the player likes. The songs are excerpts of real songs, so **none are in the app or the repository**: they come in a **riff pack**, a JSON file the player loads with **📂 Load riff pack**. The pack is checked, then stored in IndexedDB on that device only (key `riffpack`), so it goes into Settings → Back up and comes back with Restore. The list page can replace or remove it. Once read, the pack is kept in memory for the visit, so the daily session (built synchronously) can include its parts; Home and the session read it before planning.

- **List page:** filter by band, technique (hammer-ons & pull-offs, palm muting, downpicking, gallops, octaves/double stops, harmony and so on) and level (Starter, Getting there, Shred). Songs are grouped by band; each shows its parts and how many have a logged tempo.
- **Band page** (choose a band): who they are and their guitar style, the tunings and techniques in the player's songs (worked out from the pack), scales to know (each opens the Scale Explorer), tone, practice tips, and the three easiest parts to start with.
- **Song page:** tuning (with how to tune down, or what changes in standard), record tempo, and the song's parts in order as tabs (Intro, Verse, Chorus, Solo...). Each part has its level and techniques, what it is, an optional **core move** loop, the part in the exercise player (click, speed trainer, tempo log, 🎶 Harmony for a second guitar), how to play it, and previous/next part buttons. The legato rules appear on parts that use hammer-ons and pull-offs. A source card links the tab the song was transcribed from, with any caveat (e.g. "the rhythm was placed from the tab's spacing").

**Pack format and checks** (`js/content/riffs.js`): `{ "type": "fret-forge-riff-pack", "version": 2, "name", "bands": [...], "songs": [...] }`. A song has its title, artist, optional band, year, tuning, record tempo, source and `sections`; each section is a part of the song in the built-in tab format (grid 8, 12, 16 or 24) with its name, level, techniques, text and steps, and optional harmony, tempo range and core move. On loading, the app refuses a pack unless everything passes: required fields, known tunings and techniques, an https source link, band references that exist, scales the Scale Explorer knows, tabs that parse into whole bars, harmony parts as long as their part, **no part longer than 32 bars** (a section of a song, not a whole song), and every hammer-on going up and every pull-off going down on the same string as the note before it. The tests run these checks on a made-up pack, and on a real one when `FF_RIFF_PACK=/path/to/pack.json` is set. Pack files are git-ignored (`*riff-pack*.json`).

The tab format gained 6/8 and sextuplets for this (grid 24 or 12 with 2-beat bars, so six notes to a beat fit a phone screen).

### 5.8 Exercises

There are **45 original exercises** in five categories:

| Category | Count | Examples |
|---|---|---|
| Warm-up | 5 | Chromatic Crawl, Spider Walk, Finger Independence Trills |
| Riffs | 10 | Gallop Engine, Pedal to the Metal, Fuzz Boogie, Breakdown Builder, Phrygian Grinder |
| Picking hand | 11 | Chug Builder, Tremolo Storm, Outside/Inside Picking, Skip Rope, Mini Sweeps |
| Fretting hand | 4 | Natural Notes Walk, Octave Leaps, Box 1 Legato, Legato Rolls |
| Lead | 15 | Pentatonic Boxes 1–5, Bend Target Practice, Neoclassical Cascade, Twin Lead melody + harmony |

The exercise player offers:
- an animated tab with **picking directions** (⊓ down, V up) and the count under each beat
- **tap any note** (or chord) in the tab to hear it, while stopped
- **▶ Play** with toggles for **🥁 Click**, **🎸 Guitar**, **🎶 Harmony** (twin-lead exercises) and **🔁 Loop**. Turn the guitar off to play along to the click only.
- **✂ Bars** (on anything longer than one bar): loop just the bars you choose, e.g. the one hard bar of a 32-bar song part. The other bars are greyed out, and a note held past the last chosen bar stops at the loop point. Tempo records are for the whole exercise or part, so **✓ Played it clean** is off until every bar is back in
- **📈 Speed up** (the speed trainer): adds 2 BPM every 4 bars played (every loop for loops of 4 bars or more), so a one-bar loop doesn't race ahead
- tempo buttons **−20 −5 − + +5 +20** (60 → 160 BPM is five taps), the same on the Speed Trainer, Jam Room and song metronome. On narrow screens they wrap under ▶ rather than being cut off
- the suggested tempo is 5 BPM below your best
- **"✓ Played it clean"** logs a tempo; a new best gives XP and counts towards the speed badges
- a tempo history sparkline, tips, and a "How to read this tab" link

### 5.9 Tools

| Tool | Features |
|---|---|
| **Tuner** | Mic tuner with a needle and cents readout. Tap-to-hear reference tones for each string as a fallback. Mic sensitivity slider for an unplugged guitar. 6 tunings: E standard, E♭ standard, Drop D, D standard, Drop C♯, Drop C. |
| **Metronome / Speed Trainer** | Tap tempo, time signatures, subdivisions including triplets, accent on beat 1, and a ramp that raises the tempo automatically. A "practising" hand picker logs minutes against your hand balance. |
| **Jam Room** | Synthesised drums and bass in any key. 7 grooves: Rock, Metal (double kick), Gallop, Punk, Half-time breakdown, Blues shuffle, Power ballad. 6 progressions, each explained in Roman numerals: i–♭VI–♭VII, i–♭VII–♭VI–♭VII, i–iv–v, i–♭II, i–♭VI–♭III–♭VII, root drone. A scale map shows which notes to solo with: the whole neck, or boxes 1–5 (the same boxes as the Scale Explorer, in order up the neck). |
| **Scale Explorer** | See section 5.7. |

### 5.10 Games

| Game | How it works |
|---|---|
| 🧭 Note Finder | A note name appears; find it on the fretboard against the clock |
| 🔤 Name That Note | A dot appears; name the note. A wrong answer shows and plays the right note on the dot before the next one |
| 👂 Interval Ear | Hear two notes and name the interval. A wrong answer links to that interval's explanation |
| 🎧 Chord Ear | Power chord, major or minor? |
| 🧠 Theory Quiz | Quick questions on scales, chords and keys |
| 🎤 Play It Back | See a note and play it; the mic listens. An **"I played it"** button covers a quiet unplugged guitar |

Each game's intro has a **"📖 New to this?"** row linking the terms it uses.

**Adaptive fretboard games** (`js/lib/fretmemory.js`). Note Finder and Name That Note remember every answer for each string and note (C on the G string is a different thing to learn from C on the A string), and ask the notes you miss, answer slowly or haven't seen for a while more often, instead of drilling the ones you already know:
- Each note has a score from 0 to 1. A new note starts at 0.3; each answer moves it 40% of the way towards 1 (right and quick: within 3 s in Name That Note, 4 s in Note Finder), 0.6 (right but slow) or 0 (wrong, or in Note Finder any wrong tap first).
- **Known** = 0.8 or more, which takes three quick right answers in a row; one miss drops it back. Slow answers level off at 0.6, so a note only counts as known once you name it instantly. **Shaky** = 0.5–0.8, **weak** = below 0.5.
- How often a note is asked: 2 for a new note, 0.25 + 2.5 × (1 − score) for the rest, plus up to 0.75 more once it hasn't been asked for a couple of weeks. A weak note comes up about five times as often as a known one, and known notes still come up now and then.
- The intro shows **🗺 Your fretboard map**: every note on frets 0–12, coloured green (know it), amber (slow or shaky), red (keep missing it) or grey (not asked yet), with how many of the 42 natural notes are known and the three weakest notes.

### 5.11 Your tabs (songs)

There are three ways to add a song:

1. **Paste a text tab** from Ultimate Guitar or similar sites. The app cleans up the paste and splits it into sections (Intro, Verse, Solo and so on). It also picks up the tempo and tuning if they are written in the tab. The song page shows the tab with **auto-scroll** (adjustable speed) and a font-size control.
2. **Open a Guitar Pro or MusicXML file** (.gp, .gp3–.gp7, .gpx, .musicxml, .mxl). The app shows proper notation and tab with real playback: choose the track, **slow it down**, **loop a section**, and use a count-in. The metronome follows the file's tempo.
3. **Save a link**, for sites such as Songsterr that don't allow downloads. You play along there and track your progress here.

Every song has a status (Wishlist / Learning / Can play). Each section moves through **new → learning → solid → nailed**. A practice timer logs time spent on the song. On Android you can also **Share → Fret Forge** from Chrome to start adding a page.

### 5.12 Progress and motivation

All of this can be switched off with one setting.

- **XP:**

  | Action | XP |
  |---|---|
  | Each practice minute | 10 |
  | Lesson completed | 50 |
  | Tempo record (first time / after that) | 15 / 25 |
  | Daily challenge | 40 |
  | Games | based on score |

- **Levels:** reaching level L needs 50·L·(L−1) XP in total. There are 20 titles, from "Garage Rat" to "Metal God".
- **Streak:** counts consecutive practice days. A **streak freeze** is earned every 7 days, and you can hold up to 2. A freeze covers a missed day automatically.
- **Daily challenge:** one unlocked exercise each day, with a tempo target of your best + 5 BPM, or the starting tempo + 10 if you have no best yet.
- **26 badges**, e.g. Iron Discipline, Fifty Hour Club, Thrash Velocity, Fretboard Cartographer, Golden Ears, Tab Collector and Ambidextrous Discipline.
- **Progress page:**
  - level and streak
  - total practice time and lessons completed
  - a practice calendar heat-map
  - hand balance over the last 7 and 30 days
  - tempo records for each exercise

### 5.13 Settings and data

Settings covers:
- name, default tuning, and guitar sound for the examples (🔥 overdrive or ✨ clean)
- **frets on your guitar** (21, 22 or 24): scale positions are drawn up to this fret (also asked during onboarding)
- **left-handed mirroring**
- streaks/XP/badges on or off
- unlock everything
- keep the screen awake (Wake Lock)

Under data:
- **⬇ Back up** downloads everything (progress and all imported tabs and files) as one JSON file
- **⬆ Restore** loads that file back, e.g. on a new phone
- **Reset** erases everything

---

## 6. Technical design

### 6.1 Stack

- **No build step and no framework.** The app is plain HTML, one CSS file, and native JavaScript ES modules. It runs from any static web server, and there is nothing to compile or install.
- **Hash router** (`js/app.js`): routes map to view modules that load only when first opened, so the first load stays small.
- A tiny DOM helper library (`js/lib/ui.js`):
  - `h()` builds elements
  - `md()` handles **bold**, *italic*, line breaks and `[[term]]` links
  - also: modal, toast, select, seg(mented control), stepper and wake lock
- All diagrams (fretboards, tab, sparklines, heat-map) are **SVG** generated in code. No images are used except the app icons.

### 6.2 Code layout

```
index.html, manifest.webmanifest, sw.js   App shell, install manifest, offline service worker
css/app.css                               All styles (dark theme, mobile-first)
js/app.js                                 Router, header, bottom nav, toasts, share target, term-link handler
js/lib/
  theory.js     Notes, note spelling, intervals, 12 scales, tunings, chords, progressions, fretboard maths
  audio.js      Web Audio synth: plucked guitar, drive/clean tone, clicks, drums, bass, step sequencer
  pitch.js      YIN pitch detection + microphone listener
  tab.js        Built-in tab format: parser, picking directions, SVG renderer, synced player
  texttab.js    Parser for pasted plain-text tabs (sections, staves, chord lines, metadata)
  fretboard.js  SVG fretboard (left-handed mirroring, labels, tap targets)
  fretmemory.js Which notes on the neck you know, so the fretboard games ask the weak ones more
  session.js    Unlock rules, daily session builder, daily challenge, suggested tempo
  store.js      Settings, XP, levels, streaks, practice log, records, badges, songs (localStorage)
  db.js         IndexedDB key/value store for tab text and Guitar Pro files
  backup.js     Export/import everything as one JSON file
  active.js     Keeps the running session alive across screens
  ui.js         DOM helpers and shared widgets
js/content/
  lessons.js    8 units / 46 lessons (as data blocks)
  exercises.js  45 original exercises in the tab format below
  riffs.js      Song Riffs: riff pack format (bands, songs, sections), checks and on-device storage (no songs in the code)
  glossary.js   85 Theory Guide terms (interval pages generated from one table)
  scaleguide.js Per-scale breakdown text: parent scale, sound, uses, licks, drone, jam settings
  badges.js     26 badges and their unlock checks
js/views/       One module per screen (home, session, learn, lesson, theory, practice, exercise,
                tools: tuner/metronome/jam/scales/riffs, tabs, tabadd, song, progress, settings, onboarding)
js/games/       Six games sharing a common intro/score/results frame
vendor/alphatab/  Guitar Pro renderer + player, soundfont and music font (loaded only when needed)
tests/          Node unit tests
tools/build-sw.mjs  Regenerates the offline file list and cache version
docs/SPEC.md    This document
```

### 6.3 Music theory model

- Strings are numbered as in tab: **1 = high e … 6 = low E**. Pitches are MIDI numbers; E standard open strings are 40 45 50 55 59 64.
- **Scales** are stored as semitone formulas, e.g. minor pentatonic = 0 3 5 7 10. Every scale also has interval labels (R, ♭3, 4…).
- **Positions** (the five "boxes" and the 3-notes-per-string shapes) are worked out from the scale and key, not hand-drawn, so they are correct in every key. They are placed in order up the neck from position 1, up to the guitar's top fret (`setTopFret`, from Settings); see 5.7.
- **Note spelling** (`spellNote`) chooses the letter from the scale degree, so the ♭3 of A is C and the ♭5 of A is E♭. It falls back to a simple name when correct spelling would give an awkward note (B♯, F♭ or double sharps and flats).
- `compareScales()` finds what a scale adds, removes or changes compared with its parent scale. This drives the "Same as … except …" sentences and the purple signature notes.

### 6.4 Audio engine

All sound is **synthesised in the browser** with the Web Audio API. There are no audio files apart from the Guitar Pro soundfont.

- **Guitar:** a Karplus-Strong plucked string through an overdrive or clean chain. It supports bends, vibrato, slides, palm-muted and dead notes, and strummed chords.
- **Metronome clicks**, plus **drums** (kick, snare, hi-hat) and **bass** built from oscillators and noise.
- A **look-ahead sequencer** schedules notes slightly in advance on the audio clock, so tempo stays steady even when the screen is busy.
- Audio unlocks on the first tap, as mobile browsers require.

### 6.5 Pitch detection (mic)

- **YIN algorithm** (`pitch.js`), written as a pure function so it can be unit-tested. It detects pitches from 60 to 1400 Hz (below low C up to high frets).
- The mic opens with **echo cancellation, noise suppression and auto-gain all off**, because voice processing destroys a quiet guitar signal.
- A level gate (the **mic sensitivity** slider, default 0.008 RMS) ignores room noise. The default can be lowered for an unplugged guitar.
- Every mic feature has a non-mic fallback: reference tones in the tuner, and "I played it" in Play It Back.

### 6.6 Data storage

**Everything stays on the phone. There is no server, account or tracking.**

| Where | What |
|---|---|
| `localStorage["fretforge.v1"]` | Settings, XP, streak, per-day practice minutes by hand, completed lessons, exercise records and tempo history, game scores, how well you know each note on each string (`fretNotes`), badges, the song list with section status, session history, completed challenges |
| IndexedDB | Large items: pasted tab text and Guitar Pro file bytes |
| Backup JSON | Both of the above in one file (binary files encoded as base64) |

### 6.7 Offline support and updates

- `sw.js` **precaches** every app file. The list and a content-hash version are generated by `node tools/build-sw.mjs`.
- App files are served **cache-first**, so the app opens instantly and works offline. Page loads try the network first and fall back to the cached shell.
- The alphaTab files (about 3 MB) are cached the first time a Guitar Pro file is opened, not on install.
- **Updates:** a push changes the version hash. The next time the app is opened online it installs the new version and shows "Fret Forge was updated".

### 6.8 Guitar Pro support (alphaTab)

- [alphaTab](https://alphatab.net) 1.9 (MPL-2.0) renders notation and tab and plays it with the Sonivox soundfont.
- It loads only when a Guitar Pro file is opened.
- The app adds track selection, section looping, speed control, count-in, and tempo sync with the app's metronome.
- The **"♪ alphaTab.net" attribution** that alphaTab draws on longer scores is kept visible, as its licence requires.

### 6.9 Built-in tab format

The built-in exercises use a compact text format, documented in the README:
- Bars are separated by `|` and steps by spaces. A step is `string:fret`.
- `-` is a rest, `_` holds the previous note, `+` joins strings into a chord, and `x` is a dead note.
- Modifiers: `m` palm mute, `h`/`p` hammer-on/pull-off, `s` slide, `~` vibrato, `>` accent, `b`/`b1` full/half bend.

The parser also works out **alternate-picking directions** automatically.

### 6.10 Android integration

- **Install** from Chrome's menu (*Add to Home screen* / *Install app*). The app runs in standalone mode with its own icon, including a maskable one.
- **Shortcuts:** long-press the icon for Start session, Tuner or My tabs.
- **Share target:** Chrome's *Share → Fret Forge* sends the page's title, text and URL to the add-tab screen.
- **Screen wake lock** while practising.

---

## 7. Content summary

| Content | Amount |
|---|---|
| Units / lessons | 8 / 46 |
| Original exercises and riffs | 45 |
| Theory Guide terms | 85 (in 7 groups) |
| Scales (each fully broken down) | 12 |
| Tunings | 6 |
| Jam grooves / progressions | 7 / 6 |
| Games | 6 |
| Badges / level titles | 26 / 20 |

---

## 8. Copyright and privacy

- **No copyrighted songs or tabs are in the repository.** Every riff, exercise and lick was written for this app. Band names only describe a style (e.g. "a Metallica-style gallop").
- **Riff packs stay on the phone.** Song Riffs shows parts of real songs only from a riff pack the player loads; like imported tabs, it is stored only in that phone's browser and never uploaded or committed. Each riff in a pack links the tab it was transcribed from.
- The player's imported tabs are personal copies. They are stored **only in that phone's browser** and are never uploaded or committed.
- Third-party code and assets are used under their licences, listed in the README credits: alphaTab (MPL-2.0), the Sonivox soundfont (Apache-2.0), and the Bravura and Oswald fonts (SIL OFL 1.1).
- The app makes **no network calls** after loading, apart from links the player chooses to open.

---

## 9. Testing and quality

### 9.1 Unit tests

Run with `npm test`, which is `node --test tests/*.test.mjs`. There are 41 tests, all passing (one is skipped unless a real riff pack is named). Tests 1–27 are in `tests/core.test.mjs`:

1. Fretboard maths in standard tuning
2. A minor pentatonic box 1 sits at the 5th fret
3. The tab parser handles chords, ties, rests and modifiers
4. Alternate picking follows constant motion
5. Every built-in exercise parses to whole bars
6. Lessons only refer to exercises that exist
7. YIN detects the open A string (a synthetic tone)
8. Pasted text tabs are split into sections
9. Every session length adds up exactly to the minutes chosen
10. Every `[[term]]` link in lessons, glossary and scale guides points at a real glossary entry, with no duplicates
11. Every scale has a complete guide with a valid parent
12. Scale comparisons and note spelling (e.g. A's ♭5 is E♭; Phrygian = minor with ♭2)
13. A natural minor box 1 is the pentatonic box plus the 2 and ♭6
14. A blues box 1 puts the ♭5 on the A and G strings
15. Box shapes only contain notes of the scale
16. Every scale drill in every key and position is valid tab on the neck
17. Generated warm-ups parse and vary
18. A minor pentatonic boxes climb the neck in order: frets 5, 7, 9, 12, 14
19. Neighbouring pentatonic boxes share an edge (top of box N = bottom of box N+1 on every string, and box 5 → box 1 an octave up) in every key
20. Positions go up the neck in order in every key for 21, 22 and 24 frets; only positions past the top fret drop an octave; with 24 frets no box drops
21. Every position has each scale note exactly once, in string order, with no big stretches
22. Blues and natural minor boxes match the published guitarscale.org shapes
23. A harmonic minor uses Guitar World's 5th- and 7th-position fingerings
24. The improv step slides into a neighbouring box that is actually on the neck
25. The player can loop just some bars, and a held note stops at the end of the loop
26. The fretboard games remember each note: three quick right answers make it known, a miss knocks it back, slow answers never count as known, weak notes are asked more than new ones and new more than known, and notes not asked for weeks come back up
27. The daily session brings in Song Riffs parts: the start of an easy song first, then the next part of it, started parts longest-waiting first, parts at their goal tempo left for later, no part that needs retuning; song time every other day, every day in the 60-minute slot, split between the riff pack and your own tabs, and the plan still fills the time

Tests 28–41 are in `tests/content.test.mjs`. They check the facts the teaching content states, using the app's own fretboard maths:

28. Every hand-written diagram dot is labelled with the note or interval really at that string and fret, and only roots are red
29. Every lesson quiz has one valid answer, distinct options and an explanation (no option is another name for the answer)
30. Box captions give the frets the diagram draws, and match the Scale Explorer's boxes
31. Stated root strings and landmark frets (e.g. "C at 8 on the low E string") are right
32. Interval and scale-formula tables match the fret counts
33. Roman numeral tables name the right chords in A and E minor
34. Chords are spelled by letter (F minor = F A♭ C, not F G♯ C)
35. Theory Quiz questions have exactly one right answer
36. Exercises use the notes their tips say (scales, twin-lead 3rds, arpeggio chords, the moving 3rd)
37. Economy picking only repeats a stroke when it sweeps onto the next string
38. The outside/inside picking exercise matches Guitar World's definition
39. The Jam Room only says the scale fits every chord when it does
40. Riff packs: a good pack passes and every kind of mistake is caught
41. The riff pack named by `FF_RIFF_PACK` passes every check (skipped otherwise)

### 9.2 Browser tests

Playwright scripts drove the real app in Chromium at phone size (390 × 844) and took screenshots for review:
- **Full tour:** onboarding, every main screen, a session, exercises, every game, the tools, adding a pasted tab and a saved link, plus Progress and Settings.
- **Guitar Pro:** importing a generated .gp file, rendering, playback, track and section selects, tempo sync, the attribution check, and reload.
- **Offline:** the app loads and works with the network turned off after the first visit.
- **Theory tour:**
  - all 85 term pages render
  - all 12 scale breakdowns render with the right number of table rows, parent comparison and purple notes
  - pop-ups chain without stacking and close when you change screen
  - search works (`b3`, `palm`, `phryg`)

Every run finished with **no console errors**.

### 9.3 Bugs found and fixed during testing

- A 60-minute session for a beginner only added up to 52 minutes. Sessions now repeat an exercise or extend a block so they always fill the chosen time.
- Fretboards inside games were drawn too small on a phone. The fret width now adapts to the screen.
- The song metronome ignored the tempo in Guitar Pro files. It now syncs to the file.
- Scale comparisons named the ♭5 of A as D♯. Letter-based spelling now names it E♭.
- Every game's intro showed the word "null" until that game had been played once, and Play It Back's prompt read "Play C null" with *Note only* chosen (`Element.append` prints a null). Fixed.
- "Tap any note to hear it" was in this specification but had never been built. The tab now plays the note or chord you tap.
- The speed trainer added 2 BPM every loop whatever the loop's length, so a one-bar core move sped up every couple of seconds. It now goes up every 4 bars played.
- Note Finder scored twice if the right note was tapped twice quickly.
- **Content audit** (every theory claim in lessons, Theory Guide, scale guides, exercise tips, the Theory Quiz and the Jam Room, checked with the theory code and against Guitar World, MusicRadar and other teaching sources). Fixed:
  - Errors: the power-chord muting tip (the index fingertip mutes the low E, not the A string); "count letter names, so C is the 3rd of A" next to "a 3 is 4 frets" (C is the ♭3; the plain 3 is C♯); "D string = A string shape + octave shape" (it's the low E string's); a quiz option "E♯ / F♯" for the note above E (E♯ *is* F); "Twinkle twinkle *little*" for the 5th (the 5th is the jump to the second "twinkle"); the Economy Picking Run's ⊓/V marks on the way down (two upstrokes in a row on one string); 3nps "gives every string the same picking pattern" (with alternate picking it alternates down-up-down, up-down-up); the Theory Quiz spelling minor and diminished chords with sharps (F minor as F G♯ C); the Jam Room saying the scale fits every chord in the i – ♭II loop.
  - Overstatements made precise: "metal, hard rock and punk are overwhelmingly minor" (metal mostly is; hard rock and punk use both), "pedal points are nearly always the open low string", "Dorian = classic hard rock" (classic rock, funk, Latin rock), "no wrong notes" in the pentatonic, the distortion explanation, "beats come in groups of four", the 4th being "the same fret on the next string" (not from G to B), the fret-dot list, and diagrams that drew non-root notes in the root's red.

### 9.4 Not yet tested

- On a **real Android phone**: everything so far was tested in a phone-sized desktop Chromium.
- The **microphone with an unplugged electric guitar**. YIN was tested with synthetic tones. Real-world accuracy depends on the phone's mic and how hard the strings are picked.

---

## 10. Build, deploy and maintenance

```bash
npm start                 # python3 -m http.server 8000 → http://localhost:8000
npm test                  # unit tests
node tools/build-sw.mjs   # after changing any app file: refresh the offline file list + version
```

**Deploy:** commit and push to `main`. GitHub Pages republishes within a minute or two, and installed copies update the next time they are opened online.

**To add content:**
- **Lesson:** add an object to `LESSONS` in `js/content/lessons.js` using the block types in section 5.5. Wrap theory words in `[[term-id]]`.
- **Exercise:** add an entry to `js/content/exercises.js` in the tab format.
- **Theory term:** add an entry to `TERMS` in `js/content/glossary.js`.
- **Scale:** add its formula to `SCALES` in `js/lib/theory.js` and a guide to `js/content/scaleguide.js`.
- Run the tests (they catch broken term links, incomplete scale guides, mislabelled diagram dots, quizzes without one valid answer and wrong box captions), then rebuild the service worker.

---

## 11. Project history

| Commit | Phase |
|---|---|
| `2b70887` | **Version 1:** core engine, curriculum, all screens, tools, games, tabs library, PWA shell and tests |
| `6a76cb6` | **Theory phase:** Theory Guide (85 terms), tappable terms everywhere, the Theory from Zero unit, full breakdowns for all 12 scales, correct note spelling, more tests |
| — | **This specification** added at `docs/SPEC.md` |
| — | **Scales & variety:** box positions for every scale (blues and 7-note scales built on the pentatonic box), scale drills and an improvisation workout in the Scale Explorer, rotating warm-ups and scale workouts in the daily session, Shuffle, and tabs/fretboards that fit phone screens without sideways scrolling |
| — | **Box order:** scale boxes and 3nps positions climb the neck in order and match published charts |
| — | **Content audit:** every theory claim checked and corrected where wrong or overstated (section 9.3), with content tests |
| — | **Song Riffs:** a standalone section for parts of real songs by the player's favourite bands (intro, verse, chorus, solo...), with band profiles, filters by band, technique and level, core moves, harmony parts and source credits. The songs load from a riff pack kept on the phone (section 5.7a). Fixed the confirm dialog, which answered "no" even when OK was pressed |
| — | **Practice that targets what you can't play yet:** ✂ Bars loops just the bars you choose in any exercise or song part; tap a note in the tab to hear it; the speed trainer goes up per 4 bars rather than per loop; Note Finder and Name That Note ask the notes you miss or answer slowly more often, with a fretboard map of what you know, and Name That Note shows the right answer after a miss. Fixed "null" on the game intros |
| — | **Song Riffs in the daily session:** song time brings in a riff pack part (started parts first, then the next part of a song, no retuning mid-session), shared with your own tabs. Tempo buttons gain ±20 |

---

## 12. Known limitations and ideas for later

**Limitations**
- Mic detection is single-note only; it can't judge chords or rhythm accuracy.
- Text-tab playback isn't possible, because pasted ASCII tabs don't contain reliable timing. Only Guitar Pro and MusicXML files play back.
- Data lives in one browser on one phone. Moving it needs a manual backup and restore, and clearing Chrome's site data deletes it.
- GitHub Pages needs the repository to be public. That's fine because it holds no personal tabs or riff packs.

**Ideas**
- Rhythm-accuracy scoring by detecting note onsets through the mic.
- Ear-training for whole riffs: hear a short phrase and play it back.
- Optional cloud sync of the backup file (e.g. to Google Drive).
- More units: odd time signatures, drop-tuning riffing, harmonic minor arpeggios, songwriting basics.
