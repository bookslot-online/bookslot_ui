"use client";

import type { PortfolioAssetPublicDto } from "@/lib/bookslot/types";
import { pickLocalized } from "@/lib/bookslot/localized";
import type { AppLocale } from "@/lib/i18n/locales";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { BookslotImage } from "@/components/public/BookslotImage";
import { useBooking } from "./booking/BookingContext";

export function SalonGallery({
  portfolio,
  locale,
  copy,
}: {
  portfolio: PortfolioAssetPublicDto[];
  locale: AppLocale;
  copy: UiCopy;
}) {
  const { open } = useBooking();
  if (portfolio.length === 0) return null;

  return (
    <section id="gallery" className="salon-section" aria-labelledby="gallery-heading">
      <div className="salon-container">
        <div className="salon-section-head">
          <div>
            <span className="salon-section-rule" aria-hidden />
            <h2 id="gallery-heading" className="salon-section-title">
              {copy.gallery}
            </h2>
          </div>
          <button type="button" className="text-sm font-semibold text-[var(--accent)]" onClick={() => open()}>
            {copy.bookService} →
          </button>
        </div>

        <ul className="salon-gallery-grid">
          {portfolio.map((item, i) => (
            <li key={item.id}>
              <figure>
                <div
                  className={`salon-gallery-frame relative aspect-[4/5] ${i === 0 ? "md:aspect-auto md:min-h-full md:h-full" : ""}`}
                >
                  <BookslotImage
                    src={item.assetPath}
                    alt={pickLocalized(item.captionsByLocale, locale)}
                    className="object-cover"
                    sizes="(max-width:768px) 50vw, 320px"
                  />
                </div>
                <figcaption className="mt-2 text-xs font-medium text-muted-foreground">
                  {pickLocalized(item.captionsByLocale, locale)}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}