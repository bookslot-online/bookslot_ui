import type { CSSProperties } from "react";
import type { BookslotAdminTranslations } from "@/lib/i18n/bookslotTranslations";
import type { ReservationPublicDto } from "./types";

export type EventStatus = ReservationPublicDto["status"];

export function eventStatusLabel(status: EventStatus, t: BookslotAdminTranslations): string {
  switch (status) {
    case "PENDING":
      return t.statusPending;
    case "CONFIRMED":
      return t.statusConfirmed;
    case "CANCELLED":
      return t.statusCancelled;
    case "NO_SHOW":
      return t.statusNoShow;
    case "BLOCKED":
      return t.statusBlocked;
    default:
      return status;
  }
}

export function eventBlockStyle(status: EventStatus): CSSProperties {
  switch (status) {
    case "PENDING":
      return {
        border: "1px dashed color-mix(in srgb, var(--accent) 70%, var(--surface-border))",
        background: "color-mix(in srgb, var(--accent) 16%, var(--surface))",
        color: "var(--foreground)",
        boxShadow: "inset 3px 0 0 var(--accent)",
      };
    case "CONFIRMED":
      return {
        border: "1px solid color-mix(in srgb, var(--accent) 55%, var(--surface-border))",
        background: "color-mix(in srgb, var(--accent) 34%, var(--surface))",
        color: "var(--foreground)",
        boxShadow: "inset 3px 0 0 var(--accent)",
      };
    case "CANCELLED":
      return {
        border: "1px solid var(--surface-border)",
        background: "color-mix(in srgb, var(--foreground) 6%, var(--surface))",
        color: "var(--muted-foreground)",
        opacity: 0.7,
        boxShadow: "inset 3px 0 0 color-mix(in srgb, var(--foreground) 28%, transparent)",
        textDecoration: "line-through",
      };
    case "NO_SHOW":
      return {
        border: "1px solid color-mix(in srgb, var(--danger) 45%, var(--surface-border))",
        background: "color-mix(in srgb, var(--danger) 16%, var(--surface))",
        color: "var(--foreground)",
        boxShadow: "inset 3px 0 0 var(--danger)",
      };
    case "BLOCKED":
      return {
        border: "1px dashed var(--surface-border)",
        background: "color-mix(in srgb, var(--foreground) 9%, var(--surface))",
        color: "var(--muted-foreground)",
        boxShadow: "inset 3px 0 0 color-mix(in srgb, var(--foreground) 32%, transparent)",
      };
    default:
      return eventBlockStyle("CONFIRMED");
  }
}

export function eventPillStyle(status: EventStatus): CSSProperties {
  const base: CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    borderRadius: 999,
    padding: "0.25rem 0.65rem",
    fontSize: "0.75rem",
    fontWeight: 600,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
  };
  switch (status) {
    case "PENDING":
      return {
        ...base,
        background: "color-mix(in srgb, var(--accent) 22%, transparent)",
        color: "color-mix(in srgb, var(--accent) 88%, var(--foreground))",
      };
    case "CONFIRMED":
      return {
        ...base,
        background: "color-mix(in srgb, var(--accent) 34%, transparent)",
        color: "color-mix(in srgb, var(--accent) 75%, var(--foreground))",
      };
    case "CANCELLED":
      return {
        ...base,
        background: "color-mix(in srgb, var(--foreground) 10%, transparent)",
        color: "var(--muted-foreground)",
      };
    case "NO_SHOW":
      return {
        ...base,
        background: "color-mix(in srgb, var(--danger) 18%, transparent)",
        color: "color-mix(in srgb, var(--danger) 78%, var(--foreground))",
      };
    case "BLOCKED":
      return {
        ...base,
        background: "color-mix(in srgb, var(--foreground) 8%, transparent)",
        color: "var(--muted-foreground)",
        border: "1px dashed var(--surface-border)",
      };
    default:
      return eventPillStyle("CONFIRMED");
  }
}
