"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";

export type AppSelectOption = {
  value: string;
  label: string;
  detail?: string;
};

export function AppSelect({
  value,
  options,
  placeholder,
  labelledBy,
  disabled,
  className = "",
  onChange,
}: {
  value: string;
  options: AppSelectOption[];
  placeholder: string;
  labelledBy?: string;
  disabled?: boolean;
  className?: string;
  onChange: (value: string) => void;
}) {
  const listId = useId();
  const valueId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const selectedIndex = useMemo(
    () => options.findIndex((option) => option.value === value),
    [options, value],
  );
  const [activeIndex, setActiveIndex] = useState(Math.max(0, selectedIndex));
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  useLayoutEffect(() => {
    if (!open) return;
    const trigger = rootRef.current?.querySelector<HTMLElement>(".app-select-trigger");
    if (!trigger) return;
    const box = trigger.getBoundingClientRect();
    const spaceBelow = window.innerHeight - box.bottom - 12;
    setOpenUp(spaceBelow < 140 && box.top > spaceBelow);
  }, [open, options.length]);

  useEffect(() => {
    if (!open) return;
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : 0);
    function onDoc(event: PointerEvent) {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    }
    document.addEventListener("pointerdown", onDoc);
    return () => document.removeEventListener("pointerdown", onDoc);
  }, [open, selectedIndex]);

  useEffect(() => {
    if (!open) return;
    const el = menuRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  function choose(next: string) {
    onChange(next);
    setOpen(false);
  }

  function move(delta: number) {
    if (options.length === 0) return;
    setActiveIndex((current) => {
      const start = current < 0 ? 0 : current;
      return (start + delta + options.length) % options.length;
    });
  }

  return (
    <div ref={rootRef} className={`app-select ${open ? "z-30" : "z-[1]"} ${className}`.trim()}>
      <button
        type="button"
        className="field-control app-select-trigger focus-ring"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={labelledBy ? `${labelledBy} ${valueId}` : undefined}
        data-open={open ? "true" : "false"}
        disabled={disabled}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            if (!open) setOpen(true);
            else move(1);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) setOpen(true);
            else move(-1);
          } else if (event.key === "Enter" || event.key === " ") {
            if (open) {
              event.preventDefault();
              const option = options[activeIndex];
              if (option) choose(option.value);
            }
          } else if (event.key === "Escape" && open) {
            event.preventDefault();
            setOpen(false);
          }
        }}
      >
        <span id={valueId} className="app-select-value" data-placeholder={selected ? "false" : "true"}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronDown className="app-select-chevron" strokeWidth={2} aria-hidden />
      </button>
      {open ? (
        <ul
          ref={menuRef}
          id={listId}
          className={`app-select-menu${openUp ? " app-select-menu--up" : ""}`}
          role="listbox"
          aria-labelledby={labelledBy}
        >
          {options.length === 0 ? (
            <li className="app-select-option pointer-events-none opacity-60" role="presentation">
              <span className="app-select-option-copy">
                <span className="app-select-option-label">{placeholder}</span>
              </span>
            </li>
          ) : (
            options.map((option, index) => {
              const isSelected = option.value === value;
              return (
                <li key={option.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    data-index={index}
                    aria-selected={isSelected}
                    data-selected={isSelected ? "true" : "false"}
                    data-active={index === activeIndex ? "true" : "false"}
                    className="app-select-option"
                    onMouseEnter={() => setActiveIndex(index)}
                    onClick={() => choose(option.value)}
                  >
                    <span className="app-select-option-copy">
                      <span className="app-select-option-label">{option.label}</span>
                      {option.detail ? <span className="app-select-option-detail">{option.detail}</span> : null}
                    </span>
                    {isSelected ? <Check className="app-select-check" strokeWidth={2.25} aria-hidden /> : null}
                  </button>
                </li>
              );
            })
          )}
        </ul>
      ) : null}
    </div>
  );
}
