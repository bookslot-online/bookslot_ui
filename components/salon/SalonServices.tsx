"use client";

import type { TreatmentPublicDto } from "@/lib/bookslot/types";
import { formatMinorUnits, pickLocalized } from "@/lib/bookslot/localized";
import type { AppLocale } from "@/lib/i18n/locales";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { useBooking } from "./booking/BookingContext";

export function SalonServices({
  treatments,
  locale,
  copy,
}: {
  treatments: TreatmentPublicDto[];
  locale: AppLocale;
  copy: UiCopy;
}) {
  const { open } = useBooking();

  return (
    <section id="services" className="salon-section" aria-labelledby="services-heading">
      <div className="salon-container">
        <div className="salon-section-head">
          <div>
            <span className="salon-section-rule" aria-hidden />
            <h2 id="services-heading" className="salon-section-title">
              {copy.services}
            </h2>
            <p className="salon-section-lead">{copy.stepPickService}</p>
          </div>
        </div>

        <ul className="salon-service-grid">
          {treatments.map((t) => (
            <li key={t.id}>
              <article className="salon-service-card">
                <div>
                  <h3 className="text-lg font-semibold tracking-tight">
                    {pickLocalized(t.titlesByLocale, locale)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground line-clamp-3">
                    {pickLocalized(t.descriptionsByLocale, locale)}
                  </p>
                  <p className="mt-4">
                    <span className="salon-price-pill">
                      {formatMinorUnits(t.priceMinorUnits)}
                      <span className="opacity-60">·</span>
                      {t.durationMinutes} min
                    </span>
                  </p>
                </div>
                <button type="button" className="btn-primary focus-ring w-full" onClick={() => open({ treatmentId: t.id })}>
                  {copy.bookService}
                </button>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}