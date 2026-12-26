import { useRef, useState, type KeyboardEvent } from "react";
import {
  Bold,
  Code,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
} from "lucide-react";
import { renderSafeMarkdown } from "../lib/markdown";

interface RichMarkdownEditorProps {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
}

type ViewMode = "split" | "write" | "preview";

export function RichMarkdownEditor({
  value,
  onChange,
  placeholder = "Tulis studi kasus di sini...",
}: RichMarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("split");

  const applyWrap = (before: string, after: string, fallbackText: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || fallbackText;
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursorStart = start + before.length;
      const cursorEnd = cursorStart + selected.length;
      el.setSelectionRange(cursorStart, cursorEnd);
    });
  };

  const applyLinePrefix = (prefix: string, fallbackText: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;

    if (start === end) {
      const needsNewline = start > 0 && value[start - 1] !== "\n";
      const insert = `${needsNewline ? "\n" : ""}${prefix}${fallbackText}`;
      const next = value.slice(0, start) + insert + value.slice(end);
      onChange(next);
      requestAnimationFrame(() => {
        el.focus();
        const selStart = start + (needsNewline ? 1 : 0) + prefix.length;
        el.setSelectionRange(selStart, selStart + fallbackText.length);
      });
      return;
    }

    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const selectedBlock = value.slice(lineStart, end);
    const formatted = selectedBlock
      .split("\n")
      .map((line, idx) => {
        const linePrefix = prefix === "1. " ? `${idx + 1}. ` : prefix;
        return line.startsWith(linePrefix) ? line : `${linePrefix}${line}`;
      })
      .join("\n");

    const next = value.slice(0, lineStart) + formatted + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(lineStart, lineStart + formatted.length);
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
      e.preventDefault();
      applyWrap("**", "**", "teks tebal");
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "i") {
      e.preventDefault();
      applyWrap("*", "*", "teks miring");
    }
  };

  const toolbarButtons = [
    {
      label: "Judul Bagian (H2)",
      icon: Heading2,
      action: () => applyLinePrefix("## ", "Judul Bagian"),
    },
    {
      label: "Subjudul (H3)",
      icon: Heading3,
      action: () => applyLinePrefix("### ", "Subjudul"),
    },
    {
      label: "Tebal (Ctrl+B)",
      icon: Bold,
      action: () => applyWrap("**", "**", "teks tebal"),
    },
    {
      label: "Miring (Ctrl+I)",
      icon: Italic,
      action: () => applyWrap("*", "*", "teks miring"),
    },
    {
      label: "Poin / Bullet List",
      icon: List,
      action: () => applyLinePrefix("- ", "Poin pertama"),
    },
    {
      label: "Daftar Bernomor",
      icon: ListOrdered,
      action: () => applyLinePrefix("1. ", "Langkah pertama"),
    },
    {
      label: "Kutipan (Quote)",
      icon: Quote,
      action: () => applyLinePrefix("> ", "Kutipan penting"),
    },
    {
      label: "Kode",
      icon: Code,
      action: () => applyWrap("`", "`", "kode"),
    },
    {
      label: "Tautan (Link)",
      icon: LinkIcon,
      action: () => applyWrap("[", "](https://)", "teks tautan"),
    },
    {
      label: "Garis Pemisah",
      icon: Minus,
      action: () => applyLinePrefix("---\n", ""),
    },
  ];

  return (
    <div className="space-y-3">
      {/* Toolbar Pemformatan Teks */}
      <div className="neu-card-inset p-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {toolbarButtons.map((btn) => {
            const Icon = btn.icon;
            return (
              <button
                key={btn.label}
                type="button"
                title={btn.label}
                aria-label={btn.label}
                onClick={btn.action}
                className="neu-button p-2 text-(--text-secondary) hover:text-(--accent) cursor-pointer"
              >
                <Icon className="w-3.5 h-3.5" />
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center gap-1">
          {(
            [
              ["split", "Split"],
              ["write", "Tulis"],
              ["preview", "Pratinjau"],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-data cursor-pointer transition-all ${
                viewMode === mode
                  ? "neu-button text-(--accent) font-semibold"
                  : "text-(--text-muted) hover:text-(--text-primary)"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Editor & Live Preview */}
      <div
        className={`grid grid-cols-1 gap-4 ${
          viewMode === "split" ? "lg:grid-cols-2" : ""
        }`}
      >
        {viewMode !== "preview" && (
          <textarea
            ref={textareaRef}
            rows={14}
            spellCheck={false}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="neu-input text-sm leading-relaxed resize-y"
          />
        )}

        {viewMode !== "write" && (
          <div
            className="neu-card-inset p-5 overflow-y-auto max-h-[400px] space-y-3"
            dangerouslySetInnerHTML={{
              __html: renderSafeMarkdown(value),
            }}
          />
        )}
      </div>
    </div>
  );
}
