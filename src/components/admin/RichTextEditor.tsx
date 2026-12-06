"use client";

import { useRef, useState } from "react";
import { Bold, Eye, Heading2, Italic, Link2, List, ListOrdered, Pencil } from "lucide-react";

export function RichTextEditor({
  label,
  value,
  onChange,
  rows = 8,
  required = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  rows?: number;
  required?: boolean;
  placeholder?: string;
}) {
  const [preview, setPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const wrapSelection = (before: string, after = "") => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end) || "text";
    const updated =
      value.slice(0, start) + before + selected + after + value.slice(end);
    onChange(updated);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + before.length, start + before.length + selected.length);
    });
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs font-semibold uppercase tracking-wide text-slate-700 dark:text-slate-300">
          {label} {required ? "*" : ""}
        </label>
        <button
          type="button"
          onClick={() => setPreview((p) => !p)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] dark:text-[#22D3EE] hover:underline"
        >
          {preview ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          <span>{preview ? "Edit" : "Preview"}</span>
        </button>
      </div>

      <div className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0B1020] overflow-hidden">
        {!preview && (
          <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E152B] px-2.5 py-1.5">
            <button
              type="button"
              onClick={() => wrapSelection("**", "**")}
              title="Bold"
              className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              <Bold className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection("_", "_")}
              title="Italic"
              className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              <Italic className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection("\n## ", "\n")}
              title="Heading"
              className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              <Heading2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection("\n- ", "")}
              title="Bullet List"
              className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              <List className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection("\n1. ", "")}
              title="Numbered List"
              className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              <ListOrdered className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => wrapSelection("[", "](https://www.cgsoft.in)")}
              title="Insert Link"
              className="rounded-lg p-1.5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800"
            >
              <Link2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {preview ? (
          <div className="min-h-[160px] p-4 text-sm leading-relaxed whitespace-pre-line text-slate-700 dark:text-slate-200">
            {value || "Nothing to preview yet."}
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            required={required}
            rows={rows}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full bg-transparent px-3.5 py-2.5 text-sm text-[#111827] dark:text-[#F8FAFC] focus:outline-none"
          />
        )}
      </div>
    </div>
  );
}
