"use client";

import { authSubmitCopy, type AuthSubmitLabels, type AuthSubmitPhase } from "@/lib/auth/authSubmit";

export function AuthSubmitButton({
  phase,
  labels,
  disabled,
}: {
  phase: AuthSubmitPhase;
  labels: AuthSubmitLabels;
  disabled?: boolean;
}) {
  const busy = phase === "pending" || phase === "success";
  return (
    <button
      type="submit"
      disabled={disabled || busy}
      data-auth-submit={phase}
      aria-busy={phase === "pending"}
      className="btn-primary auth-submit-btn focus-ring w-full"
    >
      <span className="auth-submit-btn__mark" aria-hidden="true">
        <span className="auth-submit-btn__orb" />
        <span className="auth-submit-btn__check" />
        <span className="auth-submit-btn__burst" />
      </span>
      <span className="auth-submit-btn__label">{authSubmitCopy(phase, labels)}</span>
    </button>
  );
}
