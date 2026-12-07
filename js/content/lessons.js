// The learning path. Lessons are short: a little explanation, a diagram, then you play.
// Block types: p, list, tip, scale, window, shape, ex, link, quiz

export const UNITS = [
  { id: 'u1', icon: '🎸', title: 'Back in the Saddle', desc: 'Wake your hands up: warm-ups, power chords, palm muting, downpicking and alternate picking.', requires: null },
  { id: 'u2', icon: '🤘', title: 'Riff Workshop', desc: 'Gallops, pedal points, punk drive, stoner fuzz, metalcore chugs and tremolo picking.', requires: 'u1' },
  { id: 'u3', icon: '🧭', title: 'Fretboard Foundations', desc: 'The musical alphabet, notes on every string, octaves and interval shapes.', requires: 'u1' },
  { id: 'u4', icon: '🔥', title: 'Pentatonic Power', desc: 'All five boxes, bends, vibrato, legato, the blue note and your first solo.', requires: 'u3' },
  { id: 'u5', icon: '💀', title: 'Minor Key Metal', desc: 'Natural & harmonic minor, Phrygian darkness, sequences and twin-guitar harmonies.', requires: 'u4' },
  { id: 'u6', icon: '⚡', title: 'Speed & Precision', desc: 'String crossing, 3-note-per-string runs, legato, string skipping, economy and sweep picking.', requires: 'u2' },
  { id: 'u7', icon: '🧠', title: 'Theory That Makes Sense', desc: 'Chords from scales, keys, progressions, why riffs work, and modes for metal.', requires: 'u3' },
];

const PC_E5 = [[6, 0, 'R', 'root'], [5, 2, '5'], [4, 2, 'R', 'root']];

