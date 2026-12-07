import type { InputHTMLAttributes } from "react";

export function TimeField({
  className = "",
  compact = false,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & { compact?: boolean }) {
  return (
    <input
      type="time"
      step={60}
      className={`field-control time-field disabled:opacity-40 ${compact ? "time-field-compact" : ""} ${className}`.trim()}
      {...props}
    />
  );
}
