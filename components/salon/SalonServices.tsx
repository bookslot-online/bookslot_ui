"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { ServiceCatalogFilter } from "@/components/salon/ServiceCatalogFilter";
import { ServiceCopyScroll } from "@/components/salon/ServiceCopyScroll";
import { ServicePhotoCarousel } from "@/components/salon/ServicePhotoCarousel";
import type { TreatmentPublicDto } from "@/lib/bookslot/types";
import { resolveDisplayCurrency } from "@/lib/bookslot/currency";
import { pickLocalized, pickLocalizedRichText } from "@/lib/bookslot/localized";
import { catalogDurationLabel, catalogPriceLabel } from "@/lib/bookslot/treatmentDisplay";
import { resolveTreatmentPricing } from "@/lib/bookslot/treatmentPricing";
import { aboutPlainText, aboutToDisplayHtml, isAboutEmpty } from "@/lib/bookslot/richText";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import {
  groupedTreatments,
  matchesServiceQuery,
  shouldUseServiceCatalog,
  treatmentCategory,
  uniqueCategories,
} from "@/lib/bookslot/serviceCatalog";
import {
  resolvedServiceCatalogDetailSize,
  type ServiceCatalogLayoutOptions,
} from "@/lib/bookslot/serviceCatalogLayout";
import { ServiceResultPhotoFrame } from "@/components/media/ServiceResultPhotoFrame";
import { type ServiceResultPhotoLayout } from "@/lib/bookslot/serviceResultPhotoLayout";
import type { AppLocale } from "@/lib/i18n/locales";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { uniqueAssetPaths } from "@/lib/bookslot/uniqueAssetPaths";
import { useBooking } from "./booking/BookingContext";

function photosFor(treatment: TreatmentPublicDto): string[] {
  if (treatment.resultAssetPaths?.length) return uniqueAssetPaths(treatment.resultAssetPaths);
  if (treatment.coverAssetPath) return uniqueAssetPaths([treatment.coverAssetPath]);
  return [];
}

function layoutsFor(treatment: TreatmentPublicDto): ServiceResultPhotoLayout[] | undefined {
  return treatment.resultAssetLayouts;
}

function ServicePricePills({
  treatment,
  locale,
  defaultCurrency,
  perHourSuffix,
}: {
  treatment: TreatmentPublicDto;
  locale: AppLocale;
  defaultCurrency?: string;
  perHourSuffix: string;
}) {
  const pricing = resolveTreatmentPricing(treatment);
  const priceCode = resolveDisplayCurrency(defaultCurrency, treatment.currency);
  return (
    <>
      <span className="salon-price-pill">
        {catalogPriceLabel(pricing, priceCode, intlLocale(locale), perHourSuffix)}
      </span>
      <span className="salon-meta-pill">{catalogDurationLabel(pricing, locale)}</span>
    </>
  );
}

