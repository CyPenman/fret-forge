// Achievements. Each check receives the app state and returns true when earned.
const totalMin = (st) => Object.values(st.days).reduce((a, d) => a + (d.min || 0), 0);
const lessonsDone = (st) => Object.keys(st.lessons).filter((k) => st.lessons[k].done).length;
const maxBpm = (st) => Math.max(0, ...Object.values(st.exercises).map((e) => e.bestBpm || 0));
const records = (st) => Object.values(st.exercises).filter((e) => e.bestBpm).length;
const gameBest = (st, id) => (st.games[id] && st.games[id].best) || 0;

export const BADGES = [
  { id: 'first-session', icon: '🎸', name: 'Plugged Back In', desc: 'Finish your first practice session', check: (st) => st.sessions.length >= 1 },
  { id: 'streak-3', icon: '🔥', name: 'Warming Up', desc: '3-day practice streak', check: (st) => st.streak.best >= 3 },
  { id: 'streak-7', icon: '🔥', name: 'Week of Riffs', desc: '7-day practice streak', check: (st) => st.streak.best >= 7 },
  { id: 'streak-30', icon: '☄️', name: 'Iron Discipline', desc: '30-day practice streak', check: (st) => st.streak.best >= 30 },
  { id: 'streak-100', icon: '👑', name: 'Unstoppable', desc: '100-day practice streak', check: (st) => st.streak.best >= 100 },
  { id: 'min-60', icon: '⏱', name: 'First Hour', desc: 'Practise for 60 minutes in total', check: (st) => totalMin(st) >= 60 },
  { id: 'min-600', icon: '⏳', name: 'Ten Hours In', desc: 'Practise for 10 hours in total', check: (st) => totalMin(st) >= 600 },
  { id: 'min-3000', icon: '🏟', name: 'Fifty Hour Club', desc: 'Practise for 50 hours in total', check: (st) => totalMin(st) >= 3000 },
  { id: 'lesson-1', icon: '📖', name: 'Back to School', desc: 'Complete your first lesson', check: (st) => lessonsDone(st) >= 1 },
  { id: 'lesson-10', icon: '📚', name: 'Studious Shredder', desc: 'Complete 10 lessons', check: (st) => lessonsDone(st) >= 10 },
  { id: 'lesson-25', icon: '🎓', name: 'Fretboard Scholar', desc: 'Complete 25 lessons', check: (st) => lessonsDone(st) >= 25 },
  { id: 'record-1', icon: '📈', name: 'Personal Best', desc: 'Log your first clean tempo', check: (st) => records(st) >= 1 },
  { id: 'records-15', icon: '📊', name: 'Data Driven', desc: 'Log tempos on 15 different exercises', check: (st) => records(st) >= 15 },
  { id: 'bpm-120', icon: '⚡', name: 'Up to Speed', desc: 'Play any exercise cleanly at 120 BPM', check: (st) => maxBpm(st) >= 120 },
  { id: 'bpm-160', icon: '⚡', name: 'Thrash Velocity', desc: 'Play any exercise cleanly at 160 BPM', check: (st) => maxBpm(st) >= 160 },
  { id: 'bpm-200', icon: '🚀', name: 'Warp Speed', desc: 'Play any exercise cleanly at 200 BPM', check: (st) => maxBpm(st) >= 200 },
  { id: 'notes-20', icon: '🧭', name: 'Navigator', desc: 'Score 20+ in Note Finder', check: (st) => gameBest(st, 'note-finder') >= 20 },
  { id: 'notes-35', icon: '🗺', name: 'Fretboard Cartographer', desc: 'Score 35+ in Note Finder', check: (st) => gameBest(st, 'note-finder') >= 35 },
  { id: 'ears-8', icon: '👂', name: 'Golden Ears', desc: 'Score 8/10 or better in Interval Ear', check: (st) => gameBest(st, 'interval-ear') >= 8 },
  { id: 'chords-10', icon: '🎧', name: 'Chord Detective', desc: 'Score 10/10 in Chord Ear', check: (st) => gameBest(st, 'chord-ear') >= 10 },
  { id: 'theory-10', icon: '🧠', name: 'Theory Nerd', desc: 'Score 10/10 in the Theory Quiz', check: (st) => gameBest(st, 'theory-quiz') >= 10 },
  { id: 'tab-1', icon: '📝', name: 'Tab Collector', desc: 'Add your first song to the tab library', check: (st) => st.songs.length >= 1 },
  { id: 'song-nailed', icon: '🏆', name: 'Song Slayer', desc: 'Mark every section of a song as nailed', check: (st) => st.songs.some((s) => s.sections.length && s.sections.every((x) => x.status === 3)) },
  { id: 'balanced', icon: '⚖️', name: 'Ambidextrous Discipline', desc: 'Practise both hands 30+ minutes each in a week', check: (st, extra) => extra && extra.week && extra.week.pick >= 30 && extra.week.fret >= 30 },
  { id: 'challenge-5', icon: '🎯', name: 'Challenge Accepted', desc: 'Complete 5 daily challenges', check: (st) => (st.challenges || []).length >= 5 },
  { id: 'level-10', icon: '🤘', name: 'Road Warrior', desc: 'Reach level 10', check: (st, extra) => extra && extra.level >= 10 },
];
