// Built-in exercises and riffs. Every riff here is an original composition written for
// Fret Forge to drill the techniques used in rock and metal - none are copied from songs.
//
// cat:  warmup | picking | fretting | riff | lead
// hand: pick (picking hand focus) | fret (fretting hand focus) | both
import { scalePosition } from '../lib/theory.js';

// Power chord shapes (root, fifth, octave)
const PC = {
  E5: '6:0+5:2+4:2', F5: '6:1+5:3+4:3', 'F#5': '6:2+5:4+4:4', G5: '6:3+5:5+4:5', 'G#5': '6:4+5:6+4:6', A5: '6:5+5:7+4:7',
  Bb5: '6:6+5:8+4:8', B5: '6:7+5:9+4:9', C5: '6:8+5:10+4:10', D5: '6:10+5:12+4:12',
  // root on the A string
  A5r: '5:0+4:2+3:2', B5r: '5:2+4:4+3:4', C5r: '5:3+4:5+3:5', D5r: '5:5+4:7+3:7', E5r: '5:7+4:9+3:9',
  // full chords
  Eopen: '6:0+5:2+4:2+3:1+2:0+1:0', Emopen: '6:0+5:2+4:2+3:0+2:0+1:0',
  Aopen: '5:0+4:2+3:2+2:2+1:0', Amopen: '5:0+4:2+3:2+2:1+1:0',
};
const ch = (str) => str.replace(/\{([\w#]+)\}/g, (_, k) => {
  if (!PC[k]) throw new Error('Unknown chord ' + k);
  return PC[k];
});
const rep = (s, n) => Array(n).fill(s).join(' ');
const bars = (...b) => b.join(' | ');

function chunk(toks, n) {
  const out = [];
  for (let i = 0; i < toks.length; i += n) out.push(toks.slice(i, i + n).join(' '));
  return out.join(' | ');
}
function pad(toks, n) {
  const t = [...toks];
  while (t.length % n) t.push('_');
  return t;
}
const tok = (n, mod = '') => `${n.s}:${n.f}${mod}`;

// Ascending then descending through a scale position.
function upDown(key, scale, deg, nps, grid, minFret = 0) {
  const pos = scalePosition(key, scale, deg, nps, undefined, minFret);
  const seq = [...pos, ...[...pos].reverse().slice(1)];
  return chunk(pad(seq.map((n) => tok(n)), grid), grid);
}

function legatoRun(key, scale, deg, grid) {
  const pos = scalePosition(key, scale, deg, 3);
  const up = pos.map((n, i) => tok(n, i > 0 && pos[i - 1].s === n.s ? 'h' : ''));
  const rev = [...pos].reverse();
  const down = rev.map((n, i) => tok(n, i > 0 && rev[i - 1].s === n.s ? 'p' : ''));
  return chunk(pad([...up, ...down], grid), grid);
}

function fours(key, scale, deg, nps) {
  const pos = scalePosition(key, scale, deg, nps);
  const t = [];
  for (let i = 0; i + 3 < pos.length; i++) for (let k = 0; k < 4; k++) t.push(tok(pos[i + k]));
  return chunk(pad(t, 16), 16);
}

function stringPairs(key, scale) {
  const pos = scalePosition(key, scale, 0, 3);
  const t = [];
  for (let st = 0; st < 5; st++) for (let k = 0; k < 6; k++) t.push(tok(pos[st * 3 + k]));
  const top = [...pos].reverse().slice(0, 6);
  top.forEach((n) => t.push(tok(n)));
  return chunk(pad(t, 12), 12);
}

function chromatic(from, order) {
  const t = [];
  for (let s = 6; s >= 1; s--) for (const o of order) t.push(`${s}:${from + o}`);
  for (let s = 1; s <= 6; s++) for (const o of [...order].reverse()) t.push(`${s}:${from + o}`);
  return chunk(t, 8);
}

// Economy picking for upDown() over a 3-notes-per-string shape (6 strings × 3 notes, then back down
// without repeating the top note). Ascending: down-up-down on each string, sweeping down onto the next.
// Descending: the last two notes on the top string alternate (up, down), then every string is
// up-down-up, sweeping up onto the next. A direction only repeats when the pick crosses to a new string.
const econPick = (n) => {
  const up = 'DUD'.repeat(6);
  const down = 'UD' + 'UDU'.repeat(5);
  return (up + down).slice(0, n);
};

export const EXERCISES = [
  // ---------------- Warm-ups ----------------
  {
    id: 'chromatic-1234', title: 'Chromatic Crawl 1-2-3-4', cat: 'warmup', hand: 'both', level: 1, grid: 8, bpm: [60, 140], picking: 'alt',
    tab: chromatic(5, [0, 1, 2, 3]),
    tips: ['One finger per fret: index on 5, middle on 6, ring on 7, pinky on 8.', 'Keep fingers hovering close to the strings — no flying fingers.', 'Strict [[alternate-picking|alternate picking]]: down, up, down, up, even when you change strings.'],
  },
  {
    id: 'spider-walk', title: 'Spider Walk 1-3-2-4', cat: 'warmup', hand: 'fret', level: 1, grid: 8, bpm: [50, 120], picking: 'alt',
    tab: chromatic(5, [0, 2, 1, 3]),
    tips: ['The 1-3-2-4 order breaks finger habits and builds independence.', 'Leave finger 1 down while you play 3, then lift only what you must.', 'Slow and even beats fast and sloppy.'],
  },
  {
    id: 'pick-wakeup', title: 'Picking Hand Wake-Up', cat: 'warmup', hand: 'pick', level: 1, grid: 16, bpm: [60, 130], picking: 'alt',
    tab: bars(
      `${rep('6:0', 4)} ${rep('5:0', 4)} ${rep('4:0', 4)} ${rep('3:0', 4)}`,
      `${rep('2:0', 4)} ${rep('1:0', 4)} ${rep('2:0', 4)} ${rep('3:0', 4)}`,
      `${rep('4:0', 4)} ${rep('5:0', 4)} ${rep('6:0', 4)} ${rep('5:0', 4)}`,
      `${rep('6:0', 2)} ${rep('5:0', 2)} ${rep('4:0', 2)} ${rep('3:0', 2)} ${rep('2:0', 2)} ${rep('1:0', 2)} 2:0 3:0 4:0 5:0`,
    ),
    tips: ['Open strings only, so all your focus goes to the picking hand.', 'Mute strings you are not playing with the palm and spare fretting fingers.', 'Small pick movements: the pick should barely clear the string.'],
  },
  {
    id: 'stretch-warmup', title: 'Stretch & Spread', cat: 'warmup', hand: 'fret', level: 2, grid: 12, bpm: [50, 110], picking: 'alt',
    tab: (() => {
      const t = [];
      for (let s = 6; s >= 1; s--) t.push(`${s}:5`, `${s}:7`, `${s}:9`);
      for (let s = 1; s <= 6; s++) t.push(`${s}:9`, `${s}:7`, `${s}:5`);
      return chunk(t, 12);
    })(),
    tips: ['Fingers 1, 2 and 4 cover a five-fret span — the shape behind 3-notes-per-string scales.', 'Keep your thumb low behind the neck to open up the hand.', 'If it hurts, stop and move the exercise higher up the neck where frets are closer.'],
  },
  {
    id: 'finger-trills', title: 'Finger Independence Trills', cat: 'warmup', hand: 'fret', level: 1, grid: 16, bpm: [50, 110], picking: 'alt',
    tab: bars(
      `3:5 ${rep('3:6h 3:5p', 7)} 3:6h`,
      `3:5 ${rep('3:7h 3:5p', 7)} 3:7h`,
      `3:5 ${rep('3:8h 3:5p', 7)} 3:8h`,
      `3:6 ${rep('3:8h 3:6p', 7)} 3:8h`,
    ),
    tips: ['Pick only the first note of each bar — the fretting hand does the rest.', 'Hammer from the knuckle with a firm, short motion.', 'Pull-offs are a small sideways flick, not a lift.'],
  },

  // ---------------- Unit 1 ----------------
  {
    id: 'power-shifter', title: 'Power Chord Shifter', cat: 'riff', hand: 'both', level: 1, grid: 8, bpm: [70, 150], picking: 'down',
    tab: ch(bars(
      '{E5} {E5} {E5} {E5} {G5} {G5} {A5} {A5}',
      '{E5} {E5} {E5} {E5} {C5} {C5} {B5} {B5}',
      '{E5} {E5} {E5} {E5} {G5} {G5} {A5} {A5}',
      '{E5} {E5} {D5r} {D5r} {C5r} _ {B5r} _',
    )),
    tips: ['Keep the shape locked — move your whole arm, not individual fingers.', 'Release pressure slightly while shifting so the chord doesn\'t "squeal" between frets.', 'Your fretting-hand index finger can lightly touch the higher strings to mute them.'],
  },
  {
    id: 'chug-builder', title: 'Chug Builder', cat: 'picking', hand: 'pick', level: 1, grid: 8, bpm: [80, 170], picking: 'down',
    tab: ch(bars(
      '6:0m 6:0m 6:0m 6:0m 6:0m 6:0m {G5}> {A5}>',
      '6:0m 6:0m 6:0m 6:0m 6:0m 6:0m {C5}> {B5}>',
      '6:0m 6:0m 6:0m 6:0m 6:0m 6:0m {G5}> {A5}>',
      '6:0m 6:0m 6:0m 6:0m {D5}> _ {C5}> _',
    )),
    tips: ['Rest the edge of your picking palm on the strings right where they meet the bridge.', 'Too far forward = dead thud; too far back = no mute. Find the "chug" sweet spot.', 'Lift the palm off for the accented chords so they ring out — that contrast is the whole trick.'],
  },
  {
    id: 'downstroke-endurance', title: 'Downstroke Endurance', cat: 'picking', hand: 'pick', level: 2, grid: 8, bpm: [100, 200], picking: 'down',
    tab: bars(
      rep('6:0m', 8),
      rep('6:0m', 8),
      '6:0m 6:0m 6:3m 6:0m 6:0m 6:5m 6:0m 6:6m',
      '6:0m 6:0m 6:5m 6:0m 6:3m 6:0m 6:2m 6:1m',
    ),
    tips: ['Thrash-style downpicking comes from the wrist with a little help from the forearm — stay loose.', 'If your forearm burns, drop 10 BPM. Tension is the enemy of speed.', 'Work in short bursts: 30 seconds on, 30 seconds off.'],
  },
  {
    id: 'string-shuttle', title: 'Single-String Shuttle', cat: 'picking', hand: 'pick', level: 1, grid: 16, bpm: [60, 160], picking: 'alt',
    tab: bars(
      rep('2:5 2:7 2:8 2:7', 4),
      rep('2:7 2:8 2:10 2:8', 4),
      rep('2:8 2:10 2:12 2:10', 4),
      '2:12 2:10 2:8 2:7 2:10 2:8 2:7 2:5 2:8 2:7 2:5 2:7 2:5 _ _ _',
    ),
    tips: ['Strict down-up-down-up. Never two downstrokes in a row.', 'Watch your pick: it should stay angled slightly and move the same distance both ways.', 'Accent the first note of every group of four to lock in with the click.'],
  },

  // ---------------- Unit 2: Riff Workshop ----------------
  {
    id: 'gallop-engine', title: 'Gallop Engine', cat: 'riff', hand: 'pick', level: 2, grid: 16, bpm: [70, 170], picking: 'alt', style: 'Thrash / NWOBHM gallop',
    tab: ch(bars(
      '6:0m _ 6:0m 6:0m 6:0m _ 6:0m 6:0m 6:0m _ 6:0m 6:0m {G5} _ {A5} _',
      '6:0m _ 6:0m 6:0m 6:0m _ 6:0m 6:0m 6:0m _ 6:0m 6:0m {C5} _ {B5} _',
      '6:0m _ 6:0m 6:0m 6:0m _ 6:0m 6:0m 6:0m _ 6:0m 6:0m {G5} _ {A5} _',
      '6:0m _ 6:0m 6:0m {G5} _ {G5} {G5} {A5} _ {A5} {A5} {B5} _ {B5} {B5}',
    )),
    tips: ['The gallop is "dum da-da": [[note-lengths|one eighth note then two sixteenths]].', 'Pick it Down, Down-Up. Your hand keeps moving in sixteenths even when it misses the string.', 'Keep the palm mute even so all three notes are the same volume.'],
  },
  {
    id: 'pedal-point', title: 'Pedal to the Metal', cat: 'riff', hand: 'both', level: 2, grid: 16, bpm: [60, 160], picking: 'alt', style: 'Pedal-point thrash riff',
    tab: bars(
      '6:0m 6:7 6:0m 6:5 6:0m 6:7 6:0m 6:8 6:0m 6:7 6:0m 6:5 6:0m 6:3 6:0m 6:5',
      '6:0m 5:5 6:0m 5:7 6:0m 5:8 6:0m 5:7 6:0m 5:5 6:0m 6:8 6:0m 6:7 6:0m 6:5',
      '6:0m 6:7 6:0m 6:5 6:0m 6:7 6:0m 6:8 6:0m 6:7 6:0m 6:5 6:0m 6:3 6:0m 6:5',
      '6:0m 5:5 6:0m 5:7 6:0m 5:8 6:0m 5:10 5:8 5:7 5:5 6:8 6:7 6:5 6:3 6:2',
    ),
    tips: ['The open E "[[pedal-point|pedal]]" is palm muted, the melody notes ring a little more.', 'Alternate picking throughout — the open string is always a downstroke.', 'The last bar is a chromatic-flavoured run back home. Nail it slowly first.'],
  },
  {
    id: 'punk-drive', title: 'Street Anthem Drive', cat: 'riff', hand: 'pick', level: 1, grid: 8, bpm: [120, 200], picking: 'down', style: 'Melodic punk / hardcore',
    tab: ch(bars(
      rep('{E5}', 8),
      rep('{C5}', 8),
      rep('{G5}', 8),
      `${rep('{D5r}', 6)} {D5r}> -`,
    )),
    tips: ['Fast, even downstrokes: this is all about stamina and consistency.', 'Mute the open strings by letting the underside of your fretting fingers touch them.', 'Try it palm-muted for a "verse" and open for a "chorus".'],
  },
  {
    id: 'fuzz-boogie', title: 'Fuzz Boogie', cat: 'riff', hand: 'both', level: 2, grid: 8, bpm: [80, 150], picking: 'alt', style: '70s-flavoured stoner rock',
    tab: ch(bars(
      '6:0 6:0 6:3 6:5 5:2 5:0 6:3 6:0',
      '6:0 6:0 6:3 6:5 5:2 5:5 5:2 5:0',
      '4:2 4:0 5:2 5:0 6:3 6:0 6:3 6:5',
      '6:3b1 _ 6:0 _ {E5} _ _ _',
    )),
    tips: ['Built from the [[pentatonic|E minor pentatonic scale]] with open strings — the backbone of blues-based hard rock.', 'Let the notes ring into each other a little for that fat, fuzzy vibe.', 'The ½ bend on the low E is a tiny push — just enough to make it "cry".'],
  },
  {
    id: 'breakdown-builder', title: 'Breakdown Builder', cat: 'riff', hand: 'pick', level: 2, grid: 16, bpm: [70, 120], picking: 'down', style: 'Metalcore breakdown',
    tab: ch(bars(
      '6:0m - 6:0m - - - 6:0m 6:0m - - 6:0m - {F5}> _ _ _',
      '6:0m - 6:0m - - - 6:0m 6:0m - - 6:0m - {G5}> _ {F5}> _',
      '6:0m - 6:0m - - - 6:0m 6:0m - - 6:0m - {F5}> _ _ _',
      `${rep('6:0m', 8)} {Bb5}> _ _ _ {A5}> _ _ _`,
    )),
    tips: ['The rests are as important as the notes — stop the string dead with your palm.', 'F5 is the [[minor-2nd|flat 2nd]] of E: that half-step rub is what makes it sound heavy.', 'Count the sixteenths out loud ("1 e & a") until the [[syncopation]] feels natural.'],
  },
  {
    id: 'tremolo-storm', title: 'Tremolo Storm', cat: 'picking', hand: 'pick', level: 2, grid: 16, bpm: [60, 170], picking: 'alt', style: 'Tremolo-picked melody',
    tab: bars(
      `${rep('5:7', 4)} ${rep('5:5', 4)} ${rep('5:3', 4)} ${rep('5:2', 4)}`,
      `${rep('5:3', 4)} ${rep('5:2', 4)} ${rep('5:0', 4)} ${rep('5:2', 4)}`,
      `${rep('4:2', 4)} ${rep('4:5', 4)} ${rep('4:4', 4)} ${rep('4:5', 4)}`,
      `${rep('4:4', 4)} ${rep('4:2', 4)} ${rep('4:1', 4)} ${rep('4:2', 4)}`,
    ),
    tips: ['[[tremolo-picking|Tremolo picking]] = fast, even [[alternate-picking|alternate picking]] on each note.', 'Pick from the wrist with a relaxed grip; hold the pick lightly.', 'Change notes exactly on the beat — the fretting hand must sync with the pick.'],
  },

  // ---------------- Unit 3: Fretboard ----------------
  {
    id: 'natural-walk', title: 'Natural Notes Walk', cat: 'fretting', hand: 'fret', level: 1, grid: 8, bpm: [50, 110], picking: 'alt',
    tab: bars(
      '6:0 6:1 6:3 6:5 6:7 6:8 6:10 6:12',
      '6:12 6:10 6:8 6:7 6:5 6:3 6:1 6:0',
      '5:0 5:2 5:3 5:5 5:7 5:8 5:10 5:12',
      '5:12 5:10 5:8 5:7 5:5 5:3 5:2 5:0',
    ),
    tips: ['Say each note name out loud: E F G A B C D E on the low E string.', 'Notice the gaps: there is no note between E–F and B–C, so they sit one fret apart.', 'Then do the A string: A B C D E F G A.'],
  },
  {
    id: 'octave-leaps', title: 'Octave Leaps', cat: 'fretting', hand: 'fret', level: 1, grid: 8, bpm: [60, 130], picking: 'alt',
    tab: bars(
      '6:5 4:7 6:7 4:9 6:8 4:10 6:10 4:12',
      '5:3 3:5 5:5 3:7 5:7 3:9 5:8 3:10',
      '4:5 2:8 4:7 2:10 4:9 2:12 4:10 2:13',
      '3:5 1:8 3:7 1:10 3:9 1:12 3:10 1:13',
    ),
    tips: ['Two strings up, two frets up = the same note an [[octave]] higher (low strings).', 'Crossing the B string, the shape shifts one fret: two strings up, three frets up.', 'Mute the string in between with the underside of your index finger.'],
  },

  // ---------------- Unit 4: Pentatonic ----------------
  { id: 'pent-box1', title: 'A Minor Pentatonic — Box 1', cat: 'lead', hand: 'both', level: 1, grid: 8, bpm: [60, 160], picking: 'alt', tab: upDown('A', 'minorPent', 0, 2, 8, 5), scale: { key: 'A', scale: 'minorPent', deg: 0, nps: 2, minFret: 5 }, tips: ['The most-used shape in rock. Index finger covers the 5th fret.', 'Two notes per string: fingers 1 & 3 on the A, D and G strings; 1 & 4 on the low E, B and high e.', 'Say "root" every time you hit an A.'] },
  { id: 'pent-box2', title: 'A Minor Pentatonic — Box 2', cat: 'lead', hand: 'both', level: 2, grid: 8, bpm: [60, 150], picking: 'alt', tab: upDown('A', 'minorPent', 1, 2, 8, 5), scale: { key: 'A', scale: 'minorPent', deg: 1, nps: 2, minFret: 5 }, tips: ['Box 2 starts where Box 1\'s highest note on each string left off.', 'Watch the B-string shift.'] },
  { id: 'pent-box3', title: 'A Minor Pentatonic — Box 3', cat: 'lead', hand: 'both', level: 2, grid: 8, bpm: [60, 150], picking: 'alt', tab: upDown('A', 'minorPent', 2, 2, 8, 5), scale: { key: 'A', scale: 'minorPent', deg: 2, nps: 2, minFret: 5 }, tips: ['Box 3 sits at frets 9–13 in A: only the G string reaches back to the 9th fret, and only the B string up to the 13th.', 'Find the [[root|roots]] on the A and B strings.'] },
  { id: 'pent-box4', title: 'A Minor Pentatonic — Box 4', cat: 'lead', hand: 'both', level: 2, grid: 8, bpm: [60, 150], picking: 'alt', tab: upDown('A', 'minorPent', 3, 2, 8, 5), scale: { key: 'A', scale: 'minorPent', deg: 3, nps: 2, minFret: 5 }, tips: ['A great shape for big bends on the G and B strings.'] },
  { id: 'pent-box5', title: 'A Minor Pentatonic — Box 5', cat: 'lead', hand: 'both', level: 2, grid: 8, bpm: [60, 150], picking: 'alt', tab: upDown('A', 'minorPent', 4, 2, 8, 5), scale: { key: 'A', scale: 'minorPent', deg: 4, nps: 2, minFret: 5 }, tips: ['Box 5 connects back into Box 1 an octave up (17th fret) — or down at the 5th.'] },
  {
    id: 'bend-target', title: 'Bend Target Practice', cat: 'lead', hand: 'fret', level: 2, grid: 8, bpm: [60, 100], picking: 'none',
    tab: bars('3:9 _ _ _ 3:7b _ _ _', '2:10 _ _ _ 2:8b _ _ _', '1:10 _ _ _ 1:8b _ _ _', '3:9 _ _ _ 3:7b~ _ _ _'),
    tips: ['First play the target note, then bend up to match its pitch exactly.', 'Bend with 2–3 fingers together (ring finger backed up by middle and index).', 'Push from the wrist, like turning a door handle, not just the fingertips.'],
  },
  {
    id: 'screaming-bend', title: 'Screaming Bend Lick', cat: 'lead', hand: 'fret', level: 2, grid: 8, bpm: [60, 130], picking: 'alt',
    tab: bars('1:5 2:8 2:5 3:7 3:7b _ 3:5 _', '4:7 _ 4:5 4:7 5:7~ _ _ _', '1:8 1:5 2:8 2:5 1:8b _ 1:5 _', '2:5 _ 3:7 3:5 4:7~ _ _ _'),
    tips: ['A classic phrase shape: run down, bend, resolve to the [[root]].', 'Make the vibrato at the end even and wide — it is your signature.'],
  },
  {
    id: 'legato-box1', title: 'Box 1 Legato', cat: 'fretting', hand: 'fret', level: 2, grid: 8, bpm: [60, 150], picking: 'alt',
    tab: bars('6:5 6:8h 5:5 5:7h 4:5 4:7h 3:5 3:7h', '2:5 2:8h 1:5 1:8h 1:8 1:5p 2:8 2:5p', '3:7 3:5p 4:7 4:5p 5:7 5:5p 6:8 6:5p', '6:5 _ _ _ - - - -'),
    tips: ['Pick only the first note on each string. The hammer or pull-off must be as loud as the picked note.', 'Pull-offs: flick the string slightly downwards (towards the floor) as you release.', 'Mute idle strings with your picking palm.'],
  },
  {
    id: 'blues-crawl', title: 'Blues Note Crawl', cat: 'lead', hand: 'fret', level: 2, grid: 8, bpm: [60, 130], picking: 'alt',
    tab: bars('3:5 3:7 3:8h 3:7p 3:5p 4:7 - 4:5', '4:7 _ 4:5 _ 5:7 5:6 5:5 _', '6:8 _ 6:5 _ 5:5 5:6h 5:7h _', '5:7~ _ _ _ - - - -'),
    tips: ['The flat-5 "[[blue-note|blue note]]" (E♭ in A) is a passing note — don\'t sit on it.', 'Slide or hammer through it for that greasy, bluesy tension and release.'],
  },
  {
    id: 'first-flight', title: 'First Flight Solo', cat: 'lead', hand: 'both', level: 3, grid: 8, bpm: [60, 120], picking: 'alt',
    tab: bars(
      '1:5 _ 2:8 _ 2:5 _ 3:7 _', '3:7b _ _ _ 3:5 _ 4:7 _', '4:5 4:7h 3:5 3:7h 2:5 2:8h 1:5 _', '1:8b~ _ _ _ _ _ - -',
      '2:8 2:5 3:7 3:5 4:7 4:5 5:7 _', '5:5 _ 6:8 _ 6:5 _ - -', '3:7b _ 3:5 _ 4:7 _ 4:5 _', '5:7~ _ _ _ _ _ _ _',
    ),
    tips: ['An 8-bar solo built entirely from A minor pentatonic Box 1.', 'Bars 1–4 "ask a question", bars 5–8 "answer" — that is [[phrasing]].', 'Play it over the Jam Room in A minor once you have it.'],
  },

  // ---------------- Unit 5: Minor Key Metal ----------------
  { id: 'minor-3nps', title: 'A Natural Minor — 3 Notes per String', cat: 'lead', hand: 'both', level: 2, grid: 12, bpm: [50, 140], picking: 'alt', tab: upDown('A', 'minor', 0, 3, 12), scale: { key: 'A', scale: 'minor', deg: 0, nps: 3 }, tips: ['[[three-nps|Three notes on every string]] makes alternate picking patterns repeat neatly.', 'Fingerings: 1-2-4 or 1-3-4 depending on the gaps.'] },
  { id: 'minor-fours', title: 'Fours Down the Scale', cat: 'picking', hand: 'both', level: 3, grid: 16, bpm: [50, 140], picking: 'alt', tab: fours('A', 'minor', 0, 3), tips: ['Sequence: play four notes up, then start again from the second note.', 'Sequences turn boring scales into musical runs — used in countless metal solos.'] },
  { id: 'harmonic-3nps', title: 'A Harmonic Minor — 3 Notes per String', cat: 'lead', hand: 'both', level: 3, grid: 12, bpm: [50, 130], picking: 'alt', tab: upDown('A', 'harmonicMinor', 0, 3, 12), scale: { key: 'A', scale: 'harmonicMinor', deg: 0, nps: 3 }, tips: ['The raised [[major-7th|7th]] (G♯) creates the dramatic step-and-a-half jump from F.', 'This is the "neoclassical" sound.'] },
  {
    id: 'neoclassical-lick', title: 'Neoclassical Cascade', cat: 'lead', hand: 'both', level: 3, grid: 12, bpm: [50, 130], picking: 'alt',
    tab: bars('1:8 1:7 1:5 1:7 1:5 2:9 1:5 2:9 2:6 2:9 2:6 2:5', '2:6 2:5 2:3 2:5 2:3 2:1 2:3 2:1 3:4 2:1 3:4 3:2', '3:4 3:2 3:1 3:2 _ _ 2:5 _ _ 1:5~ _ _'),
    tips: ['Descending groups of three from A harmonic minor.', 'Each beat starts one scale note lower than the last.', 'Lock the first note of every beat to the click.'],
  },
  {
    id: 'phrygian-grinder', title: 'Phrygian Grinder', cat: 'riff', hand: 'pick', level: 2, grid: 16, bpm: [70, 160], picking: 'alt', style: 'Dark modern metal riff',
    tab: bars('6:0m 6:0m 6:1> _ 6:0m 6:0m 6:3> _ 6:0m 6:0m 6:1> _ 6:0m 6:0m 6:5> 6:3>', '6:0m 6:0m 6:1> _ 6:0m 6:0m 6:3> _ 6:0m 6:0m 5:1> _ 5:0 _ 6:1 _'),
    tips: ['E Phrygian = E minor with a [[minor-2nd|flat 2nd]] (F). That half step is instant menace.', 'Keep your picking hand moving in constant sixteenths.', 'The B♭ in bar 2 is the "evil" [[tritone|flat 5]] — a little spice.'],
  },
  {
    id: 'twin-lead-a', title: 'Twin Lead — Melody', cat: 'lead', hand: 'both', level: 2, grid: 8, bpm: [60, 140], picking: 'alt', style: 'Twin-guitar harmony (you play melody)',
    tab: bars('3:9 3:11 3:12 2:10 2:12 _ 2:10 3:12', '3:11 3:12 2:10 3:11 3:9 _ _ _', '3:12 2:10 2:12 2:13 2:15 _ 2:13 2:12', '2:10 2:12 2:13 2:10 2:12 _ _ _'),
    harmony: bars('2:8 2:10 2:12 1:8 1:10 _ 1:8 1:7', '2:10 1:7 1:8 2:10 2:8 _ _ _', '1:7 1:8 1:10 1:12 1:14 _ 1:12 1:10', '1:8 1:10 1:12 1:8 1:10 _ _ _'),
    tips: ['You play the melody; the app plays the harmony a third above.', 'Twin-lead bands stack two guitars a [[diatonic]] third apart — instantly epic.', 'Toggle "Harmony" off to hear your part alone.'],
  },
  {
    id: 'twin-lead-b', title: 'Twin Lead — Harmony', cat: 'lead', hand: 'both', level: 3, grid: 8, bpm: [60, 140], picking: 'alt', style: 'Twin-guitar harmony (you play harmony)',
    tab: bars('2:8 2:10 2:12 1:8 1:10 _ 1:8 1:7', '2:10 1:7 1:8 2:10 2:8 _ _ _', '1:7 1:8 1:10 1:12 1:14 _ 1:12 1:10', '1:8 1:10 1:12 1:8 1:10 _ _ _'),
    harmony: bars('3:9 3:11 3:12 2:10 2:12 _ 2:10 3:12', '3:11 3:12 2:10 3:11 3:9 _ _ _', '3:12 2:10 2:12 2:13 2:15 _ 2:13 2:12', '2:10 2:12 2:13 2:10 2:12 _ _ _'),
    tips: ['Now swap: you play the harmony while the app plays the melody.', 'Harder than it sounds — your ear wants to follow the melody!'],
  },

  // ---------------- Unit 6: Speed & Precision ----------------
  {
    id: 'outside-inside', title: 'Outside / Inside Picking', cat: 'picking', hand: 'pick', level: 2, grid: 16, bpm: [60, 160], picking: 'alt',
    tab: bars(
      rep('2:5 1:5 2:6 1:5 2:8 1:5 2:6 1:5', 2),
      rep('2:5 1:5 2:6 1:5 2:8 1:5 2:6 1:5', 2),
      rep('1:5 2:5 1:7 2:5 1:8 2:5 1:7 2:5', 2),
      rep('1:5 2:5 1:7 2:5 1:8 2:5 1:7 2:5', 2),
    ),
    tips: ['Bars 1–2: outside picking — the pick travels around the outside of the two strings.', 'Bars 3–4: inside picking — the pick is "trapped" between the strings. Most players find one harder.', 'Spend extra time on whichever feels worse.'],
  },
  { id: 'sextuplet-climb', title: 'Sextuplet Climber', cat: 'picking', hand: 'pick', level: 3, grid: 12, bpm: [50, 140], picking: 'alt', tab: stringPairs('A', 'minor'), tips: ['Six notes across two strings, then shift up a string — a staple metal run shape.', '[[triplet|Triplet]] feel: count "1-trip-let 2-trip-let".', 'Start painfully slowly; speed comes from accuracy.'] },
  { id: 'legato-rolls', title: 'Legato Rolls (3nps)', cat: 'fretting', hand: 'fret', level: 3, grid: 12, bpm: [50, 140], picking: 'alt', tab: legatoRun('A', 'minor', 0, 12), tips: ['Pick the first note on each string, hammer the next two; on the way down, pull off.', 'Every note equal in volume — record yourself to check.', 'Mute with the picking palm and the fretting index finger.'] },
  {
    id: 'skip-rope', title: 'Skip Rope (String Skipping)', cat: 'picking', hand: 'both', level: 3, grid: 16, bpm: [50, 140], picking: 'alt',
    tab: bars(
      rep('4:7 4:10 2:10 2:13 2:10 4:10 4:7 4:10', 2),
      rep('4:3 4:7 2:6 2:10 2:6 4:7 4:3 4:7', 2),
      rep('4:5 4:9 2:8 2:12 2:8 4:9 4:5 4:9', 2),
      rep('4:2 4:6 2:5 2:9 2:5 4:6 4:2 4:6', 2),
    ),
    tips: ['Jump from the D string to the B string, skipping the G — keep the G muted.', '[[arpeggio|Chord tones]] of Am – F – G – E: the classic minor progression with a harmonic-minor twist.', 'Aim the pick: small, precise movements.'],
  },
  { id: 'economy-run', title: 'Economy Picking Run', cat: 'picking', hand: 'pick', level: 3, grid: 12, bpm: [50, 140], picking: econPick(35), tab: upDown('A', 'minor', 0, 3, 12), tips: ['When you change string in the same direction, keep the pick moving that way — a mini-sweep.', 'Ascending: Down-Up-Down, Down-Up-Down… Descending: Up-Down-Up, Up-Down-Up…', 'Follow the [[pick-strokes|⊓ / V]] markings.'] },
  {
    id: 'mini-sweep', title: 'Mini Sweeps (3-string)', cat: 'picking', hand: 'both', level: 3, grid: 12, bpm: [40, 120], picking: 'DDDU',
    tab: bars(
      rep('3:5 2:5 1:5 1:8h 1:5p 2:5', 2),
      rep('3:5 2:6 1:5 1:8h 1:5p 2:6', 2),
      rep('3:7 2:8 1:7 1:10h 1:7p 2:8', 2),
      rep('3:4 2:5 1:4 1:7h 1:4p 2:5', 2),
    ),
    tips: ['A sweep is one smooth stroke across strings, not separate picks.', 'Roll your fretting finger so only one note sounds at a time — no chord ringing.', 'Am – F – G – E arpeggios. Very slow first: clarity beats speed.'],
  },
  {
    id: 'burst-builder', title: 'Speed Burst Builder', cat: 'picking', hand: 'pick', level: 2, grid: 16, bpm: [80, 180], picking: 'alt',
    tab: bars(
      '3:5 3:7 3:8 3:7 3:5 _ _ _ 3:5 3:7 3:8 3:7 3:5 _ _ _',
      '3:5 3:7 3:8 3:7 3:5 3:7 3:8 3:7 3:5 _ _ _ - - - -',
      '3:5 3:7 3:8 3:7 3:5 3:7 3:8 3:7 3:5 3:7 3:8 3:7 3:5 _ _ _',
      '3:5 3:7 3:8 3:7 3:5 3:7 3:8 3:7 3:5 3:7 3:8 3:7 3:5 3:7 3:8 3:10',
    ),
    tips: ['Play short bursts at a tempo slightly above your comfort zone, then rest.', 'The burst gets longer each bar — stay relaxed as it grows.', 'If the last bar falls apart, that is your real limit: log the tempo where it stayed clean.'],
  },

  // ---------------- Unit 7: Theory ----------------
  {
    id: 'triad-flavours', title: 'Power vs Major vs Minor', cat: 'riff', hand: 'both', level: 1, grid: 8, bpm: [60, 90], picking: 'down',
    tab: ch(bars('{E5} _ _ _ {Eopen} _ _ _', '{Emopen} _ _ _ - - - -', '{A5r} _ _ _ {Aopen} _ _ _', '{Amopen} _ _ _ - - - -')),
    tips: ['Listen: the power chord is neither happy nor sad — it has no [[major-3rd|3rd]].', 'Major = bright. Minor = dark. Only one note (the 3rd) is different!', 'Spot the moving note: G♯ → G in E, C♯ → C in A.'],
  },
  {
    id: 'epic-cadence', title: 'Epic Minor Cadence', cat: 'riff', hand: 'both', level: 2, grid: 8, bpm: [80, 160], picking: 'down', style: 'i – ♭VI – ♭VII in A minor',
    tab: ch(bars('{A5}m {A5}m {A5}m {A5}m {A5} _ {A5} _', '{F5} _ _ _ {F5}m {F5}m {G5} _', '{A5}m {A5}m {A5}m {A5}m {A5} _ {A5} _', '{F5} _ {G5} _ {A5} _ _ _')),
    tips: ['[[roman-numerals|i – ♭VI – ♭VII]] (Am – F – G) is the "epic" metal progression.', 'Hear how G pulls back home to A? That is [[tension|tension and resolution]].'],
  },
  {
    id: 'dorian-groove', title: 'Dorian Groove', cat: 'riff', hand: 'both', level: 2, grid: 8, bpm: [80, 150], picking: 'alt', style: 'Classic rock groove',
    tab: bars('6:0 _ 5:2 5:4 6:0 _ 4:2 4:4', '6:0 _ 5:2 5:4 4:2 _ 4:4 4:2', '6:0 _ 5:2 5:4 6:0 _ 4:2 4:4', '4:5 4:4 4:2 5:4 5:2 _ 6:0 _'),
    tips: ['E Dorian is E minor with a raised [[major-6th|6th]] (C♯) — brighter, groovier minor.', 'Let the riff swing slightly and hit the open E hard.'],
  },
  {
    id: 'desert-lick', title: 'Desert Scale Lick', cat: 'lead', hand: 'both', level: 3, grid: 8, bpm: [60, 140], picking: 'alt', style: 'Phrygian dominant',
    tab: bars('6:0 6:1 6:4 6:5 6:4 6:1 6:0 -', '5:2 5:3 5:2 6:5 6:4 6:5 6:4 6:1', '6:0m 6:0m 6:1 6:0m 6:0m 6:4 6:5 6:4', '6:1 _ _ _ 6:0~ _ _ _'),
    tips: ['[[mode|Phrygian dominant]]: flat 2nd AND [[major-3rd|major 3rd]] (F and G♯ over E).', 'That 3-fret gap from F to G♯ gives the exotic, "desert" sound.'],
  },
];

export const EX_BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

export const CAT_LABEL = { warmup: 'Warm-up', picking: 'Picking hand', fretting: 'Fretting hand', riff: 'Riffs', lead: 'Lead & scales' };
