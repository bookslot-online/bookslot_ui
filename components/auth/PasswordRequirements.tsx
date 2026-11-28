"use client";

import type { PasswordRequirementId } from "@/lib/auth/passwordPolicy";

export type PasswordRequirementsCopy = {
  passwordRequirementsTitle: string;
  passwordReqMinLength: string;
  passwordReqUppercase: string;
  passwordReqDigit: string;
  passwordReqSpecial: string;
};

type Props = {
  unmetIds: PasswordRequirementId[];
  copy: PasswordRequirementsCopy;
};

export function PasswordRequirements({ unmetIds, copy }: Props) {
  if (unmetIds.length === 0) {
    return null;
  }

  const labels: Record<PasswordRequirementId, string> = {
    minLength: copy.passwordReqMinLength,
    uppercase: copy.passwordReqUppercase,
    digit: copy.passwordReqDigit,
    special: copy.passwordReqSpecial,
  };

  return (
    <ul
      className="register-password-hints mt-2 space-y-1.5 text-sm text-[var(--danger)]"
      role="list"
      aria-label={copy.passwordRequirementsTitle}
    >
      {unmetIds.map((id) => (
        <li key={id} className="flex items-center gap-2">
          <span className="size-1.5 shrink-0 rounded-full bg-current" aria-hidden />
          <span>{labels[id]}</span>
        </li>
      ))}
    </ul>
  );
}