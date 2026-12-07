// Parser for plain-text (ASCII) tabs pasted from sites such as Ultimate Guitar.
// Splits the text into sections ([Intro], [Verse] ...) and blocks (tab staff, chord line, text).

const SECTION_RE = /^\s*\[([^\]]{1,40})\]\s*$/;
const SECTION_WORD_RE = /^\s*(intro|verse|pre[- ]?chorus|chorus|bridge|solo|outro|riff\s*\d*|interlude|breakdown|main riff|lead|coda|ending|instrumental|pre[- ]?verse|post[- ]?chorus|harmony|break)\b[^|\-]{0,30}:?\s*$/i;
const TAB_LINE_RE = /^\s*([a-gA-G][#b]?)?\s*[|:]?[-–0-9xXhpbr\/\\~()|.^*<>=sPMvVt ]*-[-–0-9xXhpbr\/\\~()|.^*<>=sPMvVt ]*\|?\s*(x\d+)?\s*$/;

export function cleanPaste(text) {
  return text
    .replace(/\r\n?/g, '\n')
    .replace(/\[\/?tab\]/gi, '')
    .replace(/\[ch\](.*?)\[\/ch\]/gi, '$1')
    .replace(/ /g, ' ')
    .replace(/\t/g, '    ');
}

export function isTabLine(line) {
  const l = line.trimEnd();
  if (l.length < 6) return false;
  const dashes = (l.match(/[-–]/g) || []).length;
  if (dashes < 4) return false;
  return TAB_LINE_RE.test(l);
}

/** Returns { sections:[{name, blocks:[{type:'tab'|'text', lines:[]}]}] } */
export function parseTextTab(raw) {
  const text = cleanPaste(raw);
  const lines = text.split('\n');
  const sections = [];
  let cur = { name: 'Start', blocks: [] };
  sections.push(cur);
  let block = null;
  const pushLine = (type, line) => {
    if (!block || block.type !== type) {
      block = { type, lines: [] };
      cur.blocks.push(block);
    }
    block.lines.push(line);
  };
  for (const line of lines) {
    const m = SECTION_RE.exec(line) || (SECTION_WORD_RE.test(line) && !isTabLine(line) ? [line, line.trim().replace(/:$/, '')] : null);
    if (m) {
      cur = { name: m[1].trim(), blocks: [] };
      sections.push(cur);
      block = null;
      continue;
    }
    if (isTabLine(line)) pushLine('tab', line.trimEnd());
    else if (!line.trim()) {
      if (block && block.type === 'text') block.lines.push('');
      else block = null;
    } else pushLine('text', line.trimEnd());
  }
  // drop empty start section, trim blank lines
  const out = sections
    .map((s) => ({ ...s, blocks: s.blocks.map((b) => ({ ...b, lines: trimBlank(b.lines) })).filter((b) => b.lines.length) }))
    .filter((s, i) => s.blocks.length || i > 0);
  // Merge duplicate-named sections into numbered names for the tracker (Verse, Verse 2)
  const seen = {};
  out.forEach((s) => {
    const k = s.name.toLowerCase();
    seen[k] = (seen[k] || 0) + 1;
    if (seen[k] > 1) s.name = `${s.name} (${seen[k]})`;
  });
  return { sections: out };
}

function trimBlank(lines) {
  let a = 0;
  let b = lines.length;
  while (a < b && !lines[a].trim()) a++;
  while (b > a && !lines[b - 1].trim()) b--;
  return lines.slice(a, b);
}

/** Try to guess "Title - Artist" / BPM / tuning from the first lines of a paste. */
export function guessMeta(raw) {
  const text = cleanPaste(raw);
  const meta = {};
  const bpm = /(\d{2,3})\s*bpm/i.exec(text) || /tempo[:\s]+(\d{2,3})/i.exec(text);
  if (bpm) meta.bpm = +bpm[1];
  const tun = /tuning[:\s]+([^\n]{2,40})/i.exec(text);
  if (tun) meta.tuning = tun[1].trim();
  const first = text.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 4);
  for (const l of first) {
    const m = /^(.{2,60}?)\s+(?:-|–|by)\s+(.{2,60})$/i.exec(l);
    if (m && !isTabLine(l)) {
      meta.title = m[1].replace(/\b(tab|tabs|guitar pro)\b/gi, '').trim();
      meta.artist = m[2].replace(/\b(tab|tabs)\b/gi, '').trim();
      break;
    }
  }
  return meta;
}
