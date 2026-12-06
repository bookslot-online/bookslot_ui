/** Shared with BusyBlockDialog note field and CalendarEventDialog read-only note. */
export const BUSY_BLOCK_NOTE_FIELD_CLASS =
  "mt-1 min-h-[6.5rem] w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 text-foreground outline-none transition-[border-color,box-shadow] focus:border-[color-mix(in_srgb,var(--accent)_55%,var(--surface-border))] focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--accent)_22%,transparent)]";

export const BUSY_BLOCK_NOTE_FIELD_EDIT_CLASS = `${BUSY_BLOCK_NOTE_FIELD_CLASS} resize-y`;

export const BUSY_BLOCK_NOTE_FIELD_READ_CLASS = `${BUSY_BLOCK_NOTE_FIELD_CLASS} max-h-[min(42vh,20rem)] resize-y overflow-y-auto overscroll-contain [-webkit-overflow-scrolling:touch] cursor-default`;