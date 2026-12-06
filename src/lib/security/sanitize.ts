/**
 * Sanitizes rich text / Markdown / lightweight HTML content to prevent XSS.
 * Strips dangerous tags (<script>, <iframe>, <object>, <embed>, <style>, <form>),
 * inline event handlers (on*=), and unsafe URI schemes (javascript:, data:text/html).
 */
export function sanitizeRichContent(input: string): string {
  if (!input) return "";

  return input
    .replace(/<\s*(script|style|iframe|object|embed|form|input|meta|link)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
    .replace(/<\s*(script|style|iframe|object|embed|form|input|meta|link)[^>]*\/?\s*>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi, '$1=$2#$2')
    .replace(/(href|src)\s*=\s*(["'])\s*data:text\/html[\s\S]*?\2/gi, '$1=$2#$2')
    .trim();
}

export interface RenderedBlock {
  type: "h2" | "h3" | "ul" | "ol" | "p";
  items?: string[];
  text?: string;
}

/**
 * Parses sanitized Markdown-like text into safe structured blocks for rendering
 * without needing dangerouslySetInnerHTML on untrusted markup.
 */
export function parseSafeRichBlocks(raw: string): RenderedBlock[] {
  const clean = sanitizeRichContent(raw);
  const lines = clean.split(/\r?\n/);
  const blocks: RenderedBlock[] = [];
  let listType: "ul" | "ol" | null = null;
  let listItems: string[] = [];
  let paragraphLines: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({ type: "p", text: paragraphLines.join("\n") });
      paragraphLines = [];
    }
  };

  const flushList = () => {
    if (listType && listItems.length > 0) {
      blocks.push({ type: listType, items: listItems });
    }
    listType = null;
    listItems = [];
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (line.startsWith("### ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h3", text: line.slice(4).trim() });
      continue;
    }

    if (line.startsWith("## ")) {
      flushParagraph();
      flushList();
      blocks.push({ type: "h2", text: line.slice(3).trim() });
      continue;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      flushParagraph();
      if (listType === "ol") flushList();
      listType = "ul";
      listItems.push(line.slice(2).trim());
      continue;
    }

    const olMatch = line.match(/^\d+\.\s+(.*)$/);
    if (olMatch) {
      flushParagraph();
      if (listType === "ul") flushList();
      listType = "ol";
      listItems.push(olMatch[1].trim());
      continue;
    }

    flushList();
    paragraphLines.push(rawLine);
  }

  flushParagraph();
  flushList();

  return blocks;
}
