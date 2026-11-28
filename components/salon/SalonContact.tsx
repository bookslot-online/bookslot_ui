"use client";

import type { CSSProperties } from "react";
import { MapPin, Phone } from "lucide-react";
import type { WeeklyHourBlock } from "@/lib/bookslot/types";
import { formatPhoneDisplay, formatSalonAddress, mapsSearchUrl } from "@/lib/bookslot/salonAddress";
import { salonSocialLinks } from "@/lib/bookslot/socialLinks";
import { formatHourLine, normalizeWeeklyHours } from "@/lib/bookslot/weeklyHours";
import type { UiCopy } from "@/lib/i18n/ui-strings";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { useBooking } from "./booking/BookingContext";
import { SalonSocialIcon } from "./SalonSocialIcons";

export function SalonContact({
  hours,
  phone,
  addressLine,
  city,
  mapsPlaceId,
  instagram,
  facebook,
  tiktok,
  youtube,
  pinterest,
  telegram,
  x,
  whatsapp,
  copy,
}: {
  hours?: WeeklyHourBlock[] | null;
  phone?: string | null;
  addressLine?: string | null;
  city?: string | null;
  mapsPlaceId?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  tiktok?: string | null;
  youtube?: string | null;
  pinterest?: string | null;
  telegram?: string | null;
  x?: string | null;
  whatsapp?: string | null;
  copy: UiCopy;
}) {
  const { open, bookingFlowEnabled } = useBooking();
  const t = useBookslotTranslation();
  const blocks = hours ? normalizeWeeklyHours(hours) : [];
  const address = formatSalonAddress(addressLine, city);
  const socials = salonSocialLinks({ instagram, facebook, tiktok, youtube, pinterest, telegram, x, whatsapp });

  return (
    <section id="contact" className="salon-section salon-section-last" aria-labelledby="contact-heading">
      <div className="salon-container">
        <p className="section-label">{copy.contact}</p>
        <h2 id="contact-heading" className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          {copy.hours}
        </h2>

        <div className="salon-contact-bento">
          <div className="glass-panel h-full rounded-[1.75rem] p-6 md:p-8">
            {blocks.length > 0 ? (
              <ul className="space-y-1 text-sm">
                {blocks.map((b) => (
                  <li
                    key={b.dayOfWeek}
                    className="flex justify-between gap-4 border-b border-[var(--surface-border)] py-2.5 last:border-0"
                  >
                    {formatHourLine(b, t.admin.weekdaysShort, t.admin.hourLineClosed)}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted-foreground">{copy.contact}</p>
            )}
          </div>

          <div className="salon-contact-card glass-panel-strong">
            <div>
              <p className="section-label">{copy.contact}</p>
              <p className="mt-2 text-xl font-semibold tracking-tight">{copy.booking}</p>
              {copy.flowHint.trim() ? (
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{copy.flowHint}</p>
              ) : null}
              <button
                type="button"
                className="btn-primary btn-primary--lux btn-primary--invite focus-ring mt-5 w-full"
                style={{ "--invite-delay": "1.6s" } as CSSProperties}
                disabled={!bookingFlowEnabled}
                onClick={() => open()}
              >
                {copy.scrollToBook}
              </button>
            </div>

            {address || phone || socials.length ? (
              <div className="salon-contact-aside">
                {address || phone ? (
                  <div className="salon-contact-facts">
                    {address ? (
                      <a
                        href={mapsSearchUrl(address.full, mapsPlaceId)}
                        target="_blank"
                        rel="noreferrer"
                        className="salon-contact-tile"
                        aria-label={`${copy.address}: ${address.full}. ${copy.mapsOpen}`}
                      >
                        <span className="salon-contact-icon">
                          <MapPin size={16} strokeWidth={1.75} aria-hidden />
                        </span>
                        <span className="salon-contact-tile-copy">
                          <span className="salon-contact-tile-label">{copy.address}</span>
                          {address.street ? (
                            <span className="salon-contact-tile-value">{address.street}</span>
                          ) : null}
                          {address.city ? (
                            <span className={address.street ? "salon-contact-tile-meta" : "salon-contact-tile-value"}>
                              {address.city}
                            </span>
                          ) : null}
                        </span>
                      </a>
                    ) : null}
                    {phone ? (
                      <a href={`tel:${phone}`} className="salon-contact-tile">
                        <span className="salon-contact-icon">
                          <Phone size={16} strokeWidth={1.75} aria-hidden />
                        </span>
                        <span className="salon-contact-tile-copy">
                          <span className="salon-contact-tile-label">{copy.phone}</span>
                          <span className="salon-contact-tile-value">{formatPhoneDisplay(phone)}</span>
                        </span>
                      </a>
                    ) : null}
                  </div>
                ) : null}

                {socials.length ? (
                  <div className="salon-contact-socials">
                    {socials.map((item) => (
                      <a
                        key={item.id}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="salon-contact-chip"
                        aria-label={`${item.label}${item.value ? ` ${item.value}` : ""}`}
                      >
                        <SalonSocialIcon id={item.id} size={16} />
                      </a>
                    ))}
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
