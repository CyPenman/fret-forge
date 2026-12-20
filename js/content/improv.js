// "From shapes to solos": how to turn a scale shape into improvising.
// Built on common teaching practice: sequences instead of straight runs, chord tones as landing
// notes, limiting yourself to a few notes, call and response, and joining positions up the neck.

/** Per-scale advice on the notes that give the scale its character, beyond the pentatonic box. */
export const COLOUR = {
  minorPent: 'Almost nothing in this box sounds "wrong" over a minor riff, so focus on **phrasing**: bend the 4 up to the 5 and the ♭7 up to the root, and add vibrato to the last note of each phrase.',
  blues: 'It is the minor pentatonic box plus the **♭5** (purple). Treat the ♭5 as a **passing note**: slide or hammer through it (4 → ♭5 → 5, or back down 5 → ♭5 → 4). Sit on it and it sounds wrong; pass through it and it sounds like blues.',
  minor: 'It is the minor pentatonic box plus two notes: the **2** and the **♭6** (marked). Play your pentatonic licks, then use the 2 to step smoothly between the root and ♭3, and lean on the ♭6 before falling to the 5 for that dark, epic sound.',
  harmonicMinor: 'The **7** sits one fret under the root and pulls hard towards it. Play it, then resolve up to the root. The jump from ♭6 up to 7 is the "neoclassical" sound, so use it on purpose, especially when the riff moves to the 5th chord.',
  phrygian: 'The **♭2** is one fret above the root. Over a chugging root, stab the ♭2 and fall back to the root (♭2 → R): instant menace. For melodies, treat it like natural minor with a darker 2.',
  dorian: 'It is the minor pentatonic plus the **2** and the **6** (marked). The 6 makes it brighter and groovier than natural minor: play pentatonic, then slip in the 6 on its way to the 5 or the ♭7.',
  phrygianDominant: 'The **♭2** and the **major 3** have a 3-fret gap between them. Slide or hammer between those two notes over a root drone; that gap is the "desert" sound.',
  majorPent: 'Bright and safe over major chords. End phrases on the **3** or the root for a happy, resolved sound, and try the 2 → 3 bend (a whole step) that country and southern rock players love.',
  major: 'It is the major pentatonic box plus the **4** and **7** (marked). The 4 wants to fall to the 3, and the 7 wants to rise to the root, so use them as stepping stones, not landing notes.',
  mixolydian: 'Major pentatonic plus the **4** and the **♭7** (marked). The ♭7 is the classic-rock swagger: play it over the major chord, or bend the 6 up to it.',
  lydian: 'Major pentatonic plus the **♯4** and the **7** (marked). Hold the ♯4 over a major chord to hear it float, then resolve it up one fret to the 5.',
  locrian: 'There is no perfect 5th, so the home chord itself sounds unstable. Use the **♭5** and **♭2** over a low root drone for evil, unresolved tension, and resolve to the root sparingly.',
};

/**
 * Step-by-step improvisation workout for a scale (markdown strings).
 * ctx: { chordTones (labels), position (e.g. "box 1"), move (how to slide into a neighbouring box, from drills.neighbourMove) }
 */
export function improvSteps(scaleId, ctx) {
  return [
    {
      title: 'Find home',
      time: '2 min',
      text: `Over the drone or the Jam Room, play anything in **${ctx.position}**, but end every phrase on a red **R** (root). Notice how it sounds finished. Try ending on another note: it sounds like a question.`,
    },
    {
      title: 'Three-note solo',
      time: '3 min',
      text: 'Pick just **three neighbouring notes** in the shape, one of them a root. Improvise with only those. Change the **rhythm**: long notes, short notes, repeats, gaps. Rhythm is what turns notes into music, and fewer notes forces you to find it.',
    },
    {
      title: 'Question & answer',
      time: '3 min',
      text: 'Play a short phrase of 2–5 notes, then **rest** for as long as it lasted. Answer it with a variation: same rhythm with different notes, or the same notes with a different ending. End the answer on a root.',
    },
    {
      title: 'Land on chord tones',
      time: '3 min',
      text: `The chord tones are **${ctx.chordTones}**. Switch the diagram to *Chord tones* to see them. Wander through the scale, but whenever the chord changes (or every bar), **land and hold** one of them. Every other note is a passing note on the way.`,
    },
    {
      title: 'Add the colour',
      time: '3 min',
      text: COLOUR[scaleId] || 'Find the notes that make this scale sound different (the marked ones) and build a phrase around each.',
    },
    {
      title: 'Break out of the box',
      time: '2 min',
      text: `Play a lick in ${ctx.position}, then ${ctx.move} and play the same notes again there. Neighbouring boxes share notes, so soon they join up and the whole neck becomes one map.`,
    },
  ];
}
