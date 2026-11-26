"use client";

import { SERVICE_CURRENCIES } from "@/lib/bookslot/currency";

export function CurrencySelect({
  id,
  value,
  onChange,
  className = "field-control focus-ring mt-2",
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  const options = SERVICE_CURRENCIES.includes(value as (typeof SERVICE_CURRENCIES)[number])
    ? SERVICE_CURRENCIES
    : ([value, ...SERVICE_CURRENCIES] as readonly string[]);

  return (
    <select
      id={id}
      className={`field-control-select ${className}`}
      value={value}
      onChange={(ev) => onChange(ev.target.value)}
      suppressHydrationWarning
    >
      {options.map((code) => (
        <option key={code} value={code}>
          {code}
        </option>
      ))}
    </select>
  );
}
