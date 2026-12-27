"use client";

import { useEffect, useRef } from "react";
import { Bold, Italic, List, ListOrdered, Underline } from "lucide-react";
import { aboutToDisplayHtml, isAboutEmpty, sanitizeAboutHtml } from "@/lib/bookslot/richText";

type Props = {
  value: string;
  onChange: (html: string) => void;
  hint?: string;
  ariaLabel?: string;
  labels?: {
    bold: string;
    italic: string;
    underline: string;
    bullets: string;
    numbers: string;
  };
};

const DEFAULT_LABELS = {
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  bullets: "List",
  numbers: "Numbered list",
};

function runCommand(command: string) {
  document.execCommand(command, false);
}

export function RichTextEditor({ value, onChange, hint, ariaLabel, labels = DEFAULT_LABELS }: Props) {
  const surfaceRef = useRef<HTMLDivElement>(null);
  const lastHtml = useRef("");

  useEffect(() => {
    const el = surfaceRef.current;
    if (!el) return;
    const next = isAboutEmpty(value) ? "" : aboutToDisplayHtml(value);
    if (next === lastHtml.current) return;
    el.innerHTML = next;
    lastHtml.current = next;
  }, [value]);

  function emit(html: string) {
    const clean = sanitizeAboutHtml(html);
    lastHtml.current = clean;
    onChange(isAboutEmpty(clean) ? "" : clean);
  }

  return (
    <div className="rich-text-editor">
      <div className="rich-text-toolbar" role="toolbar" aria-label="Format">
        <button type="button" className="rich-text-tool" title={labels.bold} aria-label={labels.bold} onMouseDown={(e) => e.preventDefault()} onClick={() => runCommand("bold")}>
          <Bold size={16} strokeWidth={2} />
        </button>
        <button type="button" className="rich-text-tool" title={labels.italic} aria-label={labels.italic} onMouseDown={(e) => e.preventDefault()} onClick={() => runCommand("italic")}>
          <Italic size={16} strokeWidth={2} />
        </button>
        <button type="button" className="rich-text-tool" title={labels.underline} aria-label={labels.underline} onMouseDown={(e) => e.preventDefault()} onClick={() => runCommand("underline")}>
          <Underline size={16} strokeWidth={2} />
        </button>
        <button type="button" className="rich-text-tool" title={labels.bullets} aria-label={labels.bullets} onMouseDown={(e) => e.preventDefault()} onClick={() => runCommand("insertUnorderedList")}>
          <List size={16} strokeWidth={2} />
        </button>
        <button type="button" className="rich-text-tool" title={labels.numbers} aria-label={labels.numbers} onMouseDown={(e) => e.preventDefault()} onClick={() => runCommand("insertOrderedList")}>
          <ListOrdered size={16} strokeWidth={2} />
        </button>
      </div>
      <div
        ref={surfaceRef}
        className="rich-text-surface"
        contentEditable
        role="textbox"
        aria-label={ariaLabel}
        aria-multiline="true"
        data-placeholder={hint ?? ""}
        onInput={(event) => emit((event.currentTarget as HTMLDivElement).innerHTML)}
        onPaste={(event) => {
          event.preventDefault();
          const html = event.clipboardData.getData("text/html") || event.clipboardData.getData("text/plain");
          document.execCommand("insertHTML", false, aboutToDisplayHtml(html));
        }}
        onBlur={(event) => emit(event.currentTarget.innerHTML)}
      />
    </div>
  );
}
