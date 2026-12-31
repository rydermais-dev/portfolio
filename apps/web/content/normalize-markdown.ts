// Repair flattened Markdown with numbered, bold section headings.
// Preserve ordinary prose and Markdown that already has paragraph breaks.
export function normalizeMarkdown(body: string, title?: string): string {
  const text = body.trim();
  if (/\n\s*\n|^```|^#{1,6}\s/m.test(text)) return body;
  const heading = /\*\*(\d+\.\s+[^\n]+?)\*\*\s*(?:[—–-]\s*)?/g;
  if ([...text.matchAll(heading)].length < 2) return body;
  let result = text;
  const firstBold = result.match(/^\*\*([^*\n]+)\*\*\s*/);
  if (firstBold && title && firstBold[1].trim().toLocaleLowerCase() === title.trim().toLocaleLowerCase()) {
    result = result.slice(firstBold[0].length);
  }
  result = result.replace(heading, '\n\n## $1\n\n');
  result = result.replace(/\s+\*\*(\([a-z]\)\s+[^*]+?:)\*\*\s*/gi, '\n\n- **$1** ');
  result = result.replace(/\s*`(function\s+[^`\n]+\{[^`\n]+)`\.?/g, '\n\n```javascript\n$1\n```\n\n');
  return result.replace(/\n{3,}/g, '\n\n').trim();
}

export function containsMarkdown(text: string) {
  return /(^|\n)\s*(?:#{1,6}\s|```|[-*+]\s|\d+\.\s)|\*\*[^*]+\*\*|`[^`]+`/.test(text);
}
