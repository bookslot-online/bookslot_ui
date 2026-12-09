"use client";

import type { ReactNode } from "react";

export type ConsentCheckboxProps = {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
  error?: boolean;
};

export function ConsentCheckbox({ id, checked, onChange, children, error }: ConsentCheckboxProps) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start gap-2.5 text-sm font-medium leading-snug">
      <input
        id={id}
        type="checkbox"
        required
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-invalid={error ? true : undefined}
        className="field-control focus-ring mt-0.5 size-4 !h-4 !w-4 min-h-4 min-w-4 !max-w-4 shrink-0 !p-0"
      />
      <span
        className="min-w-0 font-normal"
        onClick={(event) => {
          if ((event.target as HTMLElement).closest("a")) {
            event.stopPropagation();
          }
        }}
      >
        {children}
      </span>
    </label>
  );
}
