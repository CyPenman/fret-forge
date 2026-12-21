// The learning path. Lessons are short: a little explanation, a diagram or a sound, then you play.
// Block types: p, list, tip, scale, window, shape, ex, link, quiz, table, play
// Any [[term]] in text links to its plain-English explanation in the Theory Guide (js/content/glossary.js).

export const UNITS = [
  { id: 'u1', icon: '🎸', title: 'Back in the Saddle', desc: 'Wake your hands up: warm-ups, power chords, palm muting, downpicking and alternate picking.', requires: null },
  { id: 'u0', icon: '📖', title: 'Theory from Zero', desc: 'What a root, an interval, a scale and a key actually are — in plain English, with sounds. Open from day one.', requires: null },
  { id: 'u2', icon: '🤘', title: 'Riff Workshop', desc: 'Gallops, pedal points, punk drive, stoner fuzz, metalcore chugs and tremolo picking.', requires: 'u1' },
  { id: 'u3', icon: '🧭', title: 'Fretboard Foundations', desc: 'The musical alphabet, notes on every string, octaves and interval shapes.', requires: 'u1' },
  { id: 'u4', icon: '🔥', title: 'Pentatonic Power', desc: 'All five boxes, bends, vibrato, legato, the blue note and your first solo.', requires: 'u3' },
  { id: 'u5', icon: '💀', title: 'Minor Key Metal', desc: 'Natural & harmonic minor, Phrygian darkness, sequences and twin-guitar harmonies.', requires: 'u4' },
  { id: 'u6', icon: '⚡', title: 'Speed & Precision', desc: 'String crossing, 3-note-per-string runs, legato, string skipping, economy and sweep picking.', requires: 'u2' },
  { id: 'u7', icon: '🧠', title: 'Theory That Makes Sense', desc: 'Chords from scales, keys, progressions, why riffs work, and modes for metal.', requires: 'u3' },
];

const PC_E5 = [[6, 0, 'R', 'root'], [5, 2, '5'], [4, 2, 'R', 'root']];
const A5 = [45, 52, 57];
const F5 = [41, 48, 53];
const G5 = [43, 50, 55];

const INTERVAL_TABLE = {
  t: 'table', head: ['Frets', 'Label', 'Name', 'Sounds'],
  rows: [
    ['0', '[[root|R]]', 'Root', 'Home'],
    ['1', '[[minor-2nd|♭2]]', 'Minor 2nd', 'Tense rub — heavy riffs'],
    ['2', '[[major-2nd|2]]', 'Major 2nd', 'Neutral step'],
    ['3', '[[minor-3rd|♭3]]', 'Minor 3rd', 'Dark — makes things minor'],
    ['4', '[[major-3rd|3]]', 'Major 3rd', 'Bright — makes things major'],
    ['5', '[[perfect-4th|4]]', 'Perfect 4th', 'Strong, open'],
    ['6', '[[tritone|♭5]]', 'Tritone', 'Evil, unstable'],
    ['7', '[[perfect-5th|5]]', 'Perfect 5th', 'Powerful — power chords'],
    ['8', '[[minor-6th|♭6]]', 'Minor 6th', 'Dark, dramatic'],
    ['9', '[[major-6th|6]]', 'Major 6th', 'Sweet, bright'],
    ['10', '[[minor-7th|♭7]]', 'Minor 7th', 'Bluesy, rock'],
    ['11', '[[major-7th|7]]', 'Major 7th', 'Dreamy, pulls to the root'],
    ['12', '[[octave|R]]', 'Octave', 'Same note, higher'],
  ],
};