function ServiceCopy({ text, className }: { text: string; className?: string }) {
  const html = aboutToDisplayHtml(text);
  if (isAboutEmpty(html)) return null;
  return <div className={`salon-service-copy ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

function ServiceMedia({
  photos,
  layouts,
  alt,
  copy,
}: {
  photos: string[];
  layouts?: ServiceResultPhotoLayout[];
  alt: string;
  copy: UiCopy;
}) {
  if (!photos.length) {
    return <div className="salon-service-media-empty" aria-hidden />;
  }
  return <ServicePhotoCarousel photos={photos} layouts={layouts} alt={alt} copy={copy} />;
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
  const photoLayouts = layoutsFor(treatment);
  return (
    <article
      className={`salon-service-editorial ${photos.length ? "" : "salon-service-editorial--copy-only"} ${index % 2 === 1 ? "salon-service-editorial--flip" : ""}`}
    >
      {photos.length ? <ServiceMedia photos={photos} layouts={photoLayouts} alt={name} copy={copy} /> : null}
      <div className="salon-service-split-panel p-6 md:p-10">
        <h3 className="salon-service-split-title text-2xl font-semibold tracking-tight md:text-[1.75rem]">{name}</h3>
        {description ? (
          <ServiceCopyScroll moreLabel={copy.ariaServiceCopyMore}>
            <ServiceCopy text={description} className="text-base leading-relaxed" />
          </ServiceCopyScroll>
        ) : (
          <ServiceCopyScroll empty moreLabel={copy.ariaServiceCopyMore} />
        )}
        <div className="salon-service-split-foot">
          <div className="flex flex-wrap items-center gap-2">
            <ServicePricePills
              treatment={treatment}
              locale={locale}
              defaultCurrency={defaultCurrency}
              perHourSuffix={copy.perHourSuffix}
            />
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
      </div>
    </article>
  );
}

export function SalonServices({
  treatments,
  locale,
  copy,
  defaultCurrency,
  serviceCatalogLayout,
}: {
  treatments: TreatmentPublicDto[];
  locale: AppLocale;
  copy: UiCopy;
  defaultCurrency?: string;
  serviceCatalogLayout?: ServiceCatalogLayoutOptions;
}) {
  const { open, bookingFlowEnabled } = useBooking();
  const catalog = shouldUseServiceCatalog(treatments, serviceCatalogLayout, locale);
  const detailSize = resolvedServiceCatalogDetailSize(serviceCatalogLayout?.detailSize);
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
    <section
      id="services"
      ref={sectionRef}
      className="salon-section"
      data-service-detail-size={detailSize}
      aria-labelledby="services-heading"
    >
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
                        const photoLayouts = layoutsFor(treatment);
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
                                    <ServiceResultPhotoFrame
                                      src={photos[0]}
                                      layout={photoLayouts?.[0]}
                                      alt=""
                                      sizes="72px"
                                    />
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
                                    <ServicePricePills
                                      treatment={treatment}
                                      locale={locale}
                                      defaultCurrency={defaultCurrency}
                                      perHourSuffix={copy.perHourSuffix}
                                    />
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
                              {expanded ? (
                                <div className="salon-service-row-detail">
                                  <div
                                    className={`salon-service-row-detail-panel${photos.length ? "" : " salon-service-row-detail-panel--copy-only"}`}
                                  >
                                    <button
                                      type="button"
                                      className="salon-service-row-detail-collapse"
                                      aria-expanded="true"
                                      aria-label={copy.ariaClose}
                                      onClick={() => setOpenId(null)}
                                    >
                                      <ChevronDown size={18} strokeWidth={1.75} aria-hidden />
                                    </button>
                                    {photos.length ? (
                                      <ServiceMedia photos={photos} layouts={photoLayouts} alt={name} copy={copy} />
                                    ) : null}
                                    <div className="salon-service-split-panel salon-service-row-detail-body">
                                      <h3 className="salon-service-split-title salon-service-row-detail-title">{name}</h3>
                                      {description ? (
                                        <ServiceCopyScroll
                                          className="salon-service-row-detail-copy"
                                          moreLabel={copy.ariaServiceCopyMore}
                                        >
                                          <ServiceCopy
                                            text={description}
                                            className="text-sm leading-relaxed md:text-base"
                                          />
                                        </ServiceCopyScroll>
                                      ) : (
                                        <ServiceCopyScroll
                                          empty
                                          className="salon-service-row-detail-copy"
                                          moreLabel={copy.ariaServiceCopyMore}
                                        />
                                      )}
                                      <div className="salon-service-split-foot">
                                        <div className="salon-service-row-detail-meta">
                                          <ServicePricePills
                                            treatment={treatment}
                                            locale={locale}
                                            defaultCurrency={defaultCurrency}
                                            perHourSuffix={copy.perHourSuffix}
                                          />
                                        </div>
                                        <button
                                          type="button"
                                          className="btn-primary btn-primary--lux salon-service-row-detail-book"
                                          disabled={!bookingFlowEnabled}
                                          onClick={() => open({ treatmentId: treatment.id })}
                                        >
                                          {copy.bookService}
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              ) : null}
                            </div>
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
