export type Block = { list: true; items: string[] } | { list: false; text: string };

/** Splits plain text from /admin: an empty line starts a new paragraph, and lines starting with "- " make a list. */
export function paragraphs(text: string): Block[] {
  return text.trim().split(/\r?\n\s*\r?\n/).flatMap((part): Block[] => {
    const lines = part.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return [];
    return lines.every((l) => l.startsWith("- ")) ? [{ list: true, items: lines.map((l) => l.slice(2).trim()) }] : [{ list: false, text: lines.join(" ") }];
  });
}
