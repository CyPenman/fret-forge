// The Theory Guide: every term used in the app, in plain English, with examples you can see and hear.
// Bodies use the same block types as lessons (p, list, tip, shape, window, scale, link, table, play).
// Link a term from any text with [[id]] or [[id|label]].
//
// Handy MIDI numbers (standard tuning): low E open 40, A string open 45, D 50, G 55, B 59, high e 64.
// A on the low E string (5th fret) = 45, C = 48, D = 50, E = 52, G = 55, A (octave) = 57.

export const GROUPS = [
  { id: 'start', icon: '⭐', title: 'Start here', desc: 'The six words everything else is built on.' },
  { id: 'notes', icon: '🎼', title: 'Notes & the fretboard', desc: 'Note names, sharps & flats, frets, octaves and positions.' },
  { id: 'intervals', icon: '📏', title: 'Intervals: distances between notes', desc: 'What R, ♭3, 5 and the other dot labels mean — and how each one sounds.' },
  { id: 'scales', icon: '🗺', title: 'Scales, keys & sound', desc: 'Major vs minor, pentatonics, modes, tension and release.' },
  { id: 'chords', icon: '🎸', title: 'Chords, progressions & songs', desc: 'Power chords, chord names, Roman numerals, riffs and harmony.' },
  { id: 'rhythm', icon: '🥁', title: 'Rhythm & reading tab', desc: 'Beats, bars, BPM, eighths and sixteenths, counting, and every tab symbol.' },
  { id: 'technique', icon: '✋', title: 'Techniques', desc: 'Picking styles, palm muting, bends, legato and more.' },
];

const E = 40;
const A = 45;
const A5 = [45, 52, 57];
const F5 = [41, 48, 53];
const G5 = [43, 50, 55];

// ---------------- intervals (generated from one table) ----------------
// [frets, id, name, label, sounds like, in rock & metal]
const INTERVALS = [
  [1, 'minor-2nd', 'Minor 2nd', '♭2', 'The tightest, most tense rub there is — the "shark is coming" sound of the *Jaws* theme.', 'The heart of heavy [[mode|Phrygian]] riffs: chug the open E, then stab the F on fret 1. Instant menace.'],
  [2, 'major-2nd', 'Major 2nd', '2', 'A neutral stepping sound — the first change in "Happy Birthday" (*Hap-py BIRTH-*).', 'The note between the root and the 3rd in most 7-note scales. Adds melody without changing the mood much.'],
  [3, 'minor-3rd', 'Minor 3rd', '♭3', 'Dark and sad — the opening of "Greensleeves" (*A-las*).', 'It defines **minor**: every minor chord and minor scale contains it. The core of metal\'s sound.'],
  [4, 'major-3rd', 'Major 3rd', '3', 'Bright and happy — "*Oh when* the saints".', 'It defines **major**. In a minor-key riff it gives an exotic twist — [[mode|Phrygian dominant]] uses it.'],
  [5, 'perfect-4th', 'Perfect 4th', '4', 'Strong and open — "*Here comes* the bride".', 'Most guitar strings are tuned a 4th apart, so a 4th is the same fret on the next string up. A strong note to pass through in solos.'],
  [6, 'tritone', 'Tritone (♭5)', '♭5', 'Unstable, eerie, evil — the start of *The Simpsons* theme and "*Ma-ri-a*" from West Side Story.', 'Nicknamed "the devil in music" for centuries. Doom and thrash riffs use it for menace; in the [[blue-note|blues scale]] it\'s the gritty passing note. Also written ♯4.'],
  [7, 'perfect-5th', 'Perfect 5th', '5', 'Powerful and stable — the first leap of the *Star Wars* theme, and "Twinkle *twinkle* little star" (the jump up to the second "twinkle").', 'The second note of every [[power-chord|power chord]] (root + 5th). Very stable — a safe note to land on.'],
  [8, 'minor-6th', 'Minor 6th', '♭6', 'Dark, dramatic, emotional — the big leap in "The Entertainer".', 'A signature note of natural and harmonic minor: sad, epic, melodic-metal flavour. The ♭VI chord in i – ♭VI – ♭VII is built on it.'],
  [9, 'major-6th', 'Major 6th', '6', 'Sweet and bright — "*My Bon-nie* lies over the ocean".', 'Used in a minor key it gives the [[mode|Dorian]] sound: a groovier, brighter minor.'],
  [10, 'minor-7th', 'Minor 7th', '♭7', 'Bluesy and open — "*There\'s a* place for us" ("Somewhere"), and the original *Star Trek* theme.', 'In the minor pentatonic and natural minor. The ♭VII chord (G in A minor) is built on it — the classic rock "lift" before coming home.'],
  [11, 'major-7th', 'Major 7th', '7', 'Dreamy — or very tense when it pulls upwards. The leap in the chorus of "Take On Me".', 'Only one fret below the root, so it pulls hard towards it. Harmonic minor raises the ♭7 to a 7 for that neoclassical "leading" pull.'],
];

