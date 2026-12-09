"use client";

import type { ReactNode } from "react";
import { Checkbox } from "@/components/ui/Checkbox";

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
      <Checkbox
        id={id}
        required
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-invalid={error ? true : undefined}
        className="mt-0.5 self-start"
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
