"use client";

import { Instagram, Phone } from "lucide-react";
import type { WeeklyHourBlock } from "@/lib/bookslot/types";
import { formatHourLine, normalizeWeeklyHours } from "@/lib/bookslot/weeklyHours";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { useBooking } from "./booking/BookingContext";

export function SalonContact({
  hours,
  phone,
  instagram,
  copy,
}: {
  hours?: WeeklyHourBlock[] | null;
  phone?: string | null;
  instagram?: string | null;
  copy: UiCopy;
}) {
  const { open } = useBooking();
  const blocks = hours ? normalizeWeeklyHours(hours) : [];

  return (
    <section id="contact" className="salon-section salon-section-last" aria-labelledby="contact-heading">
      <div className="salon-container">
        <span className="salon-section-rule" aria-hidden />
        <h2 id="contact-heading" className="salon-section-title">
          {copy.contact}
        </h2>

        <div className="salon-contact-bento">
          <div className="salon-contact-card glass-panel">
            {blocks.length > 0 && (
              <>
                <h3 className="section-label">{copy.hours}</h3>
                <ul className="mt-4 space-y-2 text-sm">
                  {blocks.map((b) => (
                    <li
                      key={b.dayOfWeek}
                      className="flex justify-between gap-4 border-b border-[var(--surface-border)] py-2 last:border-0"
                    >
                      {formatHourLine(b)}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div className="salon-contact-card glass-panel-strong flex flex-col justify-between gap-6">
            <div className="space-y-3 text-sm font-medium">
              {phone && (
                <a href={`tel:${phone}`} className="inline-flex items-center gap-2.5 hover:text-[var(--accent)]">
                  <Phone size={18} aria-hidden /> {phone}
                </a>
              )}
              {instagram && (
                <a
                  href={`https://instagram.com/${instagram}`}
                  className="inline-flex items-center gap-2.5 hover:text-[var(--accent)]"
                  target="_blank"
                  rel="noreferrer"
                >
                  <Instagram size={18} aria-hidden /> @{instagram}
                </a>
              )}
            </div>
            <button type="button" className="btn-primary btn-primary--lux focus-ring w-full" onClick={() => open()}>
              {copy.scrollToBook}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}