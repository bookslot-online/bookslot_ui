export type MatchedSubstring = {
  offset: number;
  length: number;
};

export type TextSegment = {
  text: string;
  matched: boolean;
};

export function splitMatchedText(
  text: string,
  matches: MatchedSubstring[] | undefined,
): TextSegment[] {
  if (!text) return [];
  if (!matches?.length) return [{ text, matched: false }];

  const ordered = [...matches]
    .filter((m) => m.length > 0 && m.offset >= 0 && m.offset < text.length)
    .sort((a, b) => a.offset - b.offset);

  const segments: TextSegment[] = [];
  let cursor = 0;
  for (const match of ordered) {
    const start = Math.max(match.offset, cursor);
    const end = Math.min(text.length, match.offset + match.length);
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), matched: false });
    }
    if (end > start) {
      segments.push({ text: text.slice(start, end), matched: true });
      cursor = end;
    }
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), matched: false });
  }
  return segments;
}