export const LESSONS = [
  // ================= UNIT 1 =================
  {
    id: 'l1-1', unit: 'u1', title: 'Tune Up & Warm Up',
    summary: 'Get in tune, then wake up both hands with chromatic warm-ups.',
    blocks: [
      { t: 'p', text: 'Welcome back. Your hands remember more than you think — but tendons and calluses need a few weeks to catch up. **Little and often** beats long, painful sessions.' },
      { t: 'link', to: '#/tool/tuner', icon: '🎚', label: 'Open the tuner' },
      { t: 'p', text: 'An unplugged electric is quiet, so hold the phone close to the guitar body in a quiet room — or tap a string button to hear a reference tone and tune by ear. Not sure which string is which? See [[string-names]].' },
      { t: 'p', text: 'Every session starts with a warm-up. The **[[chromatic]] crawl** plays four frets in a row with one finger per fret (index on 5, middle on 6, ring on 7, pinky on 8) and strict [[alternate-picking|alternate picking]] (down, up, down, up). It wakes up *both* hands at once.' },
      { t: 'ex', id: 'chromatic-1234' },
      { t: 'p', text: 'The **spider walk** changes the finger order to 1-3-2-4. It feels clumsy at first — that is the point. It builds finger independence.' },
      { t: 'ex', id: 'spider-walk' },
      { t: 'tip', text: 'Log the fastest [[bpm|tempo]] you can play *cleanly* (every note clear, perfectly in time). Fast and sloppy doesn\'t count. New to reading the tab above? See [[tab|how to read tab]].' },
    ],
  },
  {
    id: 'l1-2', unit: 'u1', title: 'Power Chords Revisited',
    summary: 'The engine of rock and metal: root + fifth (+ octave).',
    blocks: [
      { t: 'p', text: 'A **[[power-chord|power chord]]** is just two notes: the **[[root]]** — the home note the chord is named after — and the **[[perfect-5th|5th]]**, 7 frets above it. Usually the root is doubled an [[octave]] up too.' },
      { t: 'p', text: 'It has no **3rd** — the note that makes a chord sound happy ([[major]]) or sad ([[minor]]) — so it sounds huge and clean even with tons of distortion, and fits under any riff.' },
      { t: 'shape', from: 0, to: 5, notes: PC_E5, caption: 'E5 — open power chord. The red dots (R) are the root, E; the other dot is the 5th, B.' },
      { t: 'shape', from: 1, to: 9, notes: [[6, 5, 'R', 'root'], [5, 7, '5'], [4, 7, 'R', 'root']], caption: 'A5 — movable shape. The note under your index finger (the root) names the chord.' },
      { t: 'shape', from: 1, to: 9, notes: [[5, 3, 'R', 'root'], [4, 5, '5'], [3, 5, 'R', 'root']], caption: 'C5 — the same shape with its root on the A string.' },
      { t: 'play', items: [{ label: '▶ E5', seq: [[40, 47, 52]], drive: true }, { label: '▶ A5', seq: [A5], drive: true }, { label: '▶ C5', seq: [[48, 55, 60]], drive: true }] },
      { t: 'list', items: ['Index finger on the root, ring finger on the 5th, pinky on the octave.', 'Mute the strings you aren\'t playing: the underside of your fingers rests lightly on the higher strings, and when the root is on the A string, the tip of your index finger touches the low E string so it can\'t ring.', 'Shift the whole hand as one unit.'] },
      { t: 'ex', id: 'power-shifter' },
      { t: 'quiz', q: 'Why do power chords sound so good with distortion?', options: ['They use more strings', 'They have no 3rd, so there\'s less harmonic "mud"', 'They are always played on the low E string'], answer: 1, explain: 'Distortion adds extra tones made from combinations of the notes you play. With just a root and 5th, those extra tones line up with the root, so the chord stays clear. Add a major or minor 3rd and they clash, so full chords turn to mud.' },
    ],
  },
  {
    id: 'l1-3', unit: 'u1', title: 'Palm Muting & the Chug',
    summary: 'The sound of metal rhythm guitar.',
    blocks: [
      { t: 'p', text: '**[[palm-mute|Palm muting]]** means resting the fleshy edge of your picking hand on the strings, right where they leave the bridge saddles. It turns a ringing note into a tight, percussive **chug**. In tab it\'s marked **P.M.** with a dashed line over the notes.' },
      { t: 'list', items: ['Too far towards the neck → a dead "thud" with no pitch.', 'Too far back on the bridge → no muting at all.', 'Just right → tight, punchy, still has pitch.'] },
      { t: 'p', text: 'The magic is the **contrast**: chug the muted open E, then lift your palm so the [[accent|accented]] (>) power chords ring out.' },
      { t: 'ex', id: 'chug-builder' },
      { t: 'tip', text: 'Your phone can hear an unplugged electric best if you hold it close to the body. Chugs are quiet unplugged — that\'s normal.' },
    ],
  },
  {
    id: 'l1-4', unit: 'u1', title: 'Downpicking Stamina',
    summary: 'Fast, relentless downstrokes — the thrash signature.',
    blocks: [
      { t: 'p', text: 'Many classic thrash riffs are played with **[[downpicking|downstrokes only]]** (every ⊓, no V), even at high speeds. Downstrokes sound heavier and more even than alternate picking — but they need stamina.' },
      { t: 'list', items: ['Motion comes mostly from the wrist, with a little forearm.', 'Keep the pick movement small: just clear the string, then come back up *above* it.', 'Breathe. Drop your shoulders. Tension kills speed.'] },
      { t: 'ex', id: 'downstroke-endurance' },
      { t: 'p', text: 'Use the **speed trainer**: set a start tempo ([[bpm|BPM]]) you can manage and let the app raise it a few BPM every few bars.' },
      { t: 'link', to: '#/tool/metronome', icon: '⏱', label: 'Open the speed trainer' },
    ],
  },
  {
    id: 'l1-5', unit: 'u1', title: 'Alternate Picking Basics',
    summary: 'Down-up-down-up: the foundation of speed.',
    blocks: [
      { t: 'p', text: '**[[alternate-picking|Alternate picking]]** means strictly alternating down and up strokes. The pick sounds a note on the way back up as well as on the way down, so each down-and-up movement plays two notes instead of one. It is the basis of almost every fast lead and tremolo part.' },
      { t: 'p', text: 'Start on one string so your fretting hand barely moves and the picking hand gets all your attention. Above the tab, **⊓** means downstroke and **V** means upstroke ([[pick-strokes|more]]).' },
      { t: 'ex', id: 'string-shuttle' },
      { t: 'ex', id: 'pick-wakeup' },
      { t: 'tip', text: 'Your picking hand should keep moving in time even through [[rest|rests]] — like a drummer keeping the hi-hat going.' },
    ],
  },

  // ================= UNIT 0: THEORY FROM ZERO =================
  {
    id: 'l0-1', unit: 'u0', title: 'Notes & Frets: The Musical Alphabet',
    summary: '12 notes, sharps & flats, and how to name any fret.',
    blocks: [
      { t: 'p', text: 'This unit explains the handful of ideas behind everything else in Fret Forge — no reading music, no maths. Every lesson has sounds to tap, and any word with a dotted underline opens an explanation.' },
      { t: 'p', text: 'Music only has **12 notes**. Every riff and solo ever played uses the same 12, repeating higher and lower.' },
      { t: 'p', text: 'Seven of them are named with letters: **A B C D E F G** (the [[natural|natural notes]]). The other five sit in between and borrow a neighbour\'s name with a [[sharp]] (♯ = one fret higher) or a [[flat]] (♭ = one fret lower). So **A♯ and B♭ are the same note** with two names.' },
      { t: 'p', text: 'On the guitar, **every fret moves you one note along** — that distance is called a [[half-step|half step]]. Here\'s the whole low E string:' },
      { t: 'shape', from: 0, to: 12, notes: [[6, 0, 'E', 'target'], [6, 1, 'F'], [6, 2, 'F♯'], [6, 3, 'G'], [6, 4, 'G♯'], [6, 5, 'A'], [6, 6, 'A♯'], [6, 7, 'B'], [6, 8, 'C'], [6, 9, 'C♯'], [6, 10, 'D'], [6, 11, 'D♯'], [6, 12, 'E', 'target']], caption: 'All 12 notes on the low E string, then E again at fret 12.' },
      { t: 'play', items: [{ label: '▶ Play the whole string, fret by fret', seq: [40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52], gap: 0.28 }] },
      { t: 'p', text: 'Spot the pattern: most letters have a sharp/flat between them, but **B–C** and **E–F** don\'t — they\'re only one fret apart. And after 12 frets you\'re back to E, just higher: an [[octave]]. That\'s why the 12th fret has the double dot.' },
      { t: 'tip', text: 'Name any fret by counting up from the open string. A string, 3rd fret: A → A♯ → B → **C**.' },
      { t: 'quiz', q: 'What note is on the 2nd fret of the low E string?', options: ['F', 'F♯ (also called G♭)', 'G'], answer: 1, explain: 'Count up from E: open = E, 1st fret = F, 2nd fret = F♯/G♭.' },
      { t: 'quiz', q: 'Which two pairs of letters have no note between them?', options: ['A–B and D–E', 'B–C and E–F', 'C–D and G–A'], answer: 1, explain: 'B–C and E–F are only one fret apart. Every other neighbouring pair has a sharp/flat in between.' },
      { t: 'link', to: '#/game/name-note', icon: '🔤', label: 'Practise: Name That Note' },
    ],
  },
  {
    id: 'l0-2', unit: 'u0', title: 'The Root: Home Base',
    summary: 'The most important word in theory — and the red dots in every diagram.',
    blocks: [
      { t: 'p', text: 'If you learn one word of theory, make it **[[root]]**. The root is the **home note**: the note a chord, a scale or a whole song is built on and named after.' },
      { t: 'list', items: ['**A5** power chord → the root is **A**.', '**E minor pentatonic** scale → the root is **E**.', 'A song **in D minor** → D is home; the riffs keep landing back on D.'] },
      { t: 'p', text: 'Why "home"? Because music sounds **finished** when it lands on the root, and **unfinished** when it stops anywhere else. Listen — the same phrase with two endings:' },
      { t: 'play', items: [{ label: '▶ Ends on the root — sounds done', seq: [45, 48, 50, 52, 50, 48, 45], gap: 0.3 }, { label: '▶ Ends elsewhere — left hanging', seq: [45, 48, 50, 52, 50, 48, 50], gap: 0.3 }] },
      { t: 'p', text: 'In Fret Forge\'s diagrams, **the root is the red dot**. When the dots show intervals it\'s marked **R**; when they show note names it shows its letter. Here\'s a power chord:' },
      { t: 'shape', from: 1, to: 9, notes: [[6, 5, 'R', 'root'], [5, 7, '5'], [4, 7, 'R', 'root']], caption: 'A5 power chord. Both red dots are A — the root, twice (an octave apart). The other dot is the 5th.' },
      { t: 'p', text: 'And a scale. Every red dot is an A — start and finish your licks on them and they\'ll sound resolved:' },
      { t: 'window', key: 'A', scale: 'minorPent', from: 4, to: 8, label: 'interval', caption: 'A minor pentatonic around the 5th fret.' },
      { t: 'p', text: '**How to find the root:**' },
      { t: 'list', items: ['Of a **power chord**: the lowest note — under your index finger.', 'Of a **scale**: it\'s in the name (**A** minor pentatonic).', 'Of a **riff or song**: the note it keeps coming back to and ends on. Hum the note that would make it sound finished.'] },
      { t: 'quiz', q: 'In a G5 power chord, which note is the root?', options: ['G', 'D', 'Whichever note is highest'], answer: 0, explain: 'Chords are named after their root: G. (D is its 5th.)' },
      { t: 'quiz', q: 'A riff keeps returning to the open low E and ends on it. What\'s its root?', options: ['E', 'It depends on the tempo', 'The highest note in the riff'], answer: 0, explain: 'The note a riff keeps coming home to is its root.' },
    ],
  },
  {
    id: 'l0-3', unit: 'u0', title: 'Intervals: What the Numbers Mean',
    summary: 'Why the dots say R, ♭3, 4, 5, ♭7 — distance from the root, in frets.',
    blocks: [
      { t: 'p', text: 'An [[interval]] is the **distance between two notes**, and on guitar you measure it in **frets**. Every dot that isn\'t the root has a label like ♭3 or 5. That label is its interval: **how far that note is from the root**.' },
      { t: 'p', text: 'Here are all of them. Tap a label for a full explanation with sounds:' },
      INTERVAL_TABLE,
      { t: 'shape', from: 3, to: 10, notes: [[6, 5, 'R', 'root'], [6, 8, '♭3'], [5, 4, '3'], [5, 5, '4'], [5, 6, '♭5'], [5, 7, '5'], [4, 7, 'R', 'root']], caption: 'The same intervals as shapes, from an A root on the 5th fret.' },
      { t: 'p', text: '**Where do the numbers come from?** Count letter names up from the root. From A: A(1) B(2) C(3) D(4) E(5) F(6) G(7). So E is "the 5th" of A, and any kind of C (C or C♯) is a 3rd of A. A plain number means the note from the root\'s [[major]] scale (from A: A B C♯ D E F♯ G♯). A **♭** in front means **one fret lower** than that: the 3 of A is C♯, 4 frets up; the ♭3 is C, 3 frets up.' },
      { t: 'play', items: [{ label: '▶ ♭3 — 3 frets (dark)', seq: [45, 48], gap: 0.6 }, { label: '▶ 3 — 4 frets (bright)', seq: [45, 49], gap: 0.6 }, { label: '▶ 5 — 7 frets (strong)', seq: [45, 52], gap: 0.6 }, { label: '▶ ♭5 — 6 frets (evil)', seq: [45, 51], gap: 0.6 }] },
      { t: 'p', text: '**The five to know first** — they make up the minor pentatonic, the main rock scale:' },
      { t: 'list', items: ['**R** — the root. Home.', '**♭3** — 3 frets. Makes things minor (dark).', '**4** — 5 frets. Strong; on the next string up it\'s the same fret (one fret higher when you cross from the G string to the B string).', '**5** — 7 frets. The second note of a power chord.', '**♭7** — 10 frets. Bluesy rock flavour.'] },
      { t: 'quiz', q: 'A dot is labelled ♭3. How many frets above the root is it?', options: ['3', '4', '5'], answer: 0, explain: '♭3 = minor 3rd = 3 frets. A plain 3 (major 3rd) would be 4.' },
      { t: 'quiz', q: 'Which interval is the second note of a power chord?', options: ['♭3', '5', '♭7'], answer: 1, explain: 'The 5th — 7 frets above the root. On the next string that\'s just 2 frets up, exactly where your ring finger goes.' },
      { t: 'link', to: '#/game/interval-ear', icon: '👂', label: 'Practise: Interval Ear' },
    ],
  },
  {
    id: 'l0-4', unit: 'u0', title: 'Scales: A Menu of Notes',
    summary: 'What a scale is, how it\'s built from a formula, and why we learn boxes.',
    blocks: [
      { t: 'p', text: 'A [[scale]] is a **set of notes chosen from the 12** — a menu of notes that sound good together. Every scale has a [[root]] and a [[formula]]: the list of intervals to use.' },
      { t: 'p', text: '**Let\'s build A minor pentatonic**, the most important scale in rock. Formula: **R ♭3 4 5 ♭7**. Start on A (low E string, 5th fret) and count up:' },
      { t: 'list', items: ['**R** = A, fret 5 — the root.', '**♭3** = 3 frets up → C, fret 8.', '**4** = 5 frets up → D, fret 10.', '**5** = 7 frets up → E, fret 12.', '**♭7** = 10 frets up → G, fret 15.', '12 frets up → A again, an [[octave]] higher (fret 17).'] },
      { t: 'shape', from: 4, to: 17, notes: [[6, 5, 'R', 'root'], [6, 8, '♭3'], [6, 10, '4'], [6, 12, '5'], [6, 15, '♭7'], [6, 17, 'R', 'root']], caption: 'A minor pentatonic along one string: A C D E G A.' },
      { t: 'play', items: [{ label: '▶ Hear it', seq: [45, 48, 50, 52, 55, 57, 55, 52, 50, 48, 45], gap: 0.28 }] },
      { t: 'p', text: 'Playing along one string means big jumps, so guitarists fold the same notes into a [[box]] that fits under the hand across all six strings:' },
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 0, nps: 2, minFret: 5, label: 'interval', caption: 'A minor pentatonic, Box 1 — the same five notes (A C D E G) in several octaves.' },
      { t: 'tip', text: 'Keep the formula, change the root, and you have the same scale in a new [[key]]. Box 1 starting at the 3rd fret is G minor pentatonic; at the 12th fret (or open strings) it\'s E minor pentatonic.' },
      { t: 'p', text: '**[[pentatonic|Pentatonic]]** means five notes. Other scales use seven: natural minor adds the 2 and ♭6 for more colour. The Scale Explorer breaks every scale down like this — note by note, with sounds.' },
      { t: 'link', to: '#/tool/scales?key=A&scale=minorPent', icon: '🗺', label: 'Open the Scale Explorer' },
      { t: 'quiz', q: 'What\'s the formula of the minor pentatonic?', options: ['R 2 3 5 6', 'R ♭3 4 5 ♭7', 'R ♭2 ♭3 5'], answer: 1, explain: 'Root, minor 3rd, 4th, 5th, minor 7th. (R 2 3 5 6 is the major pentatonic.)' },
      { t: 'quiz', q: 'You slide the Box 1 shape so its root is on the 7th fret of the low E string. Which scale is it now?', options: ['B minor pentatonic', 'A minor pentatonic', 'E minor pentatonic'], answer: 0, explain: 'Low E string, 7th fret = B. Same shape, new root → B minor pentatonic.' },
    ],
  },
  {
    id: 'l0-5', unit: 'u0', title: 'Major vs Minor: Bright & Dark',
    summary: 'One fret decides the mood — the 3rd.',
    blocks: [
      { t: 'p', text: 'Why does some music sound happy and some dark? Mostly because of one note: the **3rd**.' },
      { t: 'list', items: ['A [[major-3rd|major 3rd]] (4 frets above the root) → **[[major]]**: bright, happy, triumphant.', 'A [[minor-3rd|minor 3rd]] (3 frets above the root) → **[[minor]]**: dark, sad, aggressive.'] },
      { t: 'shape', from: 3, to: 10, notes: [[6, 5, 'R', 'root'], [6, 8, '♭3', 'blue'], [6, 9, '3', 'target']], caption: 'From an A root: C (♭3) sounds minor, C♯ (3) sounds major — just one fret apart.' },
      { t: 'play', items: [{ label: '▶ A minor chord', seq: [[45, 52, 57, 60, 64]] }, { label: '▶ A major chord', seq: [[45, 52, 57, 61, 64]] }, { label: '▶ A–C–E (minor)', seq: [45, 48, 52], gap: 0.35 }, { label: '▶ A–C♯–E (major)', seq: [45, 49, 52], gap: 0.35 }] },
      { t: 'p', text: 'Scales follow the same rule. The natural minor scale has a ♭3 (plus a ♭6 and ♭7); the major scale has a plain 3, the major 3rd (plus a 6 and 7). Most metal is in **minor** keys; hard rock and punk use both major and minor.' },
      { t: 'play', items: [{ label: '▶ A natural minor scale', seq: [45, 47, 48, 50, 52, 53, 55, 57], gap: 0.28 }, { label: '▶ A major scale', seq: [45, 47, 49, 50, 52, 54, 56, 57], gap: 0.28 }] },
      { t: 'p', text: 'And [[power-chord|power chords]]? They\'re only root + 5th — **no 3rd at all** — so they\'re neither major nor minor. That\'s why one power-chord riff can sit under happy or dark melodies.' },
      { t: 'link', to: '#/game/chord-ear', icon: '🎧', label: 'Practise: Chord Ear (power vs major vs minor)' },
      { t: 'quiz', q: 'What makes a chord minor?', options: ['A ♭3 — 3 frets above the root', 'Playing it on the low strings', 'Adding a 5th'], answer: 0, explain: 'The minor 3rd. A major chord has a major 3rd (4 frets) instead.' },
      { t: 'quiz', q: 'Is an E5 power chord major or minor?', options: ['Major', 'Minor', 'Neither — it has no 3rd'], answer: 2, explain: 'Root + 5th only. The missing 3rd is what lets it fit any riff.' },
    ],
  },
  {
    id: 'l0-6', unit: 'u0', title: 'Chords, Keys & Roman Numerals',
    summary: 'What "in E minor" means, and how to read i – ♭VI – ♭VII.',
    blocks: [
      { t: 'p', text: 'A [[chord]] is notes played together. Chord names start with the root: **A** = A major, **Am** = A minor, **A5** = A power chord. (All the symbols: [[chord-names]].)' },
      { t: 'p', text: 'A [[key]] is the scale a song uses, plus its home note. A song **in A minor** uses the notes of A natural minor — A B C D E F G — and A feels like home.' },
      { t: 'p', text: 'Build a chord on each note of that scale and you get the **family of chords** that belong to the key. Musicians number them with [[roman-numerals|Roman numerals]]: **upper case = major chord, lower case = minor chord** (° = [[diminished]]), and ♭ means its root is one fret lower than the same note of the major scale.' },
      {
        t: 'table', head: ['Numeral', 'In A minor', 'In E minor'],
        rows: [['i', 'Am', 'Em'], ['ii°', 'B° ([[diminished]])', 'F♯°'], ['♭III', 'C', 'G'], ['iv', 'Dm', 'Am'], ['v', 'Em', 'Bm'], ['♭VI', 'F', 'C'], ['♭VII', 'G', 'D']],
      },
      { t: 'p', text: 'So the epic-metal [[progression]] **i – ♭VI – ♭VII** means: home chord → the chord on the ♭6 → the chord on the ♭7. In A minor that\'s **Am – F – G**, or as power chords **A5 – F5 – G5**. In E minor it\'s Em – C – D.' },
      { t: 'play', items: [{ label: '▶ i – ♭VI – ♭VII – i in A minor', seq: [A5, F5, G5, A5], gap: 0.8, drive: true }] },
      { t: 'tip', text: 'Numbers work in every key. Learn "i – ♭VI – ♭VII" once and you can play it anywhere — just move the root.' },
      { t: 'link', to: '#/tool/jam?key=A&prog=i-VI-VII&style=metal', icon: '🥁', label: 'Hear it in the Jam Room' },
      { t: 'quiz', q: 'In A minor, which chord is ♭VII?', options: ['G', 'E', 'B'], answer: 0, explain: 'Count to the 7th note of A natural minor: A B C D E F **G**.' },
      { t: 'quiz', q: 'What does a lower-case numeral (like iv) tell you?', options: ['It\'s a minor chord', 'It\'s played quietly', 'It\'s a power chord'], answer: 0, explain: 'Lower case = minor, upper case = major.' },
    ],
  },
  {
    id: 'l0-7', unit: 'u0', title: 'Rhythm & Reading Tab',
    summary: 'Beats, bars, BPM, eighths and sixteenths — and every symbol in the app\'s tab.',
    blocks: [
      { t: 'p', text: '[[tab|Tab]] tells you *where* to play; rhythm tells you *when*. Fret Forge\'s tab shows both.' },
      { t: 'list', items: ['Six lines = six strings. **Top line = high e** (thinnest), bottom line = low E (thickest).', 'Numbers = [[fret|frets]] to press. **0** = [[open-string|open string]].', 'Read left to right. Numbers stacked vertically are played together.'] },
      { t: 'p', text: 'Rhythm is built on the [[beat]] — the pulse you tap your foot to. [[bpm|BPM]] (beats per minute) is how fast it goes. Beats are grouped into [[bar|bars]] (in most rock and metal, four beats to a bar), separated by vertical lines in the tab.' },
      { t: 'p', text: 'Each beat can be split into shorter notes — the [[note-lengths|note lengths]]:' },
      {
        t: 'table', head: ['Name', 'Per beat', 'Count it'],
        rows: [['Quarter note', '1', '1 2 3 4'], ['Eighth note', '2', '1 & 2 & 3 & 4 &'], ['[[triplet|Triplet]]', '3', '1 trip-let 2 trip-let'], ['Sixteenth note', '4', '1 e & a 2 e & a']],
      },
      { t: 'play', items: [{ label: '▶ Quarters', seq: [40, 40, 40, 40], gap: 0.6, drive: true }, { label: '▶ Eighths', seq: [40, 40, 40, 40, 40, 40, 40, 40], gap: 0.3, drive: true }, { label: '▶ Sixteenths', seq: [40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40], gap: 0.15, drive: true }] },
      { t: 'p', text: 'The numbers **under** Fret Forge\'s tab show the [[counting|count]] — **1 + 2 + 3 + 4 +** — so you can see which part of the beat each note falls on. Say it out loud as you play.' },
      { t: 'p', text: 'The symbols **above** and **on** the tab show how to play each note:' },
      { t: 'list', items: ['**⊓** = [[pick-strokes|downstroke]], **V** = upstroke.', '**P.M. - - -** = [[palm-mute|palm mute]].', '**h** = [[hammer-on]], **p** = [[pull-off]], **/** = [[slide]].', '**full** / **½** = [[bend]], **~** = [[vibrato]], **x** = [[dead-note|dead note]], **>** = [[accent]] (play louder).'] },
      { t: 'p', text: 'Try it: find the P.M. line, the ⊓ symbols, the > accents and the count in this exercise, then press ▶ and follow along.' },
      { t: 'ex', id: 'chug-builder' },
      { t: 'quiz', q: 'In tab, which string is the top line?', options: ['The thickest (low E)', 'The thinnest (high e)', 'The G string'], answer: 1, explain: 'Top line = high e. It\'s the opposite of how the strings look when you glance down at the guitar, so it takes a little getting used to.' },
      { t: 'quiz', q: 'How many sixteenth notes fit in one beat?', options: ['2', '3', '4'], answer: 2, explain: 'Four: "1 e & a". Eighths are two per beat, triplets three.' },
    ],
  },

  // ================= UNIT 2 =================
  {
    id: 'l2-1', unit: 'u2', title: 'The Gallop',
    summary: 'Dum da-da, dum da-da — the galloping horse rhythm.',
    blocks: [
      { t: 'p', text: 'The **[[gallop]]** is one [[note-lengths|eighth note]] (a longer note, half a beat) followed by two sixteenths (two short notes, a quarter of a beat each). It powers countless thrash and classic metal riffs.' },
      { t: 'p', text: 'Pick it **Down — Down-Up**. Think of your hand moving in constant sixteenths ([[counting|"1 e & a"]]): it hits on "1", misses on "e", then hits "&" and "a".' },
      { t: 'play', items: [{ label: '▶ Hear the gallop', drive: true, muted: true, seq: [40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40], durs: [0.3, 0.15, 0.15, 0.3, 0.15, 0.15, 0.3, 0.15, 0.15, 0.3, 0.15, 0.15, 0.3] }] },
      { t: 'ex', id: 'gallop-engine' },
      { t: 'tip', text: 'Say it out loud while you play: "GAL-lop-a GAL-lop-a". If the two short notes rush, slow down.' },
    ],
  },
  {
    id: 'l2-2', unit: 'u2', title: 'Pedal-Point Riffs',
    summary: 'Bounce off the open low E while a melody moves above it.',
    blocks: [
      { t: 'p', text: 'A **[[pedal-point|pedal point]]** is a note that keeps repeating while other notes move around it. In metal it is usually the [[root]], very often on the open low string, chugged in between melody notes.' },
      { t: 'p', text: 'This builds picking-hand accuracy (the jump between strings) and fretting-hand speed at the same time.' },
      { t: 'ex', id: 'pedal-point' },
    ],
  },
  {
    id: 'l2-3', unit: 'u2', title: 'Punk Drive',
    summary: 'Fast eighth-note power chords with relentless energy.',
    blocks: [
      { t: 'p', text: 'Melodic punk and hardcore drive songs with straight, fast **[[note-lengths|eighth-note]] downstrokes** (two per beat) on power chords. Simple on paper; hard to keep tight for a whole song.' },
      { t: 'p', text: 'The chords here are E5 – C5 – G5 – D5. In [[roman-numerals|Roman numerals]] that\'s **i – ♭VI – ♭III – ♭VII** in E minor — one of the most common anthem [[progression|progressions]] in rock.' },
      { t: 'ex', id: 'punk-drive' },
      { t: 'tip', text: 'Try palm muting the first two bars and opening up for the last two — instant verse/chorus dynamics.' },
    ],
  },
  {
    id: 'l2-4', unit: 'u2', title: 'Stoner Fuzz Boogie',
    summary: '70s-style blues-rock riffing from the pentatonic scale.',
    blocks: [
      { t: 'p', text: 'Fuzzy, retro hard rock is built from the **[[pentatonic|minor pentatonic]] scale** played low with open strings, often with little bends and a bouncing groove.' },
      { t: 'window', key: 'E', scale: 'minorPent', from: 0, to: 5, label: 'note', caption: 'E minor pentatonic in open position: E G A B D. These five notes are your riff toolkit.' },
      { t: 'ex', id: 'fuzz-boogie' },
      { t: 'tip', text: 'Now make up your own [[riff]] using only those notes, starting and ending on the open E (the root). Seriously — this is how riffs are written.' },
    ],
  },
  {
    id: 'l2-5', unit: 'u2', title: 'Metalcore Chugs & Breakdowns',
    summary: 'Syncopated sixteenth chugs and the power of silence.',
    blocks: [
      { t: 'p', text: 'Breakdowns are about **rhythm and space**. The [[rest|rests]] matter as much as the notes: kill the string instantly with your palm so the gaps are silent. Notes that land between the beats ([[syncopation]]) give the lurching groove.' },
      { t: 'p', text: 'The F5 chord is a [[half-step|half step]] (one fret) above E — the **[[minor-2nd|flat 2nd]]**. That dissonant rub is a cornerstone of heavy riffing.' },
      { t: 'ex', id: 'breakdown-builder' },
      { t: 'tip', text: '[[counting|Count]] the sixteenths: "1 e & a 2 e & a…". Clap the rhythm before you play it.' },
    ],
  },
  {
    id: 'l2-6', unit: 'u2', title: 'Tremolo Picking',
    summary: 'Rapid alternate picking that turns melodies into a wall of sound.',
    blocks: [
      { t: 'p', text: '**[[tremolo-picking|Tremolo picking]]** repeats each note with fast alternate picking. The challenge is keeping the picking even while the fretting hand changes notes exactly on the beat.' },
      { t: 'ex', id: 'tremolo-storm' },
      { t: 'list', items: ['Hold the pick lightly, with only a little tip showing.', 'Motion from the wrist; keep the forearm relaxed.', 'Practise in short bursts — 20–30 seconds — then rest.'] },
    ],
  },

  // ================= UNIT 3 =================
  {
    id: 'l3-1', unit: 'u3', title: 'The Musical Alphabet',
    summary: '12 notes, and why there\'s nothing between B–C and E–F.',
    blocks: [
      { t: 'p', text: 'Western music has **12 notes** (the [[musical-alphabet]]). Seven are "natural" notes: **A B C D E F G**. The other five are [[sharp|sharps]] (♯, one fret up) or [[flat|flats]] (♭, one fret down) — so A♯ and B♭ are the same note.' },
      { t: 'p', text: 'Each fret is one **[[half-step|half step]]** (semitone). Most natural notes are two frets apart, **except B–C and E–F**, which are only one fret apart.' },
      { t: 'window', key: 'C', scale: 'major', from: 0, to: 12, label: 'note', caption: 'Every natural note from the nut to the 12th fret. (These seven notes are also the C major scale, so the Cs show as red roots.)' },
      { t: 'p', text: 'At the **12th fret** everything repeats an [[octave]] higher (that\'s why it has the double dot).' },
      { t: 'ex', id: 'natural-walk' },
      { t: 'quiz', q: 'What note is one fret above E?', options: ['F♯', 'F', 'G'], answer: 1, explain: 'E to F is one of the two natural half steps (the other is B to C).' },
    ],
  },
  {
    id: 'l3-2', unit: 'u3', title: 'Notes on the E & A Strings',
    summary: 'Know your power chord roots instantly.',
    blocks: [
      { t: 'p', text: 'Your riffs live on the **low E and A strings**, so learn those first. Every power chord is named after its [[root]] — the note under your index finger on one of these strings.' },
      { t: 'shape', from: 0, to: 12, notes: [[6, 0, 'E'], [6, 3, 'G'], [6, 5, 'A'], [6, 7, 'B'], [6, 8, 'C'], [6, 10, 'D'], [6, 12, 'E', 'target'], [5, 0, 'A'], [5, 2, 'B'], [5, 3, 'C'], [5, 5, 'D'], [5, 7, 'E'], [5, 10, 'G'], [5, 12, 'A', 'target']], caption: 'Landmarks: frets 3, 5, 7, 10 and 12 on the low strings.' },
      { t: 'list', items: ['Low E string: G at 3, A at 5, B at 7, C at 8, D at 10, E at 12.', 'A string: C at 3, D at 5, E at 7, G at 10, A at 12.', 'The 5th fret of one string = the next open string (except the G string, where it\'s the 4th fret).'] },
      { t: 'link', to: '#/game/note-finder?strings=65', icon: '🧭', label: 'Play Note Finder (E & A strings)' },
    ],
  },
  {
    id: 'l3-3', unit: 'u3', title: 'Octave Shapes',
    summary: 'Find any note anywhere using two simple shapes.',
    blocks: [
      { t: 'p', text: 'Once you know a note on one string, **[[octave]] shapes** show you where the same note lives on others (12 frets / one octave higher).' },
      { t: 'shape', from: 3, to: 12, notes: [[6, 5, 'A', 'target'], [4, 7, 'A', 'target'], [5, 3, 'C', 'note'], [3, 5, 'C', 'note']], caption: 'Low strings: two strings over, two frets up.' },
      { t: 'shape', from: 3, to: 12, notes: [[4, 5, 'G', 'target'], [2, 8, 'G', 'target'], [3, 5, 'C', 'note'], [1, 8, 'C', 'note']], caption: 'Crossing the B string: two strings over, three frets up.' },
      { t: 'p', text: 'Why the shift? Every pair of strings is tuned a [[perfect-4th|4th]] apart (5 frets) except **G to B, which is a [[major-3rd|major 3rd]] (4 frets)**. Any shape that crosses from the G to the B string moves up one fret.' },
      { t: 'ex', id: 'octave-leaps' },
    ],
  },
  {
    id: 'l3-4', unit: 'u3', title: 'Notes on All Six Strings',
    summary: 'Turn the fretboard from a mystery into a map.',
    blocks: [
      { t: 'p', text: 'Combine your E and A string landmarks with octave shapes and you can find **any note on any string**. The fastest way to lock it in is a few minutes of games each day.' },
      { t: 'list', items: ['The high e string is the same as the low E string (two octaves up).', 'D string: take a note on the low E string and use the octave shape (two strings over, two frets up). G string: the same shape from the A string.', 'Use the 12th fret as a reset: the open string names again.'] },
      { t: 'link', to: '#/game/note-finder', icon: '🧭', label: 'Play Note Finder (all strings)' },
      { t: 'link', to: '#/game/name-note', icon: '🔤', label: 'Play Name That Note' },
      { t: 'tip', text: 'Aim for a Note Finder score of 20+. It will happen faster than you think.' },
    ],
  },
  {
    id: 'l3-5', unit: 'u3', title: 'Intervals on the Neck',
    summary: 'The distance between notes — the DNA of riffs, chords and scales.',
    blocks: [
      { t: 'p', text: 'An **[[interval]]** is the distance between two notes, measured in half steps (frets). Learn how they *look* and *sound* and you will start hearing riffs before you play them.' },
      { t: 'shape', from: 3, to: 10, notes: [[6, 5, 'R', 'root'], [6, 8, '♭3'], [5, 4, '3'], [5, 5, '4'], [5, 7, '5'], [5, 6, '♭5'], [4, 7, 'R', 'root']], caption: 'Interval shapes from a root on the low E string (5th fret = A).' },
      { t: 'list', items: ['**[[minor-3rd|Minor 3rd]]** (3 frets): dark, sad — the sound of minor.', '**[[major-3rd|Major 3rd]]** (4 frets): bright, happy.', '**[[perfect-4th|Perfect 4th]]** & **[[perfect-5th|5th]]**: strong, stable — power chords use the 5th.', '**[[tritone|Tritone / ♭5]]** (6 frets): tense, evil — metal\'s favourite spice.', '**[[octave|Octave]]**: same note, higher.'] },
      { t: 'link', to: '#/game/interval-ear', icon: '👂', label: 'Train your ears: Interval Ear' },
      { t: 'quiz', q: 'How many frets is a perfect 5th?', options: ['5', '7', '4'], answer: 1, explain: 'Seven half steps. That is why the 5th of a power chord sits two frets higher, one string over: the low strings are tuned 5 frets apart, and 5 + 2 = 7.' },
    ],
  },

  // ================= UNIT 4 =================
  {
    id: 'l4-1', unit: 'u4', title: 'Minor Pentatonic: Box 1',
    summary: 'The single most important shape in rock lead guitar.',
    blocks: [
      { t: 'p', text: 'The **[[pentatonic|minor pentatonic]]** has five notes: the [[root]], [[minor-3rd|♭3]], [[perfect-4th|4]], [[perfect-5th|5]] and [[minor-7th|♭7]]. Almost every rock and metal solo leans on it. In the key of A, its first [[box]] starts at the 5th fret.' },
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 0, nps: 2, minFret: 5, label: 'interval', caption: 'A minor pentatonic, Box 1. Red dots = A, the root. The numbers tell you each note\'s interval from A.' },
      { t: 'list', items: ['Index finger plays everything on the 5th fret.', 'Ring finger takes the 7th fret; pinky takes the 8th.', 'Roots (A) are on the low E, D and high e strings. Start and end your licks there.'] },
      { t: 'ex', id: 'pent-box1' },
      { t: 'link', to: '#/tool/scales?key=A&scale=minorPent', icon: '🗺', label: 'Full breakdown in the Scale Explorer' },
    ],
  },
  {
    id: 'l4-2', unit: 'u4', title: 'Bends & Vibrato',
    summary: 'Make the guitar sing — and in tune.',
    blocks: [
      { t: 'p', text: 'A **[[bend]]** pushes the string across the fret to raise the pitch. A full bend raises it one [[whole-step|whole step]] (two frets\' worth). The secret is **pitch accuracy**: always bend *to* a target note.' },
      { t: 'play', items: [{ label: '▶ Target note', seq: [64] }, { label: '▶ Bend up to it', seq: [{ m: 62, bend: 2 }] }] },
      { t: 'list', items: ['Use your ring finger, backed up by the middle and index fingers.', 'Hook your thumb over the neck for leverage.', 'Rotate from the wrist, like turning a door key.'] },
      { t: 'ex', id: 'bend-target' },
      { t: 'p', text: '**[[vibrato|Vibrato]]** (~) is a repeated small bend and release. Even, controlled vibrato is what makes a player sound like *themselves*.' },
      { t: 'ex', id: 'screaming-bend' },
    ],
  },
  {
    id: 'l4-3', unit: 'u4', title: 'Hammer-ons & Pull-offs',
    summary: 'Legato: smooth, fast notes without picking every one.',
    blocks: [
      { t: 'p', text: 'A **[[hammer-on]]** (h) sounds a note by slamming a finger onto the fret. A **[[pull-off]]** (p) sounds the lower note by flicking the finger off. Together they are called **[[legato]]** — and they train your fretting hand like nothing else.' },
      { t: 'ex', id: 'legato-box1' },
      { t: 'ex', id: 'finger-trills' },
      { t: 'tip', text: 'The goal: hammer-ons and pull-offs as loud as picked notes. Record yourself and listen back.' },
      { t: 'tip', text: 'Hear it in real songs: [Legato Riffs](#/tool/legato) breaks famous metal riffs down into their hammer-ons and pull-offs (load your riff pack there first).' },
    ],
  },
  {
    id: 'l4-4', unit: 'u4', title: 'Connecting the Boxes',
    summary: 'Boxes 2 and 3 — break out of the box.',
    blocks: [
      { t: 'p', text: 'The pentatonic scale has **five [[box|boxes]]** that link together up the neck. They\'re all the same five notes (A C D E G) — each box just starts from the next note of the scale on the low E string, so each one sits a little higher up the neck than the one before.' },
      { t: 'p', text: '**Neighbouring boxes overlap.** On every string, the higher note of Box 1 is the lower note of Box 2, the higher note of Box 2 is the lower note of Box 3, and so on. That shared edge is your bridge: play up to it in one box and carry on in the next. Learn the boxes one at a time, then practise sliding between them.' },
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 1, nps: 2, minFret: 5, label: 'interval', caption: 'Box 2 (frets 7–10) — starts from the ♭3 (C) on the low E string, where Box 1 ended.' },
      { t: 'ex', id: 'pent-box2' },
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 2, nps: 2, minFret: 5, label: 'interval', caption: 'Box 3 (frets 9–13) — starts from the 4 (D), where Box 2 ended.' },
      { t: 'ex', id: 'pent-box3' },
    ],
  },
  {
    id: 'l4-5', unit: 'u4', title: 'Boxes 4 & 5: The Whole Neck',
    summary: 'Complete the map from fret 5 to fret 17.',
    blocks: [
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 3, nps: 2, minFret: 5, label: 'interval', caption: 'Box 4 (frets 12–15) — starts from the 5 (E), where Box 3 ended.' },
      { t: 'ex', id: 'pent-box4' },
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 4, nps: 2, minFret: 5, label: 'interval', caption: 'Box 5 (frets 14–17) — starts from the ♭7 (G). Its higher notes are the lower notes of Box 1 again, an octave up at the 17th fret.' },
      { t: 'ex', id: 'pent-box5' },
      { t: 'p', text: 'In A the five boxes climb the neck in order: **Box 1 at frets 5–8, Box 2 at 7–10, Box 3 at 9–13, Box 4 at 12–15 and Box 5 at 14–17**, then Box 1 starts again at the 17th fret. The pattern repeats every 12 frets, so the same boxes also appear below Box 1: Box 5 at frets 2–5 and Box 4 at frets 0–3.' },
      { t: 'window', key: 'A', scale: 'minorPent', from: 0, to: 17, label: 'interval', caption: 'All five boxes together — the whole neck. Below Box 1 (fret 5) you can see Boxes 4 and 5 again, an octave lower.' },
      { t: 'tip', text: 'Move the whole map to any [[key]]: slide it so a red root lands on the note you need. E minor? Box 1 starts at the open strings / 12th fret.' },
    ],
  },
  {
    id: 'l4-6', unit: 'u4', title: 'The Blues Note',
    summary: 'Add the ♭5 for instant attitude.',
    blocks: [
      { t: 'p', text: 'Add one note — the **[[tritone|flat 5]]** (6 frets above the root) — to the minor pentatonic and you get the **[[blue-note|blues scale]]**. It is a tense passing note: slide, hammer or bend *through* it rather than landing on it.' },
      { t: 'scale', key: 'A', scale: 'blues', box: 0, label: 'interval', caption: 'A blues scale, Box 1: the minor pentatonic Box 1 plus the ♭5 (E♭, purple) on the A string (6th fret) and G string (8th fret).' },
      { t: 'ex', id: 'blues-crawl' },
    ],
  },
  {
    id: 'l4-7', unit: 'u4', title: 'Your First Solo',
    summary: 'Phrasing: question, answer, breathe.',
    blocks: [
      { t: 'p', text: 'Great solos are not about speed — they are about **[[phrasing]]**. Think in sentences: a short phrase that "asks a question", a pause, then an answer that [[tension|resolves]] to the root.' },
      { t: 'list', items: ['Leave space. Silence makes the notes count.', 'Repeat an idea, then change one thing about it.', 'End phrases on strong notes — the root, ♭3 or 5 (the notes of the A minor chord: A, C, E) — with vibrato.'] },
      { t: 'ex', id: 'first-flight' },
      { t: 'link', to: '#/tool/jam?key=A&style=rock&prog=i-VI-VII', icon: '🥁', label: 'Jam over a backing loop in A minor' },
    ],
  },

  // ================= UNIT 5 =================
  {
    id: 'l5-1', unit: 'u5', title: 'Natural Minor (Aeolian)',
    summary: 'Pentatonic + 2 notes = the full minor scale.',
    blocks: [
      { t: 'p', text: 'The **[[minor|natural minor scale]]** (also called Aeolian) adds two notes to the minor pentatonic: the **[[major-2nd|2nd]]** and **[[minor-6th|♭6th]]**. They fill the gaps so melodies can move in smooth steps — and the ♭6 especially adds the dark drama of melodic metal.' },
      { t: 'p', text: '[[formula|Formula]]: R – 2 – ♭3 – 4 – 5 – ♭6 – ♭7. We will learn it as **[[three-nps|three notes per string]]** (3nps), the favourite layout of metal players because every string has the same number of notes, so picking patterns repeat evenly across the strings.' },
      { t: 'scale', key: 'A', scale: 'minor', deg: 0, nps: 3, label: 'interval', highlight: [2, 8], highlightLabel: ['minor', 'new notes (2, ♭6)'], caption: 'A natural minor, 3 notes per string. Purple = the two notes added to the pentatonic.' },
      { t: 'ex', id: 'minor-3nps' },
      { t: 'ex', id: 'stretch-warmup' },
      { t: 'link', to: '#/tool/scales?key=A&scale=minor', icon: '🗺', label: 'Full breakdown in the Scale Explorer' },
    ],
  },
  {
    id: 'l5-2', unit: 'u5', title: 'Scale Sequences',
    summary: 'Turn scales into music (and build speed).',
    blocks: [
      { t: 'p', text: 'Running scales straight up and down sounds like an exercise. **Sequences** — repeating a small pattern as you move through the scale — sound like real solos.' },
      { t: 'p', text: '"Fours": play 4 notes up the scale, then start again from the 2nd note, then the 3rd… (A B C D, B C D E, C D E F…). The same idea works in threes, fives and sixes.' },
      { t: 'ex', id: 'minor-fours' },
    ],
  },
  {
    id: 'l5-3', unit: 'u5', title: 'Harmonic Minor',
    summary: 'One raised note = instant neoclassical drama.',
    blocks: [
      { t: 'p', text: 'Raise the ♭7 of the natural minor scale by one fret to a **[[major-7th|7]]** and you get **harmonic minor**. The gap between the ♭6 and the raised 7 (three frets) gives it that exotic, classical, dramatic sound, and the 7 pulls hard up to the root.' },
      { t: 'scale', key: 'A', scale: 'harmonicMinor', deg: 0, nps: 3, label: 'interval', highlight: [11], highlightLabel: ['major-7th', 'raised 7th (G♯)'], caption: 'A harmonic minor — 3 notes per string. Purple = the raised 7th.' },
      { t: 'ex', id: 'harmonic-3nps' },
      { t: 'ex', id: 'neoclassical-lick' },
      { t: 'link', to: '#/tool/scales?key=A&scale=harmonicMinor', icon: '🗺', label: 'Full breakdown in the Scale Explorer' },
    ],
  },
  {
    id: 'l5-4', unit: 'u5', title: 'Phrygian Darkness',
    summary: 'The flat 2nd: the heaviest note in metal.',
    blocks: [
      { t: 'p', text: '**Phrygian** (a [[mode]]) is the natural minor scale with a **[[minor-2nd|♭2]]** instead of a 2. Over a chugging open E, the F a [[half-step|half step]] above sounds instantly menacing. Huge numbers of heavy riffs live here.' },
      { t: 'window', key: 'E', scale: 'phrygian', from: 0, to: 7, label: 'interval', highlight: [1], highlightLabel: ['minor-2nd', 'the ♭2 (F)'], caption: 'E Phrygian in open position. Purple = the ♭2 (F, fret 1 on the low E).' },
      { t: 'ex', id: 'phrygian-grinder' },
      { t: 'ex', id: 'breakdown-builder' },
      { t: 'link', to: '#/tool/scales?key=E&scale=phrygian', icon: '🗺', label: 'Full breakdown in the Scale Explorer' },
    ],
  },
  {
    id: 'l5-5', unit: 'u5', title: 'Harmonised Twin Leads',
    summary: 'Two guitars, a third apart — instantly epic.',
    blocks: [
      { t: 'p', text: 'Twin-guitar metal bands [[harmony|harmonise]] melodies by playing the same line **a [[diatonic]] third** apart (sometimes fourths, fifths or sixths). "Diatonic" means both parts stay inside the key, so some of the thirds are minor (3 frets) and some are major (4 frets).' },
      { t: 'play', items: [{ label: '▶ Melody', seq: [52, 54, 55, 57], gap: 0.45 }, { label: '▶ Melody + harmony', seq: [[52, 55], [54, 57], [55, 59], [57, 60]], gap: 0.45 }] },
      { t: 'p', text: 'Play the melody while the app plays the harmony. Then swap.' },
      { t: 'ex', id: 'twin-lead-a' },
      { t: 'ex', id: 'twin-lead-b' },
      { t: 'tip', text: 'Write your own: take any melody in E minor, and for each note play the scale note two steps higher (E → G, F♯ → A, G → B…).' },
    ],
  },

  // ================= UNIT 6 =================
  {
    id: 'l6-1', unit: 'u6', title: 'String Crossing',
    summary: 'Inside vs outside picking — find your weak spot.',
    blocks: [
      { t: 'p', text: 'Most picking mistakes happen when you **change strings**. With [[alternate-picking|alternate picking]], the pick either travels around the *outside* of the two strings, or gets trapped *inside* them. Most players are naturally better at one.' },
      { t: 'ex', id: 'outside-inside' },
      { t: 'tip', text: 'Whichever half feels worse — give it double the practice time this week.' },
    ],
  },
  {
    id: 'l6-2', unit: 'u6', title: '3-Note-per-String Runs',
    summary: 'The building block of fast metal runs.',
    blocks: [
      { t: 'p', text: 'Six notes across two strings, then shift up a string: this six-note pattern appears in tons of shred solos, often played fast as sextuplets (six notes per beat). Here it\'s played as [[triplet|triplets]] (three notes per beat), so it locks to the beat — one string per beat. See [[three-nps]].' },
      { t: 'ex', id: 'sextuplet-climb' },
      { t: 'ex', id: 'burst-builder' },
    ],
  },
  {
    id: 'l6-3', unit: 'u6', title: 'Legato Runs',
    summary: 'Smooth, fluid lines — and a stronger fretting hand.',
    blocks: [
      { t: 'p', text: 'Three notes per string with only the first one picked. [[legato|Legato]] players get speed from their fretting hand, and it trains strength and accuracy in the hand that frets.' },
      { t: 'ex', id: 'legato-rolls' },
      { t: 'tip', text: '[[muting|Muting]] is everything in legato: the picking palm mutes the lower strings, the fretting index finger lies lightly across the higher ones.' },
      { t: 'tip', text: 'Next, take it into real solos: the Shred level of [Legato Riffs](#/tool/legato) has pull-off licks from famous metal solos.' },
    ],
  },
  {
    id: 'l6-4', unit: 'u6', title: 'String Skipping',
    summary: 'Wide-interval arpeggios with surgical picking.',
    blocks: [
      { t: 'p', text: '**[[string-skipping|String skipping]]** jumps over a string to reach wide intervals — great for [[arpeggio|arpeggios]] (chords played one note at a time) and modern-sounding licks. Your picking hand must land precisely.' },
      { t: 'ex', id: 'skip-rope' },
    ],
  },
  {
    id: 'l6-5', unit: 'u6', title: 'Economy Picking',
    summary: 'Alternate picking with a shortcut at string changes.',
    blocks: [
      { t: 'p', text: '**[[economy-picking|Economy picking]]**: alternate pick on a string, but when you move to the next string in the same direction as the pick is travelling, keep going — one smooth stroke through both.' },
      { t: 'ex', id: 'economy-run' },
    ],
  },
  {
    id: 'l6-6', unit: 'u6', title: 'Sweep Picking Basics',
    summary: 'Arpeggios in a single smooth motion.',
    blocks: [
      { t: 'p', text: '**[[sweep-picking|Sweep picking]]** plays one note per string in a single pick motion — like a very slow, controlled strum where only one note rings at a time. It\'s how players rip through [[arpeggio|arpeggios]].' },
      { t: 'list', items: ['Let the pick "fall" through the strings; don\'t pick each one separately.', 'Lift each fretting finger as soon as its note has sounded.', 'Start ridiculously slow. Clean sweeps are rare; messy ones are everywhere.'] },
      { t: 'ex', id: 'mini-sweep' },
    ],
  },

  // ================= UNIT 7 =================
  {
    id: 'l7-1', unit: 'u7', title: 'Chords from Scales',
    summary: 'Root, 3rd, 5th — and why the 3rd decides everything.',
    blocks: [
      { t: 'p', text: 'A **[[triad]]** stacks three notes: root, 3rd and 5th. Major chords have a **[[major-3rd|major 3rd]]** (4 frets); minor chords a **[[minor-3rd|minor 3rd]]** (3 frets). Power chords leave the 3rd out completely — which is why they fit both major and minor riffs.' },
      { t: 'play', items: [{ label: '▶ Power chord', seq: [A5], drive: true }, { label: '▶ Major', seq: [45, 49, 52, [45, 49, 52]], gap: 0.35 }, { label: '▶ Minor', seq: [45, 48, 52, [45, 48, 52]], gap: 0.35 }] },
      { t: 'ex', id: 'triad-flavours' },
      { t: 'link', to: '#/game/chord-ear', icon: '🎧', label: 'Play Chord Ear: power vs major vs minor' },
      { t: 'quiz', q: 'Which note makes C major different from C minor?', options: ['The root C', 'The 3rd: E vs E♭', 'The 5th G'], answer: 1, explain: 'C major = C E G. C minor = C E♭ G. Only the 3rd changes.' },
    ],
  },
  {
    id: 'l7-2', unit: 'u7', title: 'Keys & Minor Progressions',
    summary: 'The chord families behind metal songs.',
    blocks: [
      { t: 'p', text: 'Build a triad on every note of a scale and you get the chords of that **[[key]]**. In a minor key they are numbered **[[roman-numerals|i – ii° – ♭III – iv – v – ♭VI – ♭VII]]** (lower case = minor, upper case = major, ° = [[diminished]]). In A minor: Am, B°, C, Dm, Em, F, G.' },
      { t: 'list', items: ['**i – ♭VI – ♭VII** (Am – F – G): epic, heroic metal.', '**i – ♭VII – ♭VI – ♭VII** (Am – G – F – G): rock anthem.', '**i – ♭VI – ♭III – ♭VII** (Am – F – C – G): melodic punk and metalcore.', '**i – iv – v** (Am – Dm – Em): bluesy minor rock.'] },
      { t: 'ex', id: 'epic-cadence' },
      { t: 'link', to: '#/tool/jam?key=A&prog=i-VI-VII&style=metal', icon: '🥁', label: 'Jam on i – ♭VI – ♭VII' },
    ],
  },
  {
    id: 'l7-3', unit: 'u7', title: 'Relative Major & Minor',
    summary: 'Same notes, different home.',
    blocks: [
      { t: 'p', text: 'Every minor key shares its notes with a **[[relative|relative major]]** three frets higher: A minor ↔ C major, E minor ↔ G major. The difference is which note feels like *home* (the root).' },
      { t: 'p', text: 'The same goes for pentatonics: A minor pentatonic Box 1 is also C major pentatonic. That is why the same shapes work for both bright and dark solos.' },
      { t: 'quiz', q: 'What is the relative major of E minor?', options: ['E major', 'G major', 'C major'], answer: 1, explain: 'Count up three frets (a minor 3rd) from E: F, F♯, G.' },
      { t: 'link', to: '#/game/theory-quiz', icon: '🧠', label: 'Take the Theory Quiz' },
    ],
  },
  {
    id: 'l7-4', unit: 'u7', title: 'Why Riffs Work',
    summary: 'Tension, release, and the notes metal loves.',
    blocks: [
      { t: 'p', text: 'Riffs grab you because of **[[tension|tension and release]]**. Stable notes (root, 5th) feel like home; unstable ones (♭2, ♭5, [[chromatic]] passing notes) create tension that wants to resolve.' },
      { t: 'list', items: ['**[[pedal-point|Pedal tones]]**: a repeating root anchors the riff while other notes create tension.', '**[[minor-2nd|♭2]] and [[tritone|♭5]]**: half-step rubs and tritones for darkness.', '**Chromatic runs**: sliding through notes outside the key to get back home.', '**Rhythm**: [[syncopation]] and rests make simple notes groove.'] },
      { t: 'ex', id: 'pedal-point' },
      { t: 'tip', text: 'Try writing a 2-bar riff: chug the open E, add one ♭2 (F, fret 1) and one ♭5 (B♭, fret 6), and finish with a power chord.' },
    ],
  },
  {
    id: 'l7-5', unit: 'u7', title: 'Modes for Metal',
    summary: 'Dorian, Phrygian and Phrygian dominant — three moods of minor.',
    blocks: [
      { t: 'p', text: 'A **[[mode]]** is a scale with a different "home" note. For riffing, think of them as flavours of minor with one note changed:' },
      { t: 'list', items: ['**Dorian** ([[major-6th|6]] instead of ♭6): groovy, brighter minor — heard in classic rock, funk and Latin rock.', '**Phrygian** ([[minor-2nd|♭2]] instead of 2): dark and menacing.', '**Phrygian dominant** (♭2 + [[major-3rd|major 3rd]]): exotic, "desert" sound.'] },
      { t: 'ex', id: 'dorian-groove' },
      { t: 'ex', id: 'desert-lick' },
      { t: 'link', to: '#/tool/scales?key=E&scale=phrygianDominant', icon: '🗺', label: 'See Phrygian dominant in the Scale Explorer' },
      { t: 'link', to: '#/tool/scales?key=A&scale=dorian', icon: '🗺', label: 'See Dorian in the Scale Explorer' },
    ],
  },
];

export const LESSON_BY_ID = Object.fromEntries(LESSONS.map((l) => [l.id, l]));

export function lessonsInUnit(unitId) {
  return LESSONS.filter((l) => l.unit === unitId);
}

// Which exercises does each lesson introduce?
export function lessonExercises(lesson) {
  return lesson.blocks.filter((b) => b.t === 'ex').map((b) => b.id);
}
