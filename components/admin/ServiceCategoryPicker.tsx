"use client";

import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

const fieldClass =
  "mt-1 w-full min-w-0 rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2";

export function ServiceCategoryPicker({
  value,
  options,
  onChange,
  onRenameGroup,
  onDeleteGroup,
  pending,
  label,
  noneLabel,
  addLabel,
  editLabel,
  deleteLabel,
  saveLabel,
  cancelLabel,
  placeholder,
  hint,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
  onRenameGroup: (from: string, to: string) => void | Promise<void>;
  onDeleteGroup: (name: string) => void;
  pending?: boolean;
  label: string;
  noneLabel: string;
  addLabel: string;
  editLabel: string;
  deleteLabel: string;
  saveLabel: string;
  cancelLabel: string;
  placeholder: string;
  hint: string;
}) {
  const fieldId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"select" | "create" | "rename">("select");
  const [draft, setDraft] = useState("");
  const [renameFrom, setRenameFrom] = useState("");
  const selectedKey = value.trim().toLocaleLowerCase();

  useEffect(() => {
    if (mode === "select") return;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [mode]);

  useEffect(() => {
    if (!open) return;
    function onDoc(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onDoc);
    return () => document.removeEventListener("pointerdown", onDoc);
  }, [open]);

  function commitDraft() {
    const next = draft.trim();
    if (!next || pending) return;
    if (mode === "rename") {
      void onRenameGroup(renameFrom, next);
    } else {
      onChange(next);
    }
    setDraft("");
    setRenameFrom("");
    setMode("select");
  }

  function cancelDraft() {
    setDraft("");
    setRenameFrom("");
    setMode("select");
  }

  function startCreate() {
    setOpen(false);
    setMode("create");
    setDraft("");
    setRenameFrom("");
  }

  function startRename(name: string) {
    setOpen(false);
    setMode("rename");
    setRenameFrom(name);
    setDraft(name);
  }

  const seen = new Set(options.map((item) => item.toLocaleLowerCase()));
  const selectOptions = value.trim() && !seen.has(selectedKey) ? [...options, value.trim()] : options;
  const display = value.trim() || noneLabel;

  return (
    <div className="text-sm sm:col-span-2" ref={rootRef}>
      <label htmlFor={fieldId} className="block">
        {label}
      </label>
      {mode !== "select" ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <input
            id={fieldId}
            ref={inputRef}
            className={fieldClass}
            value={draft}
            placeholder={placeholder}
            aria-label={placeholder}
            disabled={pending}
            suppressHydrationWarning
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitDraft();
              }
              if (event.key === "Escape") {
                event.preventDefault();
                cancelDraft();
              }
            }}
          />
          <div className="flex gap-2 sm:shrink-0">
            <button
              type="button"
              className="btn-primary flex-1 px-3 sm:flex-none"
              onClick={commitDraft}
              disabled={pending || !draft.trim()}
            >
              <Check className="size-4" strokeWidth={2} aria-hidden />
              {mode === "rename" ? saveLabel : addLabel}
            </button>
            <button type="button" className="btn-ghost px-3" onClick={cancelDraft} disabled={pending}>
              <X className="size-4" strokeWidth={2} aria-hidden />
              {cancelLabel}
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-stretch">
          <div className="relative min-w-0 flex-1">
            <button
              id={fieldId}
              type="button"
              className={`field-control-select ${fieldClass} text-left`}
              aria-haspopup="listbox"
              aria-expanded={open}
              disabled={pending}
              onClick={() => setOpen((current) => !current)}
            >
              {display}
            </button>
            {open ? (
              <ul
                className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-[var(--surface-border)] bg-[var(--surface)] py-1 shadow-lg"
                role="listbox"
                aria-label={label}
              >
                <li>
                  <button
                    type="button"
                    role="option"
                    aria-selected={!value.trim()}
                    className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
                    onClick={() => {
                      onChange("");
                      setOpen(false);
                    }}
                  >
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">{noneLabel}</span>
                    {!value.trim() ? <Check className="size-4 shrink-0" strokeWidth={2} aria-hidden /> : null}
                  </button>
                </li>
                {selectOptions.map((option) => {
                  const selected = option.toLocaleLowerCase() === selectedKey;
                  return (
                    <li key={option.toLocaleLowerCase()} className="flex items-center gap-0.5 pr-1">
                      <button
                        type="button"
                        role="option"
                        aria-selected={selected}
                        className="flex min-w-0 flex-1 items-center gap-2 px-3 py-2 text-left hover:bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
                        onClick={() => {
                          onChange(option);
                          setOpen(false);
                        }}
                      >
                        <span className="min-w-0 flex-1 truncate">{option}</span>
                        {selected ? <Check className="size-4 shrink-0" strokeWidth={2} aria-hidden /> : null}
                      </button>
                      <button
                        type="button"
                        className="btn-ghost grid size-9 shrink-0 place-items-center"
                        aria-label={`${editLabel}: ${option}`}
                        disabled={pending}
                        onClick={() => startRename(option)}
                      >
                        <Pencil className="size-3.5" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        className="btn-ghost grid size-9 shrink-0 place-items-center text-red-600"
                        aria-label={`${deleteLabel}: ${option}`}
                        disabled={pending}
                        onClick={() => {
                          setOpen(false);
                          onDeleteGroup(option);
                        }}
                      >
                        <Trash2 className="size-3.5" strokeWidth={1.8} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>
          <button type="button" className="btn-secondary shrink-0 sm:px-4" onClick={startCreate} disabled={pending}>
            <Plus className="size-4" strokeWidth={2} aria-hidden />
            {addLabel}
          </button>
        </div>
      )}
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
