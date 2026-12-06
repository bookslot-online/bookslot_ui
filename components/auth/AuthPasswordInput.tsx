"use client";

import { Eye, EyeOff } from "lucide-react";
import { useId, useState, type CSSProperties } from "react";

type Props = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  showPasswordLabel: string;
  hidePasswordLabel: string;
  autoComplete?: string;
  required?: boolean;
  invalid?: boolean;
  minLength?: number;
};

export function AuthPasswordInput({
  label,
  value,
  onChange,
  showPasswordLabel,
  hidePasswordLabel,
  autoComplete = "new-password",
  required,
  invalid,
  minLength,
}: Props) {
  const inputId = useId();
  const [revealed, setRevealed] = useState(false);

  return (
    <div className="text-sm font-medium">
      <label className="block" htmlFor={inputId}>
        {label}
      </label>
      <div className="relative mt-2 w-full">
        <input
          id={inputId}
          key={revealed ? "shown" : "hidden"}
          type="text"
          data-masked={revealed ? "false" : "true"}
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          className="auth-password-field field-control focus-ring w-full pe-11"
          style={{ WebkitTextSecurity: revealed ? "none" : "disc" } as CSSProperties}
          value={value}
          onChange={(ev) => onChange(ev.target.value)}
          autoComplete={autoComplete}
          required={required}
          minLength={minLength}
          aria-invalid={invalid ? true : undefined}
          suppressHydrationWarning
        />
        <button
          type="button"
          onClick={() => setRevealed((v) => !v)}
          className="focus-ring absolute inset-y-0 end-0 z-10 flex w-11 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:text-foreground"
          aria-label={revealed ? hidePasswordLabel : showPasswordLabel}
          aria-pressed={revealed}
        >
          <span className="relative grid size-[1.125rem] shrink-0 place-items-center" aria-hidden>
            <Eye
              className={`col-start-1 row-start-1 size-[1.125rem] transition-all duration-200 ease-out ${
                revealed ? "scale-75 opacity-0" : "scale-100 opacity-100"
              }`}
            />
            <EyeOff
              className={`col-start-1 row-start-1 size-[1.125rem] transition-all duration-200 ease-out ${
                revealed ? "scale-100 opacity-100" : "scale-75 opacity-0"
              }`}
            />
          </span>
        </button>
      </div>
    </div>
  );
}