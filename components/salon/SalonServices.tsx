"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { BookslotImage } from "@/components/public/BookslotImage";
import { ServiceCatalogFilter } from "@/components/salon/ServiceCatalogFilter";
import { ServicePhotoCarousel } from "@/components/salon/ServicePhotoCarousel";
import type { TreatmentPublicDto } from "@/lib/bookslot/types";
import { formatDurationForLocale } from "@/lib/bookslot/formatDuration";
import { resolveDisplayCurrency } from "@/lib/bookslot/currency";
import { formatMinorUnits, pickLocalized, pickLocalizedRichText } from "@/lib/bookslot/localized";
import { aboutPlainText, aboutToDisplayHtml, isAboutEmpty } from "@/lib/bookslot/richText";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import {
  groupedTreatments,
  matchesServiceQuery,
  shouldUseServiceCatalog,
  treatmentCategory,
  uniqueCategories,
} from "@/lib/bookslot/serviceCatalog";
import type { AppLocale } from "@/lib/i18n/locales";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { useBooking } from "./booking/BookingContext";

function photosFor(treatment: TreatmentPublicDto): string[] {
  if (treatment.resultAssetPaths?.length) return treatment.resultAssetPaths;
  if (treatment.coverAssetPath) return [treatment.coverAssetPath];
  return [];
}

function ServiceCopy({ text, className }: { text: string; className?: string }) {
  const html = aboutToDisplayHtml(text);
  if (isAboutEmpty(html)) return null;
  return <div className={`salon-service-copy ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

function ServiceMedia({ photos, alt, copy }: { photos: string[]; alt: string; copy: UiCopy }) {
  if (!photos.length) {
    return <div className="salon-service-media-empty" aria-hidden />;
  }
  return <ServicePhotoCarousel photos={photos} alt={alt} copy={copy} />;
}

function EditorialCard({
  treatment,
  index,
  locale,
  copy,
  defaultCurrency,
  onBook,
  bookingFlowEnabled,
}: {
  treatment: TreatmentPublicDto;
  index: number;
  locale: AppLocale;
  copy: UiCopy;
  defaultCurrency?: string;
  onBook: () => void;
  bookingFlowEnabled: boolean;
}) {
  const name = pickLocalized(treatment.titlesByLocale, locale);
  const description = pickLocalizedRichText(treatment.descriptionsByLocale, locale);
  const photos = photosFor(treatment);
  const priceCode = resolveDisplayCurrency(defaultCurrency, treatment.currency);
  return (
    <article
      className={`salon-service-editorial ${photos.length ? "" : "salon-service-editorial--copy-only"} ${index % 2 === 1 ? "salon-service-editorial--flip" : ""}`}
    >
      {photos.length ? <ServiceMedia photos={photos} alt={name} copy={copy} /> : null}
      <div className="flex flex-col justify-center gap-6 p-6 md:p-10">
        <div>
          <h3 className="text-2xl font-semibold tracking-tight md:text-[1.75rem]">{name}</h3>
          {description ? <ServiceCopy text={description} className="mt-4 text-base leading-relaxed" /> : null}
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="salon-price-pill">{formatMinorUnits(treatment.priceMinorUnits, priceCode, intlLocale(locale))}</span>
            <span className="salon-meta-pill">{formatDurationForLocale(treatment.durationMinutes, locale)}</span>
          </div>
        </div>
        <button
          type="button"
          className="btn-primary btn-primary--lux w-full sm:w-auto sm:self-start"
          disabled={!bookingFlowEnabled}
          onClick={onBook}
        >
          {copy.bookService}
        </button>
      </div>
    </article>
  );
}

export function SalonServices({
  treatments,
  locale,
  copy,
  defaultCurrency,
}: {
  treatments: TreatmentPublicDto[];
  locale: AppLocale;
  copy: UiCopy;
  defaultCurrency?: string;
}) {
  const { open, bookingFlowEnabled } = useBooking();
  const catalog = shouldUseServiceCatalog(treatments);
  const categories = uniqueCategories(treatments, locale);
  const sectionRef = useRef<HTMLElement>(null);
  const shouldSnapToCatalog = useRef(false);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("all");
  const [openId, setOpenId] = useState<string | null>(null);

  useLayoutEffect(() => {
    if (!shouldSnapToCatalog.current) return;
    shouldSnapToCatalog.current = false;
    sectionRef.current?.scrollIntoView({ block: "start", behavior: "auto" });
  }, [group, query]);

  function changeGroup(next: string) {
    if (next === group) return;
    shouldSnapToCatalog.current = true;
    setOpenId(null);
    setGroup(next);
  }

  const visible = useMemo(() => {
    return treatments.filter((treatment) => {
      if (!matchesServiceQuery(treatment, query, locale)) return false;
      if (group === "all") return true;
      return treatmentCategory(treatment, locale).toLocaleLowerCase() === group;
    });
  }, [treatments, query, group, locale]);

  const sections = useMemo(
    () => groupedTreatments(visible, copy.servicesUncategorized, locale),
    [visible, copy.servicesUncategorized, locale],
  );

  return (
    <section id="services" ref={sectionRef} className="salon-section" aria-labelledby="services-heading">
      <div className="salon-container">
        <p className="section-label">{copy.services}</p>
        <h2 id="services-heading" className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight md:text-4xl">
          {copy.stepPickService}
        </h2>

        {catalog ? (
          <>
            <ServiceCatalogFilter
              query={query}
              onQueryChange={(value) => {
                shouldSnapToCatalog.current = true;
                setQuery(value);
              }}
              group={group}
              onGroupChange={changeGroup}
              categories={categories}
              copy={copy}
            />

            {visible.length === 0 ? (
              <p className="mt-8 text-sm text-muted-foreground">{copy.servicesNoMatch}</p>
            ) : (
              <div className="salon-service-results mt-8 space-y-8">
                {sections.map((section) => (
                  <div key={section.key}>
                    {sections.length > 1 ? <h3 className="salon-service-group">{section.label}</h3> : null}
                    <ul className="salon-service-catalog">
                      {section.items.map((treatment) => {
                        const name = pickLocalized(treatment.titlesByLocale, locale);
                        const description = pickLocalizedRichText(treatment.descriptionsByLocale, locale);
                        const photos = photosFor(treatment);
                        const expanded = openId === treatment.id;
                        return (
                          <li key={treatment.id} id={`service-${treatment.id}`}>
                            <div className={`salon-service-row ${expanded ? "is-open" : ""}`}>
                              <button
                                type="button"
                                className="salon-service-row-main"
                                aria-expanded={expanded}
                                onClick={() => setOpenId(expanded ? null : treatment.id)}
                              >
                                {photos[0] ? (
                                  <span className="salon-service-thumb">
                                    <BookslotImage src={photos[0]} alt="" sizes="72px" />
                                  </span>
                                ) : (
                                  <span className="salon-service-thumb salon-service-thumb--empty" aria-hidden />
                                )}
                                <span className="min-w-0 flex-1 text-left">
                                  <span className="block truncate text-base font-semibold tracking-tight">{name}</span>
                                  {aboutPlainText(description) ? (
                                    <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                                      {aboutPlainText(description)}
                                    </span>
                                  ) : null}
                                  <span className="mt-2 flex flex-wrap gap-2">
                                    <span className="salon-price-pill">{formatMinorUnits(treatment.priceMinorUnits, resolveDisplayCurrency(defaultCurrency, treatment.currency), intlLocale(locale))}</span>
                                    <span className="salon-meta-pill">{formatDurationForLocale(treatment.durationMinutes, locale)}</span>
                                  </span>
                                </span>
                                <ChevronDown className="salon-service-chevron" size={18} strokeWidth={1.75} aria-hidden />
                              </button>
                              <button
                                type="button"
                                className="btn-primary btn-primary--lux salon-service-row-book"
                                disabled={!bookingFlowEnabled}
                                onClick={() => open({ treatmentId: treatment.id })}
                              >
                                {copy.bookService}
                              </button>
                            </div>
                            {expanded ? (
                              <div className="salon-service-row-detail">
                                {photos.length ? <ServiceMedia photos={photos} alt={name} copy={copy} /> : null}
                                {description ? (
                                  <ServiceCopy
                                    text={description}
                                    className="mt-4 text-sm leading-relaxed md:text-base"
                                  />
                                ) : null}
                              </div>
                            ) : null}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          <ul className="mt-12 space-y-8 md:space-y-10">
            {treatments.map((treatment, index) => (
              <li key={treatment.id}>
                <EditorialCard
                  treatment={treatment}
                  index={index}
                  locale={locale}
                  copy={copy}
                  defaultCurrency={defaultCurrency}
                  onBook={() => open({ treatmentId: treatment.id })}
                  bookingFlowEnabled={bookingFlowEnabled}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
