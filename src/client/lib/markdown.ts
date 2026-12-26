/**
 * Lightweight, XSS-safe Markdown-to-HTML renderer for Case Studies & CMS Split-View Preview.
 * Escapes all raw HTML first before applying structured Markdown formatting.
 */

function escapeHtml(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function sanitizeUrl(url: string): string {
  const trimmed = url.trim();
  if (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("#")
  ) {
    return trimmed;
  }
  return "#";
}

function formatInline(raw: string): string {
  let out = escapeHtml(raw);
  // Inline code
  out = out.replace(
    /`([^`]+)`/g,
    '<code class="font-mono-data text-[0.85em] px-1.5 py-0.5 rounded bg-(--bg-surface-subtle)">$1</code>',
  );
  // Bold
  out = out.replace(
    /\*\*([^*]+)\*\*/g,
    '<strong class="font-semibold text-(--text-primary)">$1</strong>',
  );
  // Italic
  out = out.replace(/\*([^*]+)\*/g, '<em class="italic">$1</em>');
  // Links [label](url)
  out = out.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, label: string, url: string) => {
    const safeHref = sanitizeUrl(url);
    return `<a href="${safeHref}" target="_blank" rel="noopener noreferrer" class="text-(--accent) underline underline-offset-4">${label}</a>`;
  });
  return out;
}

export function normalizeMarkdownNewlines(markdown: string): string {
  return markdown.replace(/\\n/g, "\n").replace(/\r\n/g, "\n");
}

export function renderSafeMarkdown(markdown: string): string {
  const normalized = normalizeMarkdownNewlines(markdown);
  if (!normalized.trim()) {
    return '<p class="text-sm text-(--text-muted) italic">Belum ada konten studi kasus.</p>';
  }

  const lines = normalized.split("\n");
  const blocks: string[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  let bulletItems: string[] = [];
  let orderedItems: string[] = [];

  const flushLists = () => {
    if (bulletItems.length > 0) {
      blocks.push(
        `<ul class="list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-(--text-secondary)">${bulletItems.join("")}</ul>`,
      );
      bulletItems = [];
    }
    if (orderedItems.length > 0) {
      blocks.push(
        `<ol class="list-decimal pl-5 space-y-1.5 text-sm leading-relaxed text-(--text-secondary)">${orderedItems.join("")}</ol>`,
      );
      orderedItems = [];
    }
  };

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      flushLists();
      if (inCodeBlock) {
        blocks.push(
          `<pre class="neu-card-inset p-4 overflow-x-auto text-xs font-mono-data leading-relaxed"><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`,
        );
        codeLines = [];
        inCodeBlock = false;
      } else {
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(line);
      continue;
    }

    const trimmed = line.trim();
    if (!trimmed) {
      flushLists();
      continue;
    }

    if (/^-{3,}$/.test(trimmed)) {
      flushLists();
      blocks.push('<hr class="border-(--border-hairline) my-4" />');
      continue;
    }

    if (trimmed.startsWith("### ")) {
      flushLists();
      blocks.push(
        `<h3 class="font-display text-base font-semibold mt-5 mb-2 text-(--text-primary)">${formatInline(trimmed.slice(4))}</h3>`,
      );
      continue;
    }

    if (trimmed.startsWith("## ")) {
      flushLists();
      blocks.push(
        `<h2 class="font-display text-lg font-semibold mt-6 mb-2 text-(--text-primary)">${formatInline(trimmed.slice(3))}</h2>`,
      );
      continue;
    }

    if (trimmed.startsWith("# ")) {
      flushLists();
      blocks.push(
        `<h1 class="font-display text-xl font-bold mt-6 mb-2 text-(--text-primary)">${formatInline(trimmed.slice(2))}</h1>`,
      );
      continue;
    }

    if (trimmed.startsWith("> ")) {
      flushLists();
      blocks.push(
        `<blockquote class="border-l-2 border-(--accent) pl-4 py-1 text-sm italic text-(--text-secondary)">${formatInline(trimmed.slice(2))}</blockquote>`,
      );
      continue;
    }

    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      if (orderedItems.length > 0) flushLists();
      bulletItems.push(`<li>${formatInline(trimmed.slice(2))}</li>`);
      continue;
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (bulletItems.length > 0) flushLists();
      orderedItems.push(`<li>${formatInline(orderedMatch[1])}</li>`);
      continue;
    }

    flushLists();
    blocks.push(
      `<p class="text-sm leading-relaxed text-(--text-secondary)">${formatInline(trimmed)}</p>`,
    );
  }

  flushLists();
  if (inCodeBlock && codeLines.length > 0) {
    blocks.push(
      `<pre class="neu-card-inset p-4 overflow-x-auto text-xs font-mono-data"><code>${escapeHtml(codeLines.join("\n"))}</code></pre>`,
    );
  }

  return blocks.join("\n");
}