const FLAT_NAMES = ['A', 'B♭', 'B', 'C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'G♯', 'A'];

function intervalTerm([n, id, name, label, sounds, metal]) {
  const note = FLAT_NAMES[n];
  const markers = [[6, 5, 'R', 'root'], [6, 5 + n, label, 'target'], [5, n, label, 'target']];
  return {
    id,
    group: 'intervals',
    term: name,
    aka: [label, `${n} frets`],
    short: `${n} fret${n > 1 ? 's' : ''} (${n} half step${n > 1 ? 's' : ''}) above the root. Label: ${label}.`,
    body: [
      { t: 'p', text: `A **${name.toLowerCase()}** is the distance of **${n} fret${n > 1 ? 's' : ''}**. On Fret Forge's diagrams it's the dot labelled **${label}**: that note is ${n} fret${n > 1 ? 's' : ''} above the red [[root]].` },
      { t: 'p', text: `**Sounds like:** ${sounds}` },
      { t: 'p', text: `**In rock & metal:** ${metal}` },
      { t: 'shape', from: 0, to: Math.min(17, Math.max(8, 6 + n)), notes: markers, caption: `Root A (red, 5th fret). The ${name.toLowerCase()} is ${note}: fret ${5 + n} on the same string, or fret ${n} on the next string.` },
      { t: 'play', items: [{ label: '▶ One after the other', seq: [A, A + n], gap: 0.6 }, { label: '▶ Both together', seq: [[A, A + n]] }, { label: '▶ Compare with the root alone', seq: [A] }] },
    ],
    see: ['interval', n < 11 ? INTERVALS[n][1] : 'octave', n > 1 ? INTERVALS[n - 2][1] : 'half-step'],
  };
}

/** Glossary id for each distance in frets 0–12, e.g. INTERVAL_TERM[3] = 'minor-3rd'. */
export const INTERVAL_TERM = ['root', ...INTERVALS.map((i) => i[1]), 'octave'];

// ---------------- all terms ----------------
export const TERMS = [
  // ======== START HERE ========
  {
    id: 'note', group: 'start', term: 'Note', aka: ['pitch'],
    short: 'A single musical sound at a particular pitch — one fretted string on the guitar.',
    body: [
      { t: 'p', text: 'Every time you pick a string you play a **note**. A note\'s **pitch** is how high or low it sounds. Notes are named with letters — A B C D E F G — plus [[sharp|sharps]] and [[flat|flats]] in between: **12 different notes** in total. After those 12 the names start again, just higher (an [[octave]]).' },
      { t: 'p', text: 'On the guitar, each [[fret]] moves you one note along — the smallest step in music, a [[half-step|half step]]. The low E string played open is E; on the 1st fret it\'s F; on the 2nd, F♯; and so on.' },
      { t: 'shape', from: 0, to: 6, notes: [[6, 0, 'E', 'target'], [6, 1, 'F'], [6, 2, 'F♯'], [6, 3, 'G'], [6, 4, 'G♯'], [6, 5, 'A']], caption: 'The first six notes on the low E string — one fret = one note further along.' },
      { t: 'play', items: [{ label: '▶ E up to A, one fret at a time', seq: [40, 41, 42, 43, 44, 45], gap: 0.35 }] },
    ],
    see: ['musical-alphabet', 'fret', 'octave', 'root'],
  },
  {
    id: 'root', group: 'start', term: 'Root', aka: ['tonic', 'home note', 'R', 'red dot'],
    short: 'The home note. The note a chord, scale or key is built on and named after — the one that sounds like "the end".',
    body: [
      { t: 'p', text: 'Think of the **root** as **home base**. A chord, a scale or a whole song is built outwards from one note, and that note gives it its name:' },
      { t: 'list', items: ['**A5** power chord → the root is **A**. It\'s the lowest note, under your index finger.', '**E minor pentatonic** → the root is **E**. Every note of the scale is measured from E.', 'A song **in D minor** → D is home. The riffs and solos keep landing back on D.'] },
      { t: 'p', text: 'Music feels **finished** when it comes back to the root, and **unfinished** when it stops anywhere else. Listen to the same phrase ending two ways:' },
      { t: 'play', items: [{ label: '▶ Ends on the root — sounds done', seq: [45, 48, 50, 52, 50, 48, 45], gap: 0.3 }, { label: '▶ Ends elsewhere — left hanging', seq: [45, 48, 50, 52, 50, 48, 50], gap: 0.3 }] },
      { t: 'p', text: 'In Fret Forge\'s diagrams the root is always the **red dot**. On diagrams that show intervals it\'s labelled **R**, and every other dot is labelled with its [[interval]] — how far it is from the root. On diagrams that show note names, it shows its letter instead.' },
      { t: 'window', key: 'A', scale: 'minorPent', from: 4, to: 8, label: 'interval', caption: 'A minor pentatonic. The red dots are all A — the root. Three of them, in different octaves.' },
      { t: 'tip', text: 'To find the root of a riff by ear: it\'s usually the lowest, most repeated note, and the one the riff ends on. Hum the note that would make the riff sound finished — that\'s the root. (Musicians also call the root of a key the **tonic**.)' },
    ],
    see: ['interval', 'key', 'scale', 'power-chord'],
  },
  {
    id: 'interval', group: 'start', term: 'Interval', aka: ['distance', 'dot labels', 'R ♭3 4 5'],
    short: 'The distance between two notes, counted in frets. Intervals are what give riffs, chords and scales their sound.',
    body: [
      { t: 'p', text: 'An **interval** is how far apart two notes are. On a guitar it\'s easy to measure: **count the frets**. One fret = one [[half-step|half step]].' },
      { t: 'p', text: 'Each interval has a name and a short label. The labels are the numbers on Fret Forge\'s scale dots — they tell you how far that dot is from the red [[root]]. Tap a label to hear it and see it on the neck:' },
      {
        t: 'table', head: ['Frets', 'Label', 'Name', 'Sound'],
        rows: [
          ['0', '[[root|R]]', 'Root', 'Home'],
          ['1', '[[minor-2nd|♭2]]', 'Minor 2nd', 'Tense rub, menacing'],
          ['2', '[[major-2nd|2]]', 'Major 2nd', 'Neutral step'],
          ['3', '[[minor-3rd|♭3]]', 'Minor 3rd', 'Dark, sad — minor'],
          ['4', '[[major-3rd|3]]', 'Major 3rd', 'Bright, happy — major'],
          ['5', '[[perfect-4th|4]]', 'Perfect 4th', 'Strong, open'],
          ['6', '[[tritone|♭5]]', 'Tritone', 'Evil, unstable'],
          ['7', '[[perfect-5th|5]]', 'Perfect 5th', 'Powerful — power chords'],
          ['8', '[[minor-6th|♭6]]', 'Minor 6th', 'Dark, dramatic'],
          ['9', '[[major-6th|6]]', 'Major 6th', 'Sweet, bright'],
          ['10', '[[minor-7th|♭7]]', 'Minor 7th', 'Bluesy, rock'],
          ['11', '[[major-7th|7]]', 'Major 7th', 'Dreamy, pulls to the root'],
          ['12', '[[octave|R]]', 'Octave', 'Same note, higher'],
        ],
      },
      { t: 'p', text: '**Why numbers?** Count letter names up from the root. In A: A-B-C-D-E-F-G are 1-2-3-4-5-6-7, so any kind of C (C or C♯) is a 3rd of A, and E is "the 5th". A plain number means the note from the root\'s [[major]] scale (in A: A B C♯ D E F♯ G♯). The **♭** ([[flat]]) in a label means "one fret lower than that": **a ♭3 is 3 frets (C in A), a 3 is 4 frets (C♯ in A)**. That single fret is the difference between dark and bright.' },
      { t: 'play', items: [{ label: '▶ ♭3 (3 frets)', seq: [45, 48], gap: 0.6 }, { label: '▶ 3 (4 frets)', seq: [45, 49], gap: 0.6 }, { label: '▶ ♭5 (6 frets)', seq: [45, 51], gap: 0.6 }, { label: '▶ 5 (7 frets)', seq: [45, 52], gap: 0.6 }] },
      { t: 'link', to: '#/game/interval-ear', icon: '👂', label: 'Train your ears: Interval Ear game' },
    ],
    see: ['root', 'half-step', 'degree', 'scale'],
  },
  {
    id: 'scale', group: 'start', term: 'Scale', aka: ['menu of notes'],
    short: 'A set of notes chosen from the 12, built up from a root. The "menu" of notes that sound right together.',
    body: [
      { t: 'p', text: 'There are 12 notes, but most music only uses some of them at a time. A **scale** is a chosen set — a menu of notes that work together. Every scale has a [[root]] and a recipe, called its [[formula]], that says which notes to use.' },
      { t: 'p', text: '**Example — A minor pentatonic.** Recipe: R, ♭3, 4, 5, ♭7. Start on A and count up the frets:' },
      { t: 'list', items: ['**R** = A (5th fret, low E string)', '**♭3** = 3 frets up → C (8th fret)', '**4** = 5 frets up → D (10th fret)', '**5** = 7 frets up → E (12th fret)', '**♭7** = 10 frets up → G (15th fret)', '…and 12 frets up you reach A again, an [[octave]] higher.'] },
      { t: 'shape', from: 4, to: 17, notes: [[6, 5, 'R', 'root'], [6, 8, '♭3'], [6, 10, '4'], [6, 12, '5'], [6, 15, '♭7'], [6, 17, 'R', 'root']], caption: 'A minor pentatonic laid out along one string — you can see the gaps.' },
      { t: 'p', text: 'Playing along one string is awkward, so guitarists learn the same notes as a [[box]]: spread across all six strings in one hand position.' },
      { t: 'window', key: 'A', scale: 'minorPent', from: 4, to: 8, label: 'interval', caption: 'The same five notes as a box at the 5th fret.' },
      { t: 'play', items: [{ label: '▶ Hear A minor pentatonic', seq: [45, 48, 50, 52, 55, 57], gap: 0.3 }] },
      { t: 'tip', text: 'Same recipe, different root = same sound in a new [[key]]. Slide the whole box up 2 frets and it\'s B minor pentatonic.' },
      { t: 'link', to: '#/tool/scales', icon: '🗺', label: 'All 12 scales, broken down, in the Scale Explorer' },
    ],
    see: ['formula', 'key', 'pentatonic', 'box', 'mode'],
  },
  {
    id: 'key', group: 'start', term: 'Key', aka: ['in E minor', 'tonality'],
    short: 'The scale and home note a song uses. "In E minor" = the notes come from E minor, and E feels like home.',
    body: [
      { t: 'p', text: 'When a song is **in a key**, two things are true: most of its notes come from one [[scale]], and one note — the [[root]] — feels like home.' },
      { t: 'list', items: ['**E minor** → uses the notes of E natural minor (E F♯ G A B C D). E is home.', '**A minor** → A B C D E F G. A is home.', '**C major** → C D E F G A B. C is home. (The same notes as A minor! See [[relative]].)'] },
      { t: 'p', text: 'Knowing the key tells you which scale to solo with and which chords fit. Heavy music favours minor keys built on the low open strings — E minor, and D minor in [[tuning|drop D]] — so the open low string can be the root.' },
      { t: 'tip', text: 'To find the key of a riff: find the root by ear (the note that sounds like the end), then ask — does it sound dark ([[minor]]) or bright ([[major]])?' },
    ],
    see: ['root', 'scale', 'relative', 'roman-numerals'],
  },
  {
    id: 'chord', group: 'start', term: 'Chord', aka: ['A', 'Am', 'A5'],
    short: 'Two or more notes played together, named after the root plus a symbol for its flavour (A, Am, A5).',
    body: [
      { t: 'p', text: 'A **chord** is several notes sounding at the same time. Most chords are a [[root]] plus the notes a 3rd and a 5th above it — a [[triad]]. The symbol says which:' },
      { t: 'list', items: ['**A5** — a [[power-chord|power chord]]: root + 5th only. Neither happy nor sad, just heavy.', '**A** (A major) — root + [[major-3rd|major 3rd]] + 5th. Bright.', '**Am** (A minor) — root + [[minor-3rd|minor 3rd]] + 5th. Dark.'] },
      { t: 'play', items: [{ label: '▶ A5', seq: [A5], drive: true }, { label: '▶ A major', seq: [[45, 52, 57, 61, 64]] }, { label: '▶ A minor', seq: [[45, 52, 57, 60, 64]] }] },
      { t: 'p', text: 'Rock and metal rhythm guitar lives on power chords; clean intros and ballads use full major and minor chords. See [[chord-names]] for all the symbols.' },
    ],
    see: ['power-chord', 'triad', 'chord-names', 'progression'],
  },

  // ======== NOTES & FRETBOARD ========
  {
    id: 'musical-alphabet', group: 'notes', term: 'Musical alphabet', aka: ['12 notes', 'note names'],
    short: 'The 12 note names: A, A♯/B♭, B, C, C♯/D♭, D, D♯/E♭, E, F, F♯/G♭, G, G♯/A♭ — then back to A.',
    body: [
      { t: 'p', text: 'Only seven letters are used: **A B C D E F G** (the [[natural]] notes). The five notes in between are named after their neighbours with ♯ ([[sharp]]) or ♭ ([[flat]]). In order, one fret apart:' },
      { t: 'p', text: '**A → A♯/B♭ → B → C → C♯/D♭ → D → D♯/E♭ → E → F → F♯/G♭ → G → G♯/A♭ →** (A again)' },
      { t: 'p', text: 'Notice two pairs have **nothing in between**: **B–C** and **E–F** are only one fret apart. Every other pair of neighbouring letters is two frets apart.' },
      { t: 'shape', from: 0, to: 12, notes: [[5, 0, 'A', 'target'], [5, 2, 'B'], [5, 3, 'C'], [5, 5, 'D'], [5, 7, 'E'], [5, 8, 'F'], [5, 10, 'G'], [5, 12, 'A', 'target']], caption: 'Natural notes on the A string. B–C and E–F sit right next to each other.' },
      { t: 'play', items: [{ label: '▶ A B C D E F G A', seq: [45, 47, 48, 50, 52, 53, 55, 57], gap: 0.35 }] },
      { t: 'tip', text: 'You can name any fret by counting up the alphabet from the open string. G string, 4th fret: G → G♯ → A → A♯ → **B**.' },
    ],
    see: ['note', 'sharp', 'flat', 'half-step'],
  },
  {
    id: 'natural', group: 'notes', term: 'Natural note', aka: ['white keys'],
    short: 'The seven plain letter notes — A B C D E F G — with no sharp or flat.',
    body: [
      { t: 'p', text: '**Natural notes** are the white keys on a piano. On the low E string they fall at: E (open), F (1), G (3), A (5), B (7), C (8), D (10), E (12).' },
      { t: 'shape', from: 0, to: 12, notes: [[6, 0, 'E', 'target'], [6, 1, 'F'], [6, 3, 'G'], [6, 5, 'A'], [6, 7, 'B'], [6, 8, 'C'], [6, 10, 'D'], [6, 12, 'E', 'target']], caption: 'Natural notes on the low E string — the landmarks for naming power chords.' },
    ],
    see: ['musical-alphabet', 'sharp', 'flat'],
  },
  {
    id: 'sharp', group: 'notes', term: 'Sharp (♯)', aka: ['#'],
    short: '♯ means one fret (half step) higher. F♯ is the fret just above F.',
    body: [
      { t: 'p', text: 'A **sharp** (♯) raises a note by one [[half-step|half step]] — one fret. F♯ is one fret above F; C♯ is one fret above C.' },
      { t: 'p', text: 'Every sharp has a second name as the [[flat]] of the note above: F♯ is the same note as G♭. Which name gets used depends on the key — the sound is identical.' },
      { t: 'shape', from: 0, to: 4, notes: [[6, 1, 'F'], [6, 2, 'F♯', 'target'], [6, 3, 'G']], caption: 'F♯ = G♭: one fret, one sound, two names.' },
      { t: 'p', text: 'A "sharp" *tuning* means the string is slightly too high — the tuner tells you to loosen it.' },
    ],
    see: ['flat', 'musical-alphabet', 'half-step'],
  },
  {
    id: 'flat', group: 'notes', term: 'Flat (♭)', aka: ['b', '♭3', '♭5', '♭7'],
    short: '♭ means one fret lower. B♭ is the fret below B. In dot labels, ♭3 means "one fret lower than a normal 3rd".',
    body: [
      { t: 'p', text: 'A **flat** (♭) lowers a note by one [[half-step|half step]] — one fret. B♭ is one fret below B, and is the same note as A♯.' },
      { t: 'p', text: 'You\'ll also see ♭ in **interval labels** like ♭3, ♭5 and ♭7 on the scale diagrams. Same idea: one fret lower than the standard version. A 3 is 4 frets above the root; a **♭3 is 3 frets**. That one fret is the difference between bright and dark:' },
      { t: 'play', items: [{ label: '▶ 3 (4 frets) — bright', seq: [45, 49, [45, 49]], gap: 0.6 }, { label: '▶ ♭3 (3 frets) — dark', seq: [45, 48, [45, 48]], gap: 0.6 }] },
      { t: 'tip', text: '"E♭ standard" tuning means every string is tuned one fret lower than normal — a heavier, slightly looser sound. A note that is *flat* on the tuner is too low: tighten the string.' },
    ],
    see: ['sharp', 'interval', 'tuning'],
  },
  {
    id: 'half-step', group: 'notes', term: 'Half step', aka: ['semitone', 'H', '1 fret'],
    short: 'The smallest distance in Western music: one fret. Also called a semitone.',
    body: [
      { t: 'p', text: 'Move one fret either way and you\'ve moved a **half step** (or **semitone**). E to F, A to A♯ and C to B are all half steps.' },
      { t: 'p', text: 'Half steps are the most tense, rubbing distance — which is why heavy riffs love them. Chug the open E, then hit F on the 1st fret:' },
      { t: 'play', items: [{ label: '▶ E → F → E', seq: [40, 40, 41, 40], gap: 0.3, drive: true }] },
    ],
    see: ['whole-step', 'minor-2nd', 'fret'],
  },
  {
    id: 'whole-step', group: 'notes', term: 'Whole step', aka: ['tone', 'W', '2 frets'],
    short: 'Two frets (two half steps). Also called a tone.',
    body: [
      { t: 'p', text: 'A **whole step** (or **tone**) is two frets: A to B, D to E, F to G.' },
      { t: 'p', text: 'Scales are often described as a pattern of whole (**W**) and half (**H**) steps between neighbouring notes. Natural minor is **W H W W H W W**; the major scale is **W W H W W W H**.' },
      { t: 'play', items: [{ label: '▶ A → B (whole step)', seq: [45, 47], gap: 0.6 }, { label: '▶ A → A♯ (half step)', seq: [45, 46], gap: 0.6 }] },
    ],
    see: ['half-step', 'formula', 'bend'],
  },
  {
    id: 'octave', group: 'notes', term: 'Octave', aka: ['12 frets', '8va'],
    short: 'The same note, higher or lower — 12 frets apart. The note names start again.',
    body: [
      { t: 'p', text: 'After 12 half steps you arrive back at the same letter name, an **octave** higher. It sounds like the same note, just higher — its pitch vibrates exactly twice as fast.' },
      { t: 'list', items: ['The 12th fret (double dots) is an octave above the open string.', 'The [[power-chord|power chord]] shape usually adds the root again an octave up.', 'Octave shapes let you find the same note on other strings.'] },
      { t: 'shape', from: 3, to: 10, notes: [[6, 5, 'A', 'target'], [4, 7, 'A', 'target'], [5, 3, 'C'], [3, 5, 'C']], caption: 'Octave shape on the low strings: two strings over, two frets up.' },
      { t: 'shape', from: 3, to: 10, notes: [[4, 5, 'G', 'target'], [2, 8, 'G', 'target'], [3, 5, 'C'], [1, 8, 'C']], caption: 'Crossing the B string the shape moves up one extra fret: two strings over, three frets up.' },
      { t: 'play', items: [{ label: '▶ A, then the A an octave up', seq: [45, 57, [45, 57]], gap: 0.6 }] },
    ],
    see: ['note', 'interval', 'string-names'],
  },
  {
    id: 'fret', group: 'notes', term: 'Fret', aka: ['fret number'],
    short: 'The metal strips across the neck. "Fret 5" means press just behind the 5th strip.',
    body: [
      { t: 'p', text: 'The metal bars across the neck are **frets**. "Play the 5th fret" means press the string in the space just **behind** the 5th bar (on the headstock side). Pressing close to the bar takes less effort and sounds cleaner.' },
      { t: 'list', items: ['Frets are counted from the nut: the 1st fret is nearest the headstock.', 'Each fret raises the note by a [[half-step|half step]].', 'The dots (inlays) usually mark frets 3, 5, 7, 9, 12 (double), 15, 17, 19 and 21 — handy landmarks.', 'Fret 0 means an [[open-string|open string]]: no finger at all.'] },
    ],
    see: ['open-string', 'half-step', 'position'],
  },
  {
    id: 'open-string', group: 'notes', term: 'Open string', aka: ['0 in tab'],
    short: 'A string played without pressing any fret. Written as 0 in tab.',
    body: [
      { t: 'p', text: 'An **open string** rings at its tuned pitch — in standard tuning E A D G B E from thickest to thinnest. Open strings are hugely important in metal: the open low E is the [[root]] of countless riffs and [[pedal-point|pedal points]].' },
    ],
    see: ['string-names', 'tab', 'pedal-point'],
  },
  {
    id: 'string-names', group: 'notes', term: 'String names & numbers', aka: ['E A D G B E', 'low E', 'high e', 'string 6'],
    short: 'Thickest to thinnest: E A D G B E. Tab numbers them 6 (low E) to 1 (high e).',
    body: [
      { t: 'p', text: 'From the thickest (lowest-sounding) string to the thinnest: **E A D G B E**. A common way to remember it: **E**ddie **A**te **D**ynamite, **G**ood **B**ye **E**ddie.' },
      { t: 'list', items: ['The thickest is the **low E** (string 6); the thinnest is the **high e** (string 1) — two octaves higher.', 'In [[tab]] and in this app\'s diagrams, the **top line is the high e** and the bottom line is the low E.', 'The 5th fret of each string is the same note as the next open string — except on the G string, where it\'s the 4th fret.'] },
      { t: 'play', items: [{ label: '▶ The six open strings, low to high', seq: [40, 45, 50, 55, 59, 64], gap: 0.45 }] },
    ],
    see: ['tuning', 'open-string', 'tab'],
  },
  {
    id: 'tuning', group: 'notes', term: 'Tuning', aka: ['drop D', 'E standard', 'E♭ standard'],
    short: 'The notes the open strings are set to. Standard is E A D G B E; heavy music often tunes lower.',
    body: [
      { t: 'list', items: ['**E standard**: E A D G B E — the default.', '**E♭ standard**: everything one fret lower — looser feel, slightly darker.', '**Drop D**: only the low E goes down a [[whole-step|whole step]] to D, so you can play a [[power-chord|power chord]] across the three lowest strings with one finger — a heavy-riff favourite.', '**D standard / Drop C**: even lower, for very heavy music.'] },
      { t: 'p', text: 'Change tuning in the [Tuner](#/tool/tuner). The built-in exercises are written for E standard.' },
    ],
    see: ['string-names', 'cents'],
  },
  {
    id: 'cents', group: 'notes', term: 'Cents (tuning)', aka: ['¢', 'in tune'],
    short: 'Tiny slices of a half step: 100 cents = 1 fret. The tuner shows how many cents sharp or flat you are.',
    body: [
      { t: 'p', text: 'A **cent** is 1/100 of a [[half-step|half step]]. Within about ±5 cents sounds in tune. **Flat** (minus) means too low → tighten the string. **Sharp** (plus) means too high → loosen it.' },
    ],
    see: ['tuning', 'sharp', 'flat'],
  },
  {
    id: 'position', group: 'notes', term: 'Position', aka: ['5th position', 'Pos 1', 'one finger per fret'],
    short: 'Where your hand sits on the neck, named after the fret your index finger covers. 5th position = index on fret 5.',
    body: [
      { t: 'p', text: '**Position** describes which part of the neck you\'re playing in. In **5th position** your index finger covers fret 5, middle 6, ring 7, pinky 8 — "one finger per fret".' },
      { t: 'p', text: 'In the Scale Explorer, **Pos 1, 2, 3…** split a scale into hand-sized shapes, each starting on the next note of the scale along the low E string. So they go **up the neck in order**: Pos 2 sits just above Pos 1, Pos 3 above that, and after the last one Pos 1 comes round again 12 frets higher. Learn them one at a time; together they cover the whole neck. **Whole neck** shows every note of the scale at once.' },
    ],
    see: ['box', 'three-nps', 'scale'],
  },
  {
    id: 'box', group: 'notes', term: 'Box (scale shape)', aka: ['shape', 'pattern', 'Box 1'],
    short: 'A scale shape that fits under one hand position, across all six strings.',
    body: [
      { t: 'p', text: 'Guitarists learn scales as **boxes** (also called shapes or patterns): the notes of a [[scale]] within one [[position]], across all six strings. The minor pentatonic has **five boxes** that climb the neck in order and link up: on every string, the higher note of one box is the lower note of the next. In A they sit at frets 5–8, 7–10, 9–13, 12–15 and 14–17, then Box 1 repeats at the 17th fret.' },
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 0, nps: 2, minFret: 5, label: 'interval', caption: 'Box 1 of A minor pentatonic.' },
      { t: 'tip', text: 'Same box, different key: slide it so the red root dots land on the new root. Three frets higher (8th fret) = C minor pentatonic.' },
    ],
    see: ['position', 'pentatonic', 'three-nps'],
  },
  {
    id: 'three-nps', group: 'notes', term: '3 notes per string (3nps)', aka: ['3nps', 'three notes per string'],
    short: 'Playing a 7-note scale with exactly three notes on every string — great for fast, repeating picking patterns.',
    body: [
      { t: 'p', text: '7-note scales (like [[minor|natural minor]]) can be arranged with **three notes on every string** — "3nps" for short. Every string has the same number of notes, so picking patterns repeat evenly: with [[alternate-picking|alternate picking]] it\'s down-up-down on one string, up-down-up on the next, and so on. Played as [[triplet|triplets]], each string takes exactly one beat. Shred and metal players love it.' },
      { t: 'scale', key: 'A', scale: 'minor', deg: 0, nps: 3, label: 'interval', caption: 'A natural minor, three notes per string.' },
    ],
    see: ['position', 'alternate-picking', 'box'],
  },

  // ======== INTERVALS ========
  ...INTERVALS.map(intervalTerm),
  {
    id: 'degree', group: 'intervals', term: 'Scale degree', aka: ['1 2 3 4 5 6 7'],
    short: 'A note\'s number in its scale: the root is 1, then 2, 3, 4, 5, 6, 7.',
    body: [
      { t: 'p', text: 'Scale **degrees** number the notes of a scale from its root. In A natural minor (A B C D E F G): A = 1, B = 2, C = ♭3, D = 4, E = 5, F = ♭6, G = ♭7.' },
      { t: 'p', text: 'Numbers are useful because they work in **every key**: "end your phrase on the ♭3" means the same *sound* whether you\'re in A (C) or in E (G). Chords use the same idea with [[roman-numerals|Roman numerals]].' },
    ],
    see: ['interval', 'formula', 'roman-numerals'],
  },

  // ======== SCALES & SOUND ========
  {
    id: 'formula', group: 'scales', term: 'Scale formula', aka: ['recipe', 'step pattern', 'W H'],
    short: 'A scale\'s recipe written as intervals from the root, e.g. R ♭3 4 5 ♭7.',
    body: [
      { t: 'p', text: 'Every scale can be written as a **formula**: which [[interval|intervals]] above the root it uses. Compared with the major scale (1 2 3 4 5 6 7), the ♭s show which notes are lowered.' },
      {
        t: 'table', head: ['Scale', 'Formula', 'Frets from root'],
        rows: [
          ['Minor pentatonic', 'R ♭3 4 5 ♭7', '0 3 5 7 10'],
          ['Natural minor', 'R 2 ♭3 4 5 ♭6 ♭7', '0 2 3 5 7 8 10'],
          ['Harmonic minor', 'R 2 ♭3 4 5 ♭6 7', '0 2 3 5 7 8 11'],
          ['Major', 'R 2 3 4 5 6 7', '0 2 4 5 7 9 11'],
        ],
      },
      { t: 'p', text: 'Another way to write it is the **step pattern** between neighbouring notes: **W** = [[whole-step|whole step]] (2 frets), **H** = [[half-step|half step]] (1 fret). Natural minor = W H W W H W W.' },
      { t: 'tip', text: 'With a formula you can build a scale on any root: start on the root and count the frets.' },
    ],
    see: ['scale', 'interval', 'degree'],
  },
  {
    id: 'pentatonic', group: 'scales', term: 'Pentatonic', aka: ['minor pentatonic', 'major pentatonic', '5-note scale'],
    short: 'Any 5-note scale. The minor pentatonic is the backbone of rock and metal soloing.',
    body: [
      { t: 'p', text: '*Penta* means five. **Pentatonic** scales leave out the two notes most likely to clash, so almost every note sounds good over a riff in that key. That\'s why they\'re the first lead scales everyone learns.' },
      { t: 'list', items: ['**Minor pentatonic**: R ♭3 4 5 ♭7 — dark, bluesy, tough. In A: A C D E G.', '**Major pentatonic**: R 2 3 5 6 — bright, country and southern rock. In C: C D E G A.', 'They share shapes: A minor pentatonic and C major pentatonic contain the **same five notes** (see [[relative]]).'] },
      { t: 'link', to: '#/tool/scales?key=A&scale=minorPent', icon: '🗺', label: 'Minor pentatonic in the Scale Explorer' },
    ],
    see: ['scale', 'box', 'blue-note', 'relative'],
  },
  {
    id: 'major', group: 'scales', term: 'Major', aka: ['major scale', 'major chord', 'bright'],
    short: 'The bright, happy family of sounds — any chord or scale with a major 3rd (4 frets above the root).',
    body: [
      { t: 'p', text: '**Major** describes a sound: bright, happy, triumphant. What makes something major is the [[major-3rd|major 3rd]] — the note 4 frets above the root.' },
      { t: 'list', items: ['**Major chord** = R 3 5. A major = A C♯ E.', '**Major scale** = R 2 3 4 5 6 7 (W W H W W W H). C major = C D E F G A B — all the [[natural]] notes.'] },
      { t: 'play', items: [{ label: '▶ A major scale', seq: [45, 47, 49, 50, 52, 54, 56, 57], gap: 0.3 }, { label: '▶ A major chord', seq: [[45, 52, 57, 61, 64]] }] },
    ],
    see: ['minor', 'major-3rd', 'relative'],
  },
  {
    id: 'minor', group: 'scales', term: 'Minor', aka: ['minor scale', 'natural minor', 'Aeolian', 'dark'],
    short: 'The dark, sad, heavy family — any chord or scale with a minor 3rd (3 frets above the root). Most metal is minor.',
    body: [
      { t: 'p', text: '**Minor** sounds dark, serious, sad or aggressive. It comes from the [[minor-3rd|minor 3rd]]: 3 frets above the root instead of 4.' },
      { t: 'list', items: ['**Minor chord** = R ♭3 5. A minor = A C E, written **Am**.', '**Natural minor scale** = R 2 ♭3 4 5 ♭6 ♭7 (W H W W H W W). A minor = A B C D E F G.', 'Most metal is in minor keys; hard rock and punk use both major and minor.'] },
      { t: 'play', items: [{ label: '▶ A natural minor scale', seq: [45, 47, 48, 50, 52, 53, 55, 57], gap: 0.3 }, { label: '▶ A minor chord', seq: [[45, 52, 57, 60, 64]] }] },
      { t: 'p', text: 'One fret makes all the difference. Compare:' },
      { t: 'play', items: [{ label: '▶ A – C♯ – E (major)', seq: [45, 49, 52, [45, 49, 52]], gap: 0.4 }, { label: '▶ A – C – E (minor)', seq: [45, 48, 52, [45, 48, 52]], gap: 0.4 }] },
    ],
    see: ['major', 'minor-3rd', 'key'],
  },
  {
    id: 'relative', group: 'scales', term: 'Relative major & minor', aka: ['relative minor', 'relative major'],
    short: 'Every minor key shares its notes with a major key 3 frets higher: A minor ↔ C major, E minor ↔ G major.',
    body: [
      { t: 'p', text: '**Relative** keys use exactly the same notes but a different [[root|home note]]. A natural minor (A B C D E F G) and C major (C D E F G A B) are the same seven notes.' },
      { t: 'list', items: ['Minor → relative major: go **up 3 frets** (A → C, E → G, D → F).', 'Major → relative minor: go **down 3 frets** (G → E).', 'Same for pentatonics: A minor pentatonic Box 1 is also C major pentatonic.'] },
      { t: 'p', text: 'So what changes? The note the music keeps returning to. Over an A riff those notes sound dark; over a C riff they sound bright.' },
    ],
    see: ['key', 'mode', 'major', 'minor'],
  },
  {
    id: 'mode', group: 'scales', term: 'Mode', aka: ['Dorian', 'Phrygian', 'Mixolydian', 'Lydian', 'Locrian', 'Ionian', 'Aeolian', 'Phrygian dominant'],
    short: 'A scale played from a different starting note — the same notes with a new home and a new mood.',
    body: [
      { t: 'p', text: 'Take the seven notes of the major scale and treat a different one as home, and you get a **mode**. Each has its own mood. Rather than memorising "start on the 3rd note…", it\'s easiest to think of each mode as **a familiar scale with one note changed**:' },
      {
        t: 'table', head: ['Mode', 'Think of it as', 'Sound'],
        rows: [
          ['Aeolian', 'Natural [[minor]]', 'Dark, epic — metal\'s default'],
          ['Dorian', 'Minor with a [[major-6th|6]] instead of ♭6', 'Groovy, brighter minor'],
          ['Phrygian', 'Minor with a [[minor-2nd|♭2]] instead of 2', 'Menacing, heavy'],
          ['Locrian', 'Phrygian with a [[tritone|♭5]]', 'Unstable, evil'],
          ['Ionian', 'The [[major]] scale', 'Bright, happy'],
          ['Mixolydian', 'Major with a [[minor-7th|♭7]]', 'Swaggering classic rock'],
          ['Lydian', 'Major with a [[tritone|♯4]]', 'Dreamy, floating'],
        ],
      },
      { t: 'p', text: '**Phrygian dominant** isn\'t one of those seven (it comes from harmonic minor) but it\'s used the same way: Phrygian with a [[major-3rd|major 3rd]] — exotic and "desert-like".' },
      { t: 'link', to: '#/tool/scales?key=E&scale=phrygian', icon: '🗺', label: 'Compare the modes in the Scale Explorer' },
    ],
    see: ['scale', 'relative', 'minor'],
  },
  {
    id: 'diatonic', group: 'scales', term: 'Diatonic', aka: ['in key'],
    short: 'Staying inside the key — using only the seven notes of the key\'s scale.',
    body: [
      { t: 'p', text: '**Diatonic** means "belonging to the key". In A minor the diatonic notes are A B C D E F G. A diatonic [[harmony]] (like twin-guitar leads) keeps both parts inside those notes, so some of the harmony 3rds come out minor (3 frets) and some major (4 frets) — the key decides.' },
    ],
    see: ['chromatic', 'key', 'harmony'],
  },
  {
    id: 'chromatic', group: 'scales', term: 'Chromatic', aka: ['outside notes', 'passing notes'],
    short: 'Using notes outside the key, or moving fret by fret through all 12 notes.',
    body: [
      { t: 'p', text: '**Chromatic** means "using all 12 notes". A chromatic run moves one fret at a time (5-6-7-8). Notes outside the key are chromatic too — used briefly, they add [[tension]] and slide you back home.' },
      { t: 'play', items: [{ label: '▶ Chromatic run, E up to A', seq: [40, 41, 42, 43, 44, 45], gap: 0.25 }] },
    ],
    see: ['diatonic', 'half-step', 'tension'],
  },
  {
    id: 'blue-note', group: 'scales', term: 'Blue note / blues scale', aka: ['blues scale', '♭5'],
    short: 'The ♭5 added to the minor pentatonic to make the blues scale — a gritty passing note.',
    body: [
      { t: 'p', text: 'Add the [[tritone|♭5]] to the minor pentatonic and you get the **blues scale**: R ♭3 4 ♭5 5 ♭7. In A that\'s A C D **E♭** E G. The ♭5 is the **blue note**.' },
      { t: 'p', text: 'It\'s a **passing** note: slide, hammer or bend *through* it on the way to the 4 or 5 rather than holding it.' },
      { t: 'play', items: [{ label: '▶ D → E♭ → E, through the blue note', seq: [50, 51, 52], gap: 0.25 }] },
    ],
    see: ['pentatonic', 'tritone', 'chromatic'],
  },
  {
    id: 'tension', group: 'scales', term: 'Tension & release', aka: ['resolve', 'resolution', 'stable', 'unstable'],
    short: 'Tension = notes that feel unstable and want to move. Release = landing on a stable note, usually the root.',
    body: [
      { t: 'p', text: 'Music works by building **tension** and **releasing** it. Stable notes — the [[root]] and the [[perfect-5th|5th]] — feel at rest. Unstable notes — the [[minor-2nd|♭2]], [[tritone|♭5]], [[major-7th|7]] and [[chromatic]] notes — feel like they need to go somewhere.' },
      { t: 'play', items: [{ label: '▶ Tension… (stops on the ♭5)', seq: [40, 40, 40, 46], gap: 0.3 }, { label: '▶ …and release (back to the root)', seq: [40, 40, 40, 46, 45, 43, 40], gap: 0.3 }] },
      { t: 'p', text: 'Riffs use tension for drama; solos end phrases on stable notes so they sound finished. When a tense note moves to a stable one, musicians say it **resolves**.' },
    ],
    see: ['root', 'riff', 'phrasing'],
  },

  // ======== CHORDS & SONGS ========
  {
    id: 'power-chord', group: 'chords', term: 'Power chord', aka: ['5 chord', 'E5', 'A5', 'fifth chord'],
    short: 'Root + 5th (often plus the root an octave up), written with a 5: E5, A5. The heavy rhythm-guitar chord.',
    body: [
      { t: 'p', text: 'A **power chord** is just the [[root]] and the [[perfect-5th|5th]] (7 frets above). Players usually add the root again an [[octave]] up. With no 3rd it\'s neither major nor minor, so it fits any riff — and it stays clear under heavy distortion where fuller chords turn to mush.' },
      { t: 'shape', from: 0, to: 9, notes: [[6, 5, 'R', 'root'], [5, 7, '5'], [4, 7, 'R', 'root']], caption: 'A5: index finger on the root (A), ring finger on the 5th, pinky on the octave.' },
      { t: 'p', text: 'The name comes from the root under your index finger. Move the shape so your index is on G (3rd fret, low E) and you\'re playing **G5**. With the root on the A string it works the same way: root on fret 3 = **C5**.' },
      { t: 'play', items: [{ label: '▶ A5', seq: [A5], drive: true }, { label: '▶ A5 → F5 → G5 → A5', seq: [A5, F5, G5, A5], gap: 0.8, drive: true }] },
    ],
    see: ['chord', 'perfect-5th', 'triad'],
  },
  {
    id: 'triad', group: 'chords', term: 'Triad', aka: ['three-note chord'],
    short: 'A three-note chord: root, 3rd and 5th. The 3rd makes it major or minor.',
    body: [
      { t: 'list', items: ['**Major triad**: R 3 5 (4 frets, then 3 more). A major = A C♯ E.', '**Minor triad**: R ♭3 5 (3 frets, then 4 more). A minor = A C E.', '**Diminished triad**: R ♭3 ♭5. B° = B D F.'] },
      { t: 'play', items: [{ label: '▶ Major', seq: [45, 49, 52, [45, 49, 52]], gap: 0.35 }, { label: '▶ Minor', seq: [45, 48, 52, [45, 48, 52]], gap: 0.35 }, { label: '▶ Diminished', seq: [47, 50, 53, [47, 50, 53]], gap: 0.35 }] },
    ],
    see: ['chord', 'major', 'minor', 'arpeggio'],
  },
  {
    id: 'chord-names', group: 'chords', term: 'Chord names', aka: ['chord symbols', 'Am', 'A7', 'sus', '°'],
    short: 'How chord symbols work: A = A major, Am = A minor, A5 = power chord, A7, A°, Asus4…',
    body: [
      { t: 'p', text: 'The letter is always the [[root]]. Everything after it describes the flavour:' },
      {
        t: 'table', head: ['Symbol', 'Say', 'Notes (in A)', 'Sound'],
        rows: [
          ['A', 'A major', 'A C♯ E', 'Bright'],
          ['Am', 'A minor', 'A C E', 'Dark'],
          ['A5', 'A five', 'A E', 'Heavy, neutral'],
          ['A7', 'A seven', 'A C♯ E G', 'Bluesy'],
          ['Am7', 'A minor seven', 'A C E G', 'Smooth, moody'],
          ['A°', 'A diminished', 'A C E♭', 'Tense, spooky'],
          ['Asus2 / Asus4', 'A sus two / four', 'A B E / A D E', 'Open, unresolved'],
        ],
      },
    ],
    see: ['chord', 'triad', 'power-chord'],
  },
  {
    id: 'diminished', group: 'chords', term: 'Diminished (°)', aka: ['°', 'dim'],
    short: 'A tense chord made of root, ♭3 and ♭5. Shown with a ° (B°).',
    body: [
      { t: 'p', text: 'A **diminished** triad stacks two minor 3rds: R ♭3 ♭5. It sounds tense and spooky and wants to move on. In a minor key it appears on the 2nd note (**ii°**): B° in A minor.' },
      { t: 'play', items: [{ label: '▶ B diminished', seq: [47, 50, 53, [47, 50, 53]], gap: 0.35 }] },
    ],
    see: ['triad', 'tritone', 'roman-numerals'],
  },
  {
    id: 'progression', group: 'chords', term: 'Chord progression', aka: ['changes'],
    short: 'The sequence of chords in a song section — e.g. Am → F → G.',
    body: [
      { t: 'p', text: 'A **chord progression** is the order the chords go in. Songs repeat a few progressions — one for the verse, another for the chorus — and riffs and solos are built over them.' },
      { t: 'p', text: 'Because the same progressions turn up in thousands of songs, musicians describe them with [[roman-numerals|Roman numerals]] so they work in any key.' },
    ],
    see: ['roman-numerals', 'key', 'chord'],
  },
  {
    id: 'roman-numerals', group: 'chords', term: 'Roman numerals (i, ♭VI, ♭VII…)', aka: ['i – ♭VI – ♭VII', 'chord numbers', 'numerals'],
    short: 'Chord numbers counted from the key\'s root. In A minor: i = Am, ♭VI = F, ♭VII = G.',
    body: [
      { t: 'p', text: 'Number each note of the key\'s scale from the [[root]] (1 to 7) and build a chord on it. Write the number in Roman numerals: **UPPER CASE = major chord, lower case = minor chord**, ° = [[diminished]]. A ♭ means the chord is built on a lowered note (compared with the major scale).' },
      {
        t: 'table', head: ['Numeral', 'Built on', 'In A minor', 'In E minor'],
        rows: [
          ['i', 'Root', 'Am', 'Em'],
          ['ii°', '2nd', 'B°', 'F♯°'],
          ['♭III', '♭3rd', 'C', 'G'],
          ['iv', '4th', 'Dm', 'Am'],
          ['v', '5th', 'Em', 'Bm'],
          ['♭VI', '♭6th', 'F', 'C'],
          ['♭VII', '♭7th', 'G', 'D'],
        ],
      },
      { t: 'p', text: 'So **i – ♭VI – ♭VII** means "the home chord, then the chord on the ♭6, then the chord on the ♭7". In A minor that\'s Am – F – G; in E minor it\'s Em – C – D. Rock and metal usually play them as [[power-chord|power chords]]: A5 – F5 – G5.' },
      { t: 'play', items: [{ label: '▶ i – ♭VI – ♭VII – i in A', seq: [A5, F5, G5, A5], gap: 0.8, drive: true }] },
      { t: 'tip', text: 'Why bother? Learn a progression once as numbers and you can play it in any key — just move the root.' },
      { t: 'link', to: '#/tool/jam', icon: '🥁', label: 'Hear progressions in the Jam Room' },
    ],
    see: ['progression', 'key', 'degree'],
  },
  {
    id: 'arpeggio', group: 'chords', term: 'Arpeggio', aka: ['broken chord'],
    short: 'A chord played one note at a time.',
    body: [
      { t: 'p', text: 'An **arpeggio** plays the notes of a chord one after another instead of all together. [[sweep-picking|Sweep picking]] and [[string-skipping|string skipping]] are fast ways to play them; slow arpeggios make great clean intros.' },
      { t: 'play', items: [{ label: '▶ A minor arpeggio', seq: [45, 52, 57, 60, 64, 60, 57, 52, 45], gap: 0.22 }] },
    ],
    see: ['chord', 'triad', 'sweep-picking'],
  },
  {
    id: 'harmony', group: 'chords', term: 'Harmony (twin leads)', aka: ['twin leads', 'harmonised'],
    short: 'Different notes sounding together — in metal, usually two guitars playing a melody a 3rd apart.',
    body: [
      { t: 'p', text: '**Harmony** is notes sounding together. **Twin-lead harmony** — a signature of classic and melodic metal — has a second guitar play the same melody a 3rd higher (sometimes a 4th, 5th or 6th), staying [[diatonic]] so it fits the key. That makes some of the 3rds [[minor-3rd|minor]] (3 frets) and some [[major-3rd|major]] (4 frets).' },
      { t: 'play', items: [{ label: '▶ Melody alone', seq: [52, 54, 55, 57], gap: 0.45 }, { label: '▶ With the harmony a 3rd above', seq: [[52, 55], [54, 57], [55, 59], [57, 60]], gap: 0.45 }] },
    ],
    see: ['diatonic', 'interval', 'minor-3rd'],
  },
  {
    id: 'pedal-point', group: 'chords', term: 'Pedal point', aka: ['pedal tone', 'pedal'],
    short: 'A note that keeps repeating — usually the open low string — while other notes move above it.',
    body: [
      { t: 'p', text: 'A **pedal point** (or pedal tone) is one note repeated over and over while a melody moves around it — in metal, most often the root on the open low string, chugged between the melody notes. (Pedals on higher strings work too.) The repeating root keeps the riff anchored while the other notes add [[tension]].' },
      { t: 'play', items: [{ label: '▶ Pedal on open E', seq: [40, 47, 40, 48, 40, 47, 40, 45], gap: 0.2, drive: true }] },
    ],
    see: ['riff', 'root', 'open-string'],
  },
  {
    id: 'riff', group: 'chords', term: 'Riff', aka: [],
    short: 'A short, catchy, repeated pattern — usually on the low strings — that a song is built around.',
    body: [
      { t: 'p', text: 'A **riff** is a short musical idea, usually 1–4 bars, repeated to drive a song. Rock and metal are riff music. Most riffs come from the [[pentatonic|minor pentatonic]] or [[minor|natural minor]] scale plus a few [[chromatic]] notes, played with [[power-chord|power chords]], [[palm-mute|palm muting]] and a strong rhythm.' },
      { t: 'tip', text: 'To write one: pick a root (open E), choose 3–4 notes from E minor pentatonic (E G A B D), give them an interesting rhythm, and repeat.' },
    ],
    see: ['lick', 'pedal-point', 'tension'],
  },
  {
    id: 'lick', group: 'chords', term: 'Lick', aka: [],
    short: 'A short lead-guitar phrase — the vocabulary solos are built from.',
    body: [
      { t: 'p', text: 'A **lick** is a short melodic phrase, a few beats long, usually from a scale like the minor pentatonic. Solos are made by stringing licks together with good [[phrasing]].' },
    ],
    see: ['phrasing', 'riff', 'pentatonic'],
  },
  {
    id: 'phrasing', group: 'chords', term: 'Phrasing', aka: ['question and answer'],
    short: 'How notes are shaped and spaced in a solo — like sentences in speech.',
    body: [
      { t: 'p', text: '**Phrasing** is the difference between playing notes and saying something. Think question and answer: play a short idea, pause, then reply with a variation that lands on the [[root]]. [[bend|Bends]], [[vibrato]], [[slide|slides]] and silence all count.' },
    ],
    see: ['lick', 'tension', 'vibrato'],
  },

  // ======== RHYTHM & TAB ========
  {
    id: 'tab', group: 'rhythm', term: 'Tab (tablature)', aka: ['tablature', 'how to read tab', 'P.M.', '⊓', 'V'],
    short: 'Six lines for six strings, numbers for frets. The top line is the thinnest (high e) string.',
    body: [
      { t: 'p', text: '**Tab** shows you *where* to play. Each line is a string — **top line = high e (thinnest), bottom line = low E (thickest)**. Each number is the [[fret]] to press; **0** is an [[open-string|open string]]. Read left to right; numbers stacked on top of each other are played together (a [[chord]]).' },
      { t: 'p', text: 'Fret Forge\'s tab adds a few extras:' },
      {
        t: 'list', items: [
          '**Numbers under the staff** (1 + 2 +, or 1 e + a): the [[counting|count]] — where each note falls in the [[beat]].',
          '**⊓ and V above the staff**: [[pick-strokes|pick direction]] — ⊓ = down, V = up.',
          '**P.M. - - -**: [[palm-mute|palm mute]] those notes.',
          '**h**, **p**, **/** between notes: [[hammer-on]], [[pull-off]], [[slide]].',
          '**full** or **½** above a note: [[bend]] it up a whole or half step.',
          '**~** = [[vibrato]], **x** = [[dead-note|dead note]], **>** = [[accent]].',
          '**Vertical lines** split the music into [[bar|bars]].',
        ],
      },
      { t: 'tip', text: 'Text tabs from websites use the same idea with dashes: e|---5---| means 5th fret on the high e. They usually don\'t show rhythm — listen to the song for the timing.' },
    ],
    see: ['counting', 'pick-strokes', 'string-names'],
  },
  {
    id: 'beat', group: 'rhythm', term: 'Beat', aka: ['pulse'],
    short: 'The steady pulse you tap your foot to.',
    body: [
      { t: 'p', text: 'The **beat** is the regular pulse of the music — what you nod your head or tap your foot to. The [[bpm|tempo]] says how fast the beats go; a metronome click marks each one.' },
      { t: 'play', items: [{ label: '▶ Four beats at 100 BPM', seq: [40, 40, 40, 40], gap: 0.6 }] },
    ],
    see: ['bpm', 'bar', 'counting'],
  },
  {
    id: 'bar', group: 'rhythm', term: 'Bar (measure)', aka: ['measure', 'bar line'],
    short: 'A group of beats — usually 4. Tab marks bars with vertical lines.',
    body: [
      { t: 'p', text: 'Beats are grouped into **bars** (also called measures), usually of 4 beats: "**1** 2 3 4, **1** 2 3 4…". The first beat of each bar — "the one" — feels strongest, and riffs and chord changes usually start there. In tab, vertical lines separate the bars.' },
    ],
    see: ['time-signature', 'beat', 'counting'],
  },
  {
    id: 'time-signature', group: 'rhythm', term: 'Time signature (4/4)', aka: ['4/4', '3/4', '6/8', 'meter'],
    short: 'How many beats are in a bar. 4/4 = four beats per bar.',
    body: [
      { t: 'p', text: 'The **time signature** says how bars are counted. **4/4** (four beats per bar) is used by the vast majority of rock and metal. You\'ll also meet 3/4 (waltz feel), 6/8 or 12/8 (a rolling, [[triplet]] feel, as in a shuffle) and odd meters like 7/8 in progressive metal.' },
    ],
    see: ['bar', 'beat', 'triplet'],
  },
  {
    id: 'bpm', group: 'rhythm', term: 'BPM (tempo)', aka: ['tempo', 'beats per minute'],
    short: 'Beats per minute — the speed. 60 BPM = one beat per second.',
    body: [
      { t: 'p', text: '**BPM** (beats per minute) measures tempo. 60 BPM is one beat per second; 120 BPM is two. Ballads sit around 60–80, mid-tempo rock 100–130, thrash and punk 160–200+.' },
      { t: 'tip', text: 'Build speed by finding the fastest tempo you can play *cleanly*, then raising it a few BPM at a time. The Speed Trainer does this for you.' },
    ],
    see: ['beat', 'note-lengths', 'subdivision'],
  },
  {
    id: 'note-lengths', group: 'rhythm', term: 'Note lengths (quarter, eighth, sixteenth)', aka: ['eighth notes', 'sixteenth notes', 'quarter notes', 'eighths', 'sixteenths'],
    short: 'Quarter, eighth and sixteenth notes: 1, 2 or 4 notes per beat.',
    body: [
      {
        t: 'table', head: ['Name', 'Notes per beat', 'Count it', 'Feels like'],
        rows: [
          ['Quarter note', '1', '1 2 3 4', 'Marching'],
          ['Eighth note', '2', '1 & 2 & 3 & 4 &', 'Driving rock and punk'],
          ['Triplet', '3', '1 trip-let 2 trip-let', 'Rolling shuffle'],
          ['Sixteenth note', '4', '1 e & a 2 e & a', 'Fast thrash picking, tremolo'],
        ],
      },
      { t: 'play', items: [{ label: '▶ Quarters', seq: [40, 40, 40, 40], gap: 0.6 }, { label: '▶ Eighths', seq: [40, 40, 40, 40, 40, 40, 40, 40], gap: 0.3 }, { label: '▶ Sixteenths', seq: [40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40], gap: 0.15 }] },
      { t: 'p', text: 'So at 100 BPM, sixteenths are 400 notes a minute — which is why a riff can sound fast at "only" 100 BPM.' },
    ],
    see: ['counting', 'triplet', 'subdivision'],
  },
  {
    id: 'counting', group: 'rhythm', term: 'Counting rhythm', aka: ['1 e & a', '1 & 2 &', 'count'],
    short: 'Saying the rhythm out loud: "1 & 2 &" for eighths, "1 e & a" for sixteenths.',
    body: [
      { t: 'p', text: 'Counting locks your playing to the beat. Numbers land **on** the beat; the syllables in between mark the [[subdivision|subdivisions]]:' },
      { t: 'list', items: ['Eighths: **1** & **2** & **3** & **4** &', 'Sixteenths: **1** e & a **2** e & a **3** e & a **4** e & a', 'Triplets: **1** trip-let **2** trip-let…'] },
      { t: 'p', text: 'Fret Forge prints the count under every tab (1 + 2 +), so you can see which part of the beat each note falls on.' },
      { t: 'tip', text: 'If a rhythm is confusing, say the count out loud while you play it slowly. Clapping it first helps too.' },
    ],
    see: ['note-lengths', 'beat', 'gallop'],
  },
  {
    id: 'triplet', group: 'rhythm', term: 'Triplet', aka: ['sextuplet', 'triplets'],
    short: 'Three evenly spaced notes in the space of one beat — a rolling feel.',
    body: [
      { t: 'p', text: 'A **triplet** squeezes three equal notes into one beat: "**1**-trip-let **2**-trip-let". Triplets give shuffles their swing, and make [[three-nps|3-notes-per-string]] runs line up with the beat — one string per beat. **Sextuplets** are double-speed triplets: six notes per beat.' },
      { t: 'play', items: [{ label: '▶ Triplets', seq: [40, 43, 45, 40, 43, 45, 40, 43, 45, 40], gap: 0.2 }] },
    ],
    see: ['note-lengths', 'counting', 'three-nps'],
  },
  {
    id: 'rest', group: 'rhythm', term: 'Rest', aka: ['silence', 'gap'],
    short: 'A written silence. In tab, a gap where no note is played.',
    body: [
      { t: 'p', text: 'A **rest** is a silence of a set length. Rests make rhythm — breakdowns depend on them. [[muting|Mute]] the strings with your palm or fretting hand so the silence really is silent.' },
    ],
    see: ['palm-mute', 'muting', 'syncopation'],
  },
  {
    id: 'subdivision', group: 'rhythm', term: 'Subdivision', aka: ['subdivisions'],
    short: 'Splitting each beat into smaller equal parts: 2 (eighths), 3 (triplets) or 4 (sixteenths).',
    body: [
      { t: 'p', text: 'Subdividing means feeling the small pulses *inside* each beat. Set the metronome\'s subdivision to eighths or sixteenths and you hear every one — the best cure for rushing and dragging.' },
    ],
    see: ['counting', 'note-lengths', 'bpm'],
  },
  {
    id: 'syncopation', group: 'rhythm', term: 'Syncopation', aka: ['off-beat', 'groove'],
    short: 'Playing notes off the beat — between the counts — to create groove.',
    body: [
      { t: 'p', text: '**Syncopation** puts notes on the "&", "e" or "a" instead of on the numbers, often with a [[rest]] on the beat. It makes riffs groove and lurch — breakdowns are full of it.' },
    ],
    see: ['counting', 'rest', 'accent'],
  },
  {
    id: 'count-in', group: 'rhythm', term: 'Count-in', aka: [],
    short: 'A bar of clicks before the music starts, so you come in on time.',
    body: [
      { t: 'p', text: 'The **count-in** plays one [[bar]] of clicks ("1, 2, 3, 4") before an exercise starts, so you feel the tempo before you play.' },
    ],
    see: ['beat', 'bar', 'bpm'],
  },
  {
    id: 'gallop', group: 'rhythm', term: 'Gallop', aka: ['galloping rhythm', 'dum da-da'],
    short: 'The "dum da-da" rhythm: one eighth note followed by two sixteenths.',
    body: [
      { t: 'p', text: 'The **gallop** sounds like a galloping horse: **one long, two short** — "dum da-da". Counted in sixteenths, the notes land on **1**, **&** and **a** (skipping "e"). Classic metal and thrash use it constantly. Pick it down, down-up.' },
      { t: 'play', items: [{ label: '▶ Gallop on open E', drive: true, muted: true, seq: [40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40, 40], durs: [0.3, 0.15, 0.15, 0.3, 0.15, 0.15, 0.3, 0.15, 0.15, 0.3, 0.15, 0.15, 0.3] }] },
    ],
    see: ['note-lengths', 'counting', 'pick-strokes'],
  },

  // ======== TECHNIQUE ========
  {
    id: 'pick-strokes', group: 'technique', term: 'Downstroke ⊓ / Upstroke V', aka: ['⊓', 'V', 'pick direction', 'downstroke', 'upstroke'],
    short: '⊓ = downstroke (pick moves towards the floor). V = upstroke (towards the ceiling).',
    body: [
      { t: 'p', text: 'Fret Forge shows the pick direction above each note. **⊓ = downstroke**: the pick moves down, towards the floor. **V = upstroke**: it moves up, towards the ceiling. (These symbols are borrowed from violin bowing.)' },
      { t: 'list', items: ['Downstrokes sound heavier and more even.', 'Upstrokes are lighter — practise until they match.', 'In [[alternate-picking|alternate picking]], downstrokes usually land on the beat and upstrokes between beats.'] },
    ],
    see: ['alternate-picking', 'downpicking', 'economy-picking'],
  },
  {
    id: 'alternate-picking', group: 'technique', term: 'Alternate picking', aka: [],
    short: 'Strictly alternating down and up strokes: ⊓ V ⊓ V.',
    body: [
      { t: 'p', text: '**Alternate picking** never repeats a direction: down, up, down, up. Keep the hand moving steadily — downstrokes on the beat, upstrokes on the "&" — even when it skips a note, like a drummer\'s hi-hat. It\'s the foundation of fast picking and [[tremolo-picking]].' },
    ],
    see: ['pick-strokes', 'economy-picking', 'tremolo-picking'],
  },
  {
    id: 'downpicking', group: 'technique', term: 'Downpicking', aka: ['all downstrokes'],
    short: 'Playing every note with a downstroke — heavier and more aggressive.',
    body: [
      { t: 'p', text: '**Downpicking** uses only downstrokes. It sounds tighter and heavier than alternate picking, which is why thrash rhythm players use it even at high tempos. It takes stamina: stay loose and build up gradually.' },
    ],
    see: ['pick-strokes', 'palm-mute'],
  },
  {
    id: 'economy-picking', group: 'technique', term: 'Economy picking', aka: [],
    short: 'Alternate picking, except when changing strings in the direction the pick is already moving — then one stroke goes through both.',
    body: [
      { t: 'p', text: 'With **economy picking**, you alternate pick on each string, but when you cross to the next string in the same direction the pick is already travelling, you keep going in one smooth stroke instead of reversing. Fewer movements = more speed.' },
    ],
    see: ['alternate-picking', 'sweep-picking'],
  },
  {
    id: 'sweep-picking', group: 'technique', term: 'Sweep picking', aka: ['sweeping'],
    short: 'One pick motion across several strings, one note per string — used for fast arpeggios.',
    body: [
      { t: 'p', text: '**Sweep picking** drags the pick across the strings in one motion, like a slow strum where only one note rings at a time. Each fretting finger lifts as soon as its note has sounded. It\'s used for fast [[arpeggio|arpeggios]] in shred and melodic metal.' },
    ],
    see: ['arpeggio', 'economy-picking'],
  },
  {
    id: 'tremolo-picking', group: 'technique', term: 'Tremolo picking', aka: [],
    short: 'Picking each note very fast and continuously with alternate picking.',
    body: [
      { t: 'p', text: '**Tremolo picking** repeats each note rapidly with [[alternate-picking|alternate picking]], turning a melody into a wall of sound. Keep the picking even while the fretting hand changes notes exactly on the beat.' },
    ],
    see: ['alternate-picking', 'note-lengths'],
  },
  {
    id: 'palm-mute', group: 'technique', term: 'Palm muting (P.M.)', aka: ['P.M.', 'chug', 'palm mute'],
    short: 'Resting the edge of your picking hand on the strings at the bridge for a tight "chug". Marked P.M. in tab.',
    body: [
      { t: 'p', text: '**Palm muting** — marked **P.M.** with a dashed line in tab — means resting the fleshy edge of your picking hand on the strings right where they leave the bridge. Notes become short, tight and percussive: the metal **chug**.' },
      { t: 'list', items: ['Too far towards the neck: a dead thud.', 'Too far back (on the bridge): no muting.', 'Just right: punchy, but you can still hear the pitch.'] },
    ],
    see: ['downpicking', 'muting', 'rest'],
  },
  {
    id: 'muting', group: 'technique', term: 'Muting', aka: ['string noise'],
    short: 'Stopping the strings you\'re not playing from ringing.',
    body: [
      { t: 'p', text: 'Distortion amplifies every stray string, so clean playing is mostly **muting**: the picking palm rests lightly on the thicker (lower) strings you aren\'t playing, and spare fretting fingers lightly touch the thinner (higher) ones. Silence between notes matters as much as the notes.' },
    ],
    see: ['palm-mute', 'rest', 'dead-note'],
  },
  {
    id: 'dead-note', group: 'technique', term: 'Dead note (x)', aka: ['x', 'muted note', 'ghost note'],
    short: 'A muted, pitchless "chk". Written as x in tab.',
    body: [
      { t: 'p', text: 'A **dead note** (x in tab) is picked while your fretting hand touches the string without pressing it down. You get a percussive click with no pitch — great for rhythm.' },
    ],
    see: ['muting', 'palm-mute'],
  },
  {
    id: 'accent', group: 'technique', term: 'Accent (>)', aka: ['>'],
    short: 'Play this note louder. Shown as > in tab.',
    body: [
      { t: 'p', text: 'An **accent** (>) means hit that note harder. Accents shape the groove — accenting the first note of each group of four helps you lock to the beat.' },
    ],
    see: ['syncopation', 'counting'],
  },
  {
    id: 'hammer-on', group: 'technique', term: 'Hammer-on (h)', aka: ['h'],
    short: 'Sounding a note by slamming a finger onto the fret without picking. Shown as h in tab.',
    body: [
      { t: 'p', text: 'Pick a note, then bring another finger down hard on a higher fret of the same string: the new note sounds without picking. In tab: **5h7**.' },
    ],
    see: ['pull-off', 'legato'],
  },
  {
    id: 'pull-off', group: 'technique', term: 'Pull-off (p)', aka: ['p'],
    short: 'Sounding a lower note by flicking a fretting finger off the string. Shown as p in tab.',
    body: [
      { t: 'p', text: 'With two fingers down on one string, pick, then pull the higher finger off with a small sideways flick so the lower note sounds. In tab: **7p5**.' },
    ],
    see: ['hammer-on', 'legato'],
  },
  {
    id: 'legato', group: 'technique', term: 'Legato', aka: [],
    short: 'Smooth, connected notes — mostly hammer-ons and pull-offs instead of picking.',
    body: [
      { t: 'p', text: '**Legato** means smooth and connected. On guitar it means sounding most notes with [[hammer-on|hammer-ons]] and [[pull-off|pull-offs]] instead of picking each one. It builds fretting-hand strength and gives a fluid sound.' },
    ],
    see: ['hammer-on', 'pull-off', 'slide'],
  },
  {
    id: 'slide', group: 'technique', term: 'Slide (/)', aka: ['/'],
    short: 'Gliding a fretted finger to another fret while the note rings. Shown as / in tab.',
    body: [
      { t: 'p', text: 'Pick a note and keep the pressure on while you glide to the new fret: the pitch moves smoothly. In tab, **5/7** slides up and **7\\5** slides down.' },
      { t: 'play', items: [{ label: '▶ Slide up 5 → 7', seq: [{ m: 52, slideFrom: 50 }] }] },
    ],
    see: ['legato', 'phrasing'],
  },
  {
    id: 'bend', group: 'technique', term: 'Bend', aka: ['full', '½', 'b'],
    short: 'Pushing the string sideways to raise the pitch. "full" = up a whole step (2 frets), "½" = a half step.',
    body: [
      { t: 'p', text: 'A **bend** raises a note by pushing the string across the fret. A **full** bend goes up a [[whole-step|whole step]] — the pitch of 2 frets higher. A **½** bend goes up one fret\'s worth. Always bend *to* a target: play the target note first, then match it.' },
      { t: 'list', items: ['Use your ring finger, with the middle and index fingers behind it for strength.', 'Push from the wrist, like turning a key — not just with the finger.'] },
      { t: 'play', items: [{ label: '▶ Target note (G string, fret 9)', seq: [64] }, { label: '▶ Full bend from fret 7 to match it', seq: [{ m: 62, bend: 2 }] }] },
    ],
    see: ['vibrato', 'whole-step', 'phrasing'],
  },
  {
    id: 'vibrato', group: 'technique', term: 'Vibrato (~)', aka: ['~'],
    short: 'A repeated small bend and release that makes a held note sing. Shown as ~.',
    body: [
      { t: 'p', text: '**Vibrato** is a quick, repeated small [[bend]] and release on a held note. It makes notes sing and sustain — and every great player\'s vibrato is recognisable. Aim for an even speed and width.' },
      { t: 'play', items: [{ label: '▶ Without vibrato', seq: [57] }, { label: '▶ With vibrato', seq: [{ m: 57, vibrato: true }] }] },
    ],
    see: ['bend', 'phrasing'],
  },
  {
    id: 'string-skipping', group: 'technique', term: 'String skipping', aka: [],
    short: 'Jumping over a string to play wide intervals.',
    body: [
      { t: 'p', text: '**String skipping** jumps over a string to reach wider intervals — great for [[arpeggio|arpeggios]] and modern-sounding licks. Your picking hand has to land precisely, so start slowly.' },
    ],
    see: ['arpeggio', 'alternate-picking'],
  },
];

export const TERM_BY_ID = Object.fromEntries(TERMS.map((t) => [t.id, t]));

/** Glossary ids referenced as [[id]] or [[id|label]] in a piece of text. */
export function termsIn(text) {
  const out = [];
  const re = /\[\[([a-z0-9-]+)(?:\|[^\]]*)?\]\]/g;
  let m;
  while ((m = re.exec(String(text)))) out.push(m[1]);
  return out;
}
