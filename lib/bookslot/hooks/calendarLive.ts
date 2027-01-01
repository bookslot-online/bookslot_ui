export function sseBlockRequestsCalendarRefresh(block: string): boolean {
  if (!block) {
    return false;
  }
  return /(?:^|\n)event:\s*calendar(?:\r?\n|$)/.test(block);
}

export function splitSseBlocks(buffer: string): { blocks: string[]; rest: string } {
  const parts = buffer.split(/\r?\n\r?\n/);
  if (parts.length <= 1) {
    return { blocks: [], rest: buffer };
  }
  return { blocks: parts.slice(0, -1), rest: parts[parts.length - 1] ?? "" };
}