export const LESSONS = [
  // ================= UNIT 1 =================
  {
    id: 'l1-1', unit: 'u1', title: 'Tune Up & Warm Up',
    summary: 'Get in tune, then wake up both hands with chromatic warm-ups.',
    blocks: [
      { t: 'p', text: 'Welcome back. Your hands remember more than you think — but tendons and calluses need a few weeks to catch up. **Little and often** beats long, painful sessions.' },
      { t: 'link', to: '#/tool/tuner', icon: '🎚', label: 'Open the tuner' },
      { t: 'p', text: 'An unplugged electric is quiet, so hold the phone close to the guitar body in a quiet room — or tap a string button to hear a reference tone and tune by ear.' },
      { t: 'p', text: 'Every session starts with a warm-up. The **chromatic crawl** uses one finger per fret (index on 5, middle on 6, ring on 7, pinky on 8) and strict alternate picking. It wakes up *both* hands at once.' },
      { t: 'ex', id: 'chromatic-1234' },
      { t: 'p', text: 'The **spider walk** changes the finger order to 1-3-2-4. It feels clumsy at first — that is the point. It builds finger independence.' },
      { t: 'ex', id: 'spider-walk' },
      { t: 'tip', text: 'Log the fastest tempo you can play *cleanly* (every note clear, perfectly in time). Fast and sloppy doesn\'t count.' },
    ],
  },
  {
    id: 'l1-2', unit: 'u1', title: 'Power Chords Revisited',
    summary: 'The engine of rock and metal: root + fifth (+ octave).',
    blocks: [
      { t: 'p', text: 'A **power chord** is just two notes — the **root** and the **5th** — usually with the root doubled an octave up. No major or minor 3rd, so it sounds huge and clean even with tons of distortion.' },
      { t: 'shape', from: 0, to: 5, notes: PC_E5, caption: 'E5 — open power chord (root on the low E string)' },
      { t: 'shape', from: 1, to: 9, notes: [[6, 5, 'R', 'root'], [5, 7, '5'], [4, 7, 'R', 'root']], caption: 'A5 — movable shape. The note under your index finger names the chord.' },
      { t: 'shape', from: 1, to: 9, notes: [[5, 3, 'R', 'root'], [4, 5, '5'], [3, 5, 'R', 'root']], caption: 'C5 — the same shape with its root on the A string' },
      { t: 'list', items: ['Index finger on the root, ring finger on the 5th, pinky on the octave.', 'Mute the other strings: the tip of your index finger touches the A string, the underside of your fingers rests on the higher strings.', 'Shift the whole hand as one unit.'] },
      { t: 'ex', id: 'power-shifter' },
      { t: 'quiz', q: 'Why do power chords sound so good with distortion?', options: ['They use more strings', 'They have no 3rd, so there\'s less harmonic "mud"', 'They are always played on the low E string'], answer: 1, explain: 'Distortion adds lots of overtones. Major and minor 3rds clash with them; the simple root + 5th stays clear.' },
    ],
  },
  {
    id: 'l1-3', unit: 'u1', title: 'Palm Muting & the Chug',
    summary: 'The sound of metal rhythm guitar.',
    blocks: [
      { t: 'p', text: '**Palm muting** means resting the fleshy edge of your picking hand on the strings, right where they leave the bridge saddles. It turns a ringing note into a tight, percussive **chug**.' },
      { t: 'list', items: ['Too far towards the neck → a dead "thud" with no pitch.', 'Too far back on the bridge → no muting at all.', 'Just right → tight, punchy, still has pitch.'] },
      { t: 'p', text: 'The magic is the **contrast**: chug the muted open E, then lift your palm so the accented power chords ring out.' },
      { t: 'ex', id: 'chug-builder' },
      { t: 'tip', text: 'Your phone can hear an unplugged electric best if you hold it close to the body. Chugs are quiet unplugged — that\'s normal.' },
    ],
  },
  {
    id: 'l1-4', unit: 'u1', title: 'Downpicking Stamina',
    summary: 'Fast, relentless downstrokes — the thrash signature.',
    blocks: [
      { t: 'p', text: 'Many classic thrash riffs are played with **downstrokes only**, even at high speeds. Downstrokes sound heavier and more even than alternate picking — but they need stamina.' },
      { t: 'list', items: ['Motion comes mostly from the wrist, with a little forearm.', 'Keep the pick movement small: just clear the string, then come back up *above* it.', 'Breathe. Drop your shoulders. Tension kills speed.'] },
      { t: 'ex', id: 'downstroke-endurance' },
      { t: 'p', text: 'Use the **speed trainer**: set a start tempo you can manage and let the app raise it a few BPM every few bars.' },
      { t: 'link', to: '#/tool/metronome', icon: '⏱', label: 'Open the speed trainer' },
    ],
  },
  {
    id: 'l1-5', unit: 'u1', title: 'Alternate Picking Basics',
    summary: 'Down-up-down-up: the foundation of speed.',
    blocks: [
      { t: 'p', text: '**Alternate picking** means strictly alternating down and up strokes. It is twice as efficient as downpicking, and it is the basis of almost every fast lead and tremolo part.' },
      { t: 'p', text: 'Start on one string so your fretting hand barely moves and the picking hand gets all your attention. The ⊓ means downstroke and V means upstroke.' },
      { t: 'ex', id: 'string-shuttle' },
      { t: 'ex', id: 'pick-wakeup' },
      { t: 'tip', text: 'Your picking hand should keep moving in time even through rests — like a drummer keeping the hi-hat going.' },
    ],
  },

  // ================= UNIT 2 =================
  {
    id: 'l2-1', unit: 'u2', title: 'The Gallop',
    summary: 'Dum da-da, dum da-da — the galloping horse rhythm.',
    blocks: [
      { t: 'p', text: 'The **gallop** is an eighth note followed by two sixteenths. It powers countless thrash and classic metal riffs.' },
      { t: 'p', text: 'Pick it **Down — Down-Up**. Think of your hand moving in constant sixteenths ("1 e & a"): it hits on "1", misses on "e", then hits "&" and "a".' },
      { t: 'ex', id: 'gallop-engine' },
      { t: 'tip', text: 'Say it out loud while you play: "GAL-lop-a GAL-lop-a". If the two short notes rush, slow down.' },
    ],
  },
  {
    id: 'l2-2', unit: 'u2', title: 'Pedal-Point Riffs',
    summary: 'Bounce off the open low E while a melody moves above it.',
    blocks: [
      { t: 'p', text: 'A **pedal point** is a note that keeps repeating while other notes move around it. In metal, it is nearly always the open low string, chugged in between melody notes.' },
      { t: 'p', text: 'This builds picking-hand accuracy (the jump between strings) and fretting-hand speed at the same time.' },
      { t: 'ex', id: 'pedal-point' },
    ],
  },
  {
    id: 'l2-3', unit: 'u2', title: 'Punk Drive',
    summary: 'Fast eighth-note power chords with relentless energy.',
    blocks: [
      { t: 'p', text: 'Melodic punk and hardcore drive songs with straight, fast **eighth-note downstrokes** on power chords. Simple on paper; hard to keep tight for a whole song.' },
      { t: 'p', text: 'This progression (i – ♭VI – ♭III – ♭VII in E minor) is one of the most common anthem progressions in rock.' },
      { t: 'ex', id: 'punk-drive' },
      { t: 'tip', text: 'Try palm muting the first two bars and opening up for the last two — instant verse/chorus dynamics.' },
    ],
  },
  {
    id: 'l2-4', unit: 'u2', title: 'Stoner Fuzz Boogie',
    summary: '70s-style blues-rock riffing from the pentatonic scale.',
    blocks: [
      { t: 'p', text: 'Fuzzy, retro hard rock is built from the **minor pentatonic scale** played low with open strings, often with little bends and a bouncing groove.' },
      { t: 'window', key: 'E', scale: 'minorPent', from: 0, to: 5, label: 'note', caption: 'E minor pentatonic in open position — your riff toolkit' },
      { t: 'ex', id: 'fuzz-boogie' },
      { t: 'tip', text: 'Now make up your own riff using only those notes. Seriously — this is how riffs are written.' },
    ],
  },
  {
    id: 'l2-5', unit: 'u2', title: 'Metalcore Chugs & Breakdowns',
    summary: 'Syncopated sixteenth chugs and the power of silence.',
    blocks: [
      { t: 'p', text: 'Breakdowns are about **rhythm and space**. The rests matter as much as the notes: kill the string instantly with your palm so the gaps are silent.' },
      { t: 'p', text: 'The F5 chord is a half step above E — the **flat 2nd**. That dissonant rub is a cornerstone of heavy riffing.' },
      { t: 'ex', id: 'breakdown-builder' },
      { t: 'tip', text: 'Count the sixteenths: "1 e & a 2 e & a…". Clap the rhythm before you play it.' },
    ],
  },
  {
    id: 'l2-6', unit: 'u2', title: 'Tremolo Picking',
    summary: 'Rapid alternate picking that turns melodies into a wall of sound.',
    blocks: [
      { t: 'p', text: '**Tremolo picking** repeats each note with fast alternate picking. The challenge is keeping the picking even while the fretting hand changes notes exactly on the beat.' },
      { t: 'ex', id: 'tremolo-storm' },
      { t: 'list', items: ['Hold the pick lightly, with only a little tip showing.', 'Motion from the wrist; keep the forearm relaxed.', 'Practise in short bursts — 20–30 seconds — then rest.'] },
    ],
  },

  // ================= UNIT 3 =================
  {
    id: 'l3-1', unit: 'u3', title: 'The Musical Alphabet',
    summary: '12 notes, and why there\'s nothing between B–C and E–F.',
    blocks: [
      { t: 'p', text: 'Western music has **12 notes**. Seven are "natural" notes: **A B C D E F G**. The other five are sharps (♯, one fret up) or flats (♭, one fret down) — so A♯ and B♭ are the same note.' },
      { t: 'p', text: 'Each fret is one **half step** (semitone). Most natural notes are two frets apart, **except B–C and E–F**, which are only one fret apart.' },
      { t: 'window', key: 'C', scale: 'major', from: 0, to: 12, label: 'note', caption: 'Every natural note from the nut to the 12th fret' },
      { t: 'p', text: 'At the **12th fret** everything repeats an octave higher (that\'s why it has the double dot).' },
      { t: 'ex', id: 'natural-walk' },
      { t: 'quiz', q: 'What note is one fret above E?', options: ['E♯ / F♯', 'F', 'G'], answer: 1, explain: 'E to F is one of the two natural half steps (the other is B to C).' },
    ],
  },
  {
    id: 'l3-2', unit: 'u3', title: 'Notes on the E & A Strings',
    summary: 'Know your power chord roots instantly.',
    blocks: [
      { t: 'p', text: 'Your riffs live on the **low E and A strings**, so learn those first. Every power chord is named after its root note on one of these strings.' },
      { t: 'shape', from: 0, to: 12, notes: [[6, 0, 'E'], [6, 3, 'G'], [6, 5, 'A'], [6, 7, 'B'], [6, 8, 'C'], [6, 10, 'D'], [6, 12, 'E', 'root'], [5, 0, 'A'], [5, 2, 'B'], [5, 3, 'C'], [5, 5, 'D'], [5, 7, 'E'], [5, 10, 'G'], [5, 12, 'A', 'root']], caption: 'Landmarks: 3, 5, 7, 10 and 12 on the low strings' },
      { t: 'list', items: ['Low E string: G at 3, A at 5, B at 7, C at 8, D at 10, E at 12.', 'A string: C at 3, D at 5, E at 7, G at 10, A at 12.', 'The 5th fret of one string = the next open string (except the G string).'] },
      { t: 'link', to: '#/game/note-finder?strings=65', icon: '🧭', label: 'Play Note Finder (E & A strings)' },
    ],
  },
  {
    id: 'l3-3', unit: 'u3', title: 'Octave Shapes',
    summary: 'Find any note anywhere using two simple shapes.',
    blocks: [
      { t: 'p', text: 'Once you know a note on one string, **octave shapes** show you where it lives on others.' },
      { t: 'shape', from: 3, to: 12, notes: [[6, 5, 'A', 'root'], [4, 7, 'A', 'root'], [5, 3, 'C', 'note'], [3, 5, 'C', 'note']], caption: 'Low strings: two strings up, two frets up' },
      { t: 'shape', from: 3, to: 12, notes: [[4, 5, 'G', 'root'], [2, 8, 'G', 'root'], [3, 5, 'C', 'note'], [1, 8, 'C', 'note']], caption: 'Crossing the B string: two strings up, three frets up' },
      { t: 'p', text: 'Why the shift? Every pair of strings is tuned a 4th apart (5 frets) except **G to B, which is a major 3rd (4 frets)**. Any shape that crosses the B string moves up one fret.' },
      { t: 'ex', id: 'octave-leaps' },
    ],
  },
  {
    id: 'l3-4', unit: 'u3', title: 'Notes on All Six Strings',
    summary: 'Turn the fretboard from a mystery into a map.',
    blocks: [
      { t: 'p', text: 'Combine your E and A string landmarks with octave shapes and you can find **any note on any string**. The fastest way to lock it in is a few minutes of games each day.' },
      { t: 'list', items: ['The high e string is the same as the low E string (two octaves up).', 'D string = A string shape + octave shape.', 'Use the 12th fret as a reset: open string names again.'] },
      { t: 'link', to: '#/game/note-finder', icon: '🧭', label: 'Play Note Finder (all strings)' },
      { t: 'link', to: '#/game/name-note', icon: '🔤', label: 'Play Name That Note' },
      { t: 'tip', text: 'Aim for a Note Finder score of 20+. It will happen faster than you think.' },
    ],
  },
  {
    id: 'l3-5', unit: 'u3', title: 'Intervals on the Neck',
    summary: 'The distance between notes — the DNA of riffs, chords and scales.',
    blocks: [
      { t: 'p', text: 'An **interval** is the distance between two notes, measured in half steps (frets). Learn how they *look* and *sound* and you will start hearing riffs before you play them.' },
      { t: 'shape', from: 3, to: 10, notes: [[6, 5, 'R', 'root'], [6, 8, '♭3'], [5, 4, '3'], [5, 5, '4'], [5, 7, '5'], [5, 6, '♭5'], [4, 7, 'R', 'root']], caption: 'Interval shapes from a root on the low E string (5th fret = A)' },
      { t: 'list', items: ['**Minor 3rd** (3 frets): dark, sad — the sound of minor.', '**Major 3rd** (4 frets): bright, happy.', '**Perfect 4th** & **5th**: strong, stable — power chords use the 5th.', '**Tritone / ♭5** (6 frets): tense, evil — metal\'s favourite spice.', '**Octave**: same note, higher.'] },
      { t: 'link', to: '#/game/interval-ear', icon: '👂', label: 'Train your ears: Interval Ear' },
      { t: 'quiz', q: 'How many frets is a perfect 5th?', options: ['5', '7', '4'], answer: 1, explain: 'Seven half steps. That is why the 5th of a power chord sits two frets higher, one string over (5 frets per string + 2).' },
    ],
  },

  // ================= UNIT 4 =================
  {
    id: 'l4-1', unit: 'u4', title: 'Minor Pentatonic: Box 1',
    summary: 'The single most important shape in rock lead guitar.',
    blocks: [
      { t: 'p', text: 'The **minor pentatonic** has five notes: root, ♭3, 4, 5, ♭7. Almost every rock and metal solo leans on it. In A, Box 1 starts at the 5th fret.' },
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 0, nps: 2, minFret: 5, label: 'interval', caption: 'A minor pentatonic, Box 1 (red = root)' },
      { t: 'list', items: ['Index finger plays everything on the 5th fret.', 'Ring finger takes the 7th fret; pinky takes the 8th.', 'Roots (A) are on the low E, D and high e strings.'] },
      { t: 'ex', id: 'pent-box1' },
      { t: 'link', to: '#/tool/scales?key=A&scale=minorPent', icon: '🗺', label: 'Explore it in the Scale Explorer' },
    ],
  },
  {
    id: 'l4-2', unit: 'u4', title: 'Bends & Vibrato',
    summary: 'Make the guitar sing — and in tune.',
    blocks: [
      { t: 'p', text: 'A **bend** pushes the string across the fret to raise the pitch. A full bend raises it one whole step (two frets\' worth). The secret is **pitch accuracy**: always bend *to* a target note.' },
      { t: 'list', items: ['Use your ring finger, backed up by the middle and index fingers.', 'Hook your thumb over the neck for leverage.', 'Rotate from the wrist, like turning a key.'] },
      { t: 'ex', id: 'bend-target' },
      { t: 'p', text: '**Vibrato** is a repeated small bend and release. Even, controlled vibrato is what makes a player sound like *themselves*.' },
      { t: 'ex', id: 'screaming-bend' },
    ],
  },
  {
    id: 'l4-3', unit: 'u4', title: 'Hammer-ons & Pull-offs',
    summary: 'Legato: smooth, fast notes without picking every one.',
    blocks: [
      { t: 'p', text: 'A **hammer-on** sounds a note by slamming a finger onto the fret. A **pull-off** sounds the lower note by flicking the finger off. Together they are called **legato** — and they train your fretting hand like nothing else.' },
      { t: 'ex', id: 'legato-box1' },
      { t: 'ex', id: 'finger-trills' },
      { t: 'tip', text: 'The goal: hammer-ons and pull-offs as loud as picked notes. Record yourself and listen back.' },
    ],
  },
  {
    id: 'l4-4', unit: 'u4', title: 'Connecting the Boxes',
    summary: 'Boxes 2 and 3 — break out of the box.',
    blocks: [
      { t: 'p', text: 'The pentatonic scale has **five boxes** that link together up the neck. Each box starts where the previous one left off. Learn them one at a time, then practise sliding between them.' },
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 1, nps: 2, minFret: 5, label: 'interval', caption: 'Box 2' },
      { t: 'ex', id: 'pent-box2' },
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 2, nps: 2, minFret: 5, label: 'interval', caption: 'Box 3' },
      { t: 'ex', id: 'pent-box3' },
    ],
  },
  {
    id: 'l4-5', unit: 'u4', title: 'Boxes 4 & 5: The Whole Neck',
    summary: 'Complete the map from fret 5 to fret 17.',
    blocks: [
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 3, nps: 2, minFret: 5, label: 'interval', caption: 'Box 4' },
      { t: 'ex', id: 'pent-box4' },
      { t: 'scale', key: 'A', scale: 'minorPent', deg: 4, nps: 2, minFret: 5, label: 'interval', caption: 'Box 5 (connects to Box 1 again at the 17th fret)' },
      { t: 'ex', id: 'pent-box5' },
      { t: 'window', key: 'A', scale: 'minorPent', from: 0, to: 17, label: 'interval', caption: 'All five boxes together — the whole neck' },
      { t: 'tip', text: 'Move the whole map to any key: slide it so a root lands on the note you need. E minor? Box 1 starts at the open strings / 12th fret.' },
    ],
  },
  {
    id: 'l4-6', unit: 'u4', title: 'The Blues Note',
    summary: 'Add the ♭5 for instant attitude.',
    blocks: [
      { t: 'p', text: 'Add one note — the **flat 5** — to the minor pentatonic and you get the **blues scale**. It is a tense passing note: slide, hammer or bend *through* it rather than landing on it.' },
      { t: 'window', key: 'A', scale: 'blues', from: 4, to: 8, label: 'interval', caption: 'A blues scale around Box 1' },
      { t: 'ex', id: 'blues-crawl' },
    ],
  },
  {
    id: 'l4-7', unit: 'u4', title: 'Your First Solo',
    summary: 'Phrasing: question, answer, breathe.',
    blocks: [
      { t: 'p', text: 'Great solos are not about speed — they are about **phrasing**. Think in sentences: a short phrase that "asks a question", a pause, then an answer that resolves to the root.' },
      { t: 'list', items: ['Leave space. Silence makes the notes count.', 'Repeat an idea, then change one thing about it.', 'End phrases on chord tones (root, ♭3, 5) with vibrato.'] },
      { t: 'ex', id: 'first-flight' },
      { t: 'link', to: '#/tool/jam?key=A&style=rock&prog=i-VI-VII', icon: '🥁', label: 'Jam over a backing loop in A minor' },
    ],
  },

  // ================= UNIT 5 =================
  {
    id: 'l5-1', unit: 'u5', title: 'Natural Minor (Aeolian)',
    summary: 'Pentatonic + 2 notes = the full minor scale.',
    blocks: [
      { t: 'p', text: 'The **natural minor scale** adds the **2nd** and **♭6th** to the minor pentatonic. Those two notes add melody and darkness — the ♭6 especially is all over melodic metal.' },
      { t: 'p', text: 'Formula: R – 2 – ♭3 – 4 – 5 – ♭6 – ♭7. We will learn it as **three notes per string** (3nps), the favourite layout of metal players because it makes picking patterns repeat.' },
      { t: 'scale', key: 'A', scale: 'minor', deg: 0, nps: 3, label: 'interval', caption: 'A natural minor — 3 notes per string' },
      { t: 'ex', id: 'minor-3nps' },
      { t: 'ex', id: 'stretch-warmup' },
    ],
  },
  {
    id: 'l5-2', unit: 'u5', title: 'Scale Sequences',
    summary: 'Turn scales into music (and build speed).',
    blocks: [
      { t: 'p', text: 'Running scales straight up and down sounds like an exercise. **Sequences** — repeating a small pattern as you move through the scale — sound like real solos.' },
      { t: 'p', text: '"Fours": play 4 notes up the scale, then start again from the 2nd note, then the 3rd… The same idea works in threes, fives and sixes.' },
      { t: 'ex', id: 'minor-fours' },
    ],
  },
  {
    id: 'l5-3', unit: 'u5', title: 'Harmonic Minor',
    summary: 'One raised note = instant neoclassical drama.',
    blocks: [
      { t: 'p', text: 'Raise the 7th of the natural minor scale by one fret and you get **harmonic minor**. The gap between the ♭6 and the raised 7 (three frets) gives it that exotic, classical, dramatic sound.' },
      { t: 'scale', key: 'A', scale: 'harmonicMinor', deg: 0, nps: 3, label: 'interval', caption: 'A harmonic minor — 3 notes per string' },
      { t: 'ex', id: 'harmonic-3nps' },
      { t: 'ex', id: 'neoclassical-lick' },
    ],
  },
  {
    id: 'l5-4', unit: 'u5', title: 'Phrygian Darkness',
    summary: 'The flat 2nd: the heaviest note in metal.',
    blocks: [
      { t: 'p', text: '**Phrygian** is the natural minor scale with a **♭2**. Over a chugging open E, the F a half step above sounds instantly menacing. Huge numbers of heavy riffs live here.' },
      { t: 'window', key: 'E', scale: 'phrygian', from: 0, to: 7, label: 'interval', caption: 'E Phrygian in open position (notice the F on fret 1)' },
      { t: 'ex', id: 'phrygian-grinder' },
      { t: 'ex', id: 'breakdown-builder' },
    ],
  },
  {
    id: 'l5-5', unit: 'u5', title: 'Harmonised Twin Leads',
    summary: 'Two guitars, a third apart — instantly epic.',
    blocks: [
      { t: 'p', text: 'Twin-guitar metal bands harmonise melodies by playing the same line **a diatonic third** apart (sometimes fourths, fifths or sixths). "Diatonic" means both parts stay inside the key, so some thirds are minor (3 frets) and some are major (4 frets).' },
      { t: 'p', text: 'Play the melody while the app plays the harmony. Then swap.' },
      { t: 'ex', id: 'twin-lead-a' },
      { t: 'ex', id: 'twin-lead-b' },
      { t: 'tip', text: 'Write your own: take any melody in E minor, and for each note play the scale note two steps higher.' },
    ],
  },

  // ================= UNIT 6 =================
  {
    id: 'l6-1', unit: 'u6', title: 'String Crossing',
    summary: 'Inside vs outside picking — find your weak spot.',
    blocks: [
      { t: 'p', text: 'Most picking mistakes happen when you **change strings**. With alternate picking, the pick either travels around the *outside* of the two strings, or gets trapped *inside* them. Most players are naturally better at one.' },
      { t: 'ex', id: 'outside-inside' },
      { t: 'tip', text: 'Whichever half feels worse — give it double the practice time this week.' },
    ],
  },
  {
    id: 'l6-2', unit: 'u6', title: '3-Note-per-String Runs',
    summary: 'The building block of fast metal runs.',
    blocks: [
      { t: 'p', text: 'Six notes across two strings, then shift up a string: this "sextuplet" pattern appears in tons of shred solos. Played as triplets it locks to the beat in groups of three.' },
      { t: 'ex', id: 'sextuplet-climb' },
      { t: 'ex', id: 'burst-builder' },
    ],
  },
  {
    id: 'l6-3', unit: 'u6', title: 'Legato Runs',
    summary: 'Smooth, fluid lines — and a stronger fretting hand.',
    blocks: [
      { t: 'p', text: 'Three notes per string with only the first one picked. Legato players get speed from their fretting hand, and it trains strength and accuracy in the hand that frets.' },
      { t: 'ex', id: 'legato-rolls' },
      { t: 'tip', text: 'Muting is everything in legato: the picking palm mutes the lower strings, the fretting index finger lies lightly across the higher ones.' },
    ],
  },
  {
    id: 'l6-4', unit: 'u6', title: 'String Skipping',
    summary: 'Wide-interval arpeggios with surgical picking.',
    blocks: [
      { t: 'p', text: '**String skipping** jumps over a string to reach wide intervals — great for arpeggios and modern-sounding licks. Your picking hand must land precisely.' },
      { t: 'ex', id: 'skip-rope' },
    ],
  },
  {
    id: 'l6-5', unit: 'u6', title: 'Economy Picking',
    summary: 'Alternate picking with a shortcut at string changes.',
    blocks: [
      { t: 'p', text: '**Economy picking**: alternate pick on a string, but when you move to the next string in the same direction as the pick is travelling, keep going — one smooth stroke through both.' },
      { t: 'ex', id: 'economy-run' },
    ],
  },
  {
    id: 'l6-6', unit: 'u6', title: 'Sweep Picking Basics',
    summary: 'Arpeggios in a single smooth motion.',
    blocks: [
      { t: 'p', text: '**Sweep picking** plays one note per string in a single pick motion — like a very slow, controlled strum where only one note rings at a time.' },
      { t: 'list', items: ['Let the pick "fall" through the strings; don\'t pick each one separately.', 'Lift each fretting finger as soon as its note has sounded.', 'Start ridiculously slow. Clean sweeps are rare; messy ones are everywhere.'] },
      { t: 'ex', id: 'mini-sweep' },
    ],
  },

  // ================= UNIT 7 =================
  {
    id: 'l7-1', unit: 'u7', title: 'Chords from Scales',
    summary: 'Root, 3rd, 5th — and why the 3rd decides everything.',
    blocks: [
      { t: 'p', text: 'A **triad** stacks three notes: root, 3rd and 5th. Major chords have a **major 3rd** (4 frets); minor chords a **minor 3rd** (3 frets). Power chords leave the 3rd out completely — which is why they fit both major and minor riffs.' },
      { t: 'ex', id: 'triad-flavours' },
      { t: 'link', to: '#/game/chord-ear', icon: '🎧', label: 'Play Chord Ear: power vs major vs minor' },
      { t: 'quiz', q: 'Which note makes C major different from C minor?', options: ['The root C', 'The 3rd: E vs E♭', 'The 5th G'], answer: 1, explain: 'C major = C E G. C minor = C E♭ G. Only the 3rd changes.' },
    ],
  },
  {
    id: 'l7-2', unit: 'u7', title: 'Keys & Minor Progressions',
    summary: 'The chord families behind metal songs.',
    blocks: [
      { t: 'p', text: 'Build a triad on every note of a scale and you get the chords of that **key**. In a minor key: **i – ii° – ♭III – iv – v – ♭VI – ♭VII**. In A minor: Am, B°, C, Dm, Em, F, G.' },
      { t: 'list', items: ['**i – ♭VI – ♭VII** (Am – F – G): epic, heroic metal.', '**i – ♭VII – ♭VI – ♭VII**: rock anthem.', '**i – ♭VI – ♭III – ♭VII**: melodic punk and metalcore.', '**i – iv – v**: bluesy minor rock.'] },
      { t: 'ex', id: 'epic-cadence' },
      { t: 'link', to: '#/tool/jam?key=A&prog=i-VI-VII&style=metal', icon: '🥁', label: 'Jam on i – ♭VI – ♭VII' },
    ],
  },
  {
    id: 'l7-3', unit: 'u7', title: 'Relative Major & Minor',
    summary: 'Same notes, different home.',
    blocks: [
      { t: 'p', text: 'Every minor key shares its notes with a **relative major** three frets higher: A minor ↔ C major, E minor ↔ G major. The difference is which note feels like *home*.' },
      { t: 'p', text: 'The same goes for pentatonics: A minor pentatonic Box 1 is also C major pentatonic. That is why the same shapes work for both bright and dark solos.' },
      { t: 'quiz', q: 'What is the relative major of E minor?', options: ['E major', 'G major', 'C major'], answer: 1, explain: 'Count up three frets (a minor 3rd) from E: F, F♯, G.' },
      { t: 'link', to: '#/game/theory-quiz', icon: '🧠', label: 'Take the Theory Quiz' },
    ],
  },
  {
    id: 'l7-4', unit: 'u7', title: 'Why Riffs Work',
    summary: 'Tension, release, and the notes metal loves.',
    blocks: [
      { t: 'p', text: 'Riffs grab you because of **tension and release**. Stable notes (root, 5th) feel like home; unstable ones (♭2, ♭5, chromatic passing notes) create tension that wants to resolve.' },
      { t: 'list', items: ['**Pedal tones**: a repeating root anchors the riff while other notes create tension.', '**♭2 and ♭5**: half-step rubs and tritones for darkness.', '**Chromatic runs**: sliding through notes outside the key to get back home.', '**Rhythm**: syncopation and rests make simple notes groove.'] },
      { t: 'ex', id: 'pedal-point' },
      { t: 'tip', text: 'Try writing a 2-bar riff: chug the open E, add one ♭2 (F) and one ♭5 (B♭), and finish with a power chord.' },
    ],
  },
  {
    id: 'l7-5', unit: 'u7', title: 'Modes for Metal',
    summary: 'Dorian, Phrygian and Phrygian dominant — three moods of minor.',
    blocks: [
      { t: 'p', text: 'A **mode** is a scale with a different "home" note. For riffing, think of them as flavours of minor with one note changed:' },
      { t: 'list', items: ['**Dorian** (raised 6th): groovy, brighter minor — classic hard rock.', '**Phrygian** (♭2): dark and menacing.', '**Phrygian dominant** (♭2 + major 3rd): exotic, "desert" sound.'] },
      { t: 'ex', id: 'dorian-groove' },
      { t: 'ex', id: 'desert-lick' },
      { t: 'link', to: '#/tool/scales?key=E&scale=phrygianDominant', icon: '🗺', label: 'See Phrygian dominant in the Scale Explorer' },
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
