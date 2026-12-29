"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import type { InputHTMLAttributes } from "react";

function clampSteppedValue(value: number, min?: number, max?: number) {
  let next = value;
  if (min != null && Number.isFinite(min)) next = Math.max(min, next);
  if (max != null && Number.isFinite(max)) next = Math.min(max, next);
  return next;
}

export function NumberField({
  value,
  min,
  max,
  step = 1,
  disabled,
  className = "",
  decreaseLabel,
  increaseLabel,
  onChange,
  onStep,
  onBlur,
  onKeyDown,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> & {
  value: string;
  decreaseLabel: string;
  increaseLabel: string;
  onChange: (value: string) => void;
  onStep?: (value: string) => void;
}) {
  const numericStep = typeof step === "number" ? step : Number(step) || 1;
  const minValue = min == null || min === "" ? undefined : Number(min);
  const maxValue = max == null || max === "" ? undefined : Number(max);
  const parsed = Number.parseInt(String(value), 10);
  const atMin = minValue != null && Number.isFinite(parsed) && parsed <= minValue;
  const atMax = maxValue != null && Number.isFinite(parsed) && parsed >= maxValue;

  function emit(next: number, stepped: boolean) {
    const text = String(next);
    onChange(text);
    if (stepped) onStep?.(text);
  }

  function stepBy(delta: number) {
    if (disabled) return;
    const base = Number.isFinite(parsed) ? parsed : minValue ?? 0;
    emit(clampSteppedValue(base + delta * numericStep, minValue, maxValue), true);
  }

  return (
    <div className={`number-field ${className}`.trim()}>
      <input
        {...props}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        className="field-control field-control-no-spin tabular-nums"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
      />
      <div className="number-field-steppers">
        <button
          type="button"
          className="number-field-step focus-ring"
          disabled={disabled || atMax}
          aria-label={increaseLabel}
          tabIndex={-1}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => stepBy(1)}
        >
          <ChevronUp strokeWidth={1.75} aria-hidden />
        </button>
        <button
          type="button"
          className="number-field-step focus-ring"
          disabled={disabled || atMin}
          aria-label={decreaseLabel}
          tabIndex={-1}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => stepBy(-1)}
        >
          <ChevronDown strokeWidth={1.75} aria-hidden />
        </button>
      </div>
    </div>
  );
}
