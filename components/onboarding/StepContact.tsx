"use client";

import { MapPin, Share2 } from "lucide-react";
import { AddressPlacesFields } from "@/components/bookslot/AddressPlacesFields";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";
import { useAppLocale } from "@/components/providers/LocaleProvider";

export function StepContact({
  copy,
  phone,
  addressLine,
  city,
  mapsPlaceId,
  instagram,
  threads,
  facebook,
  tiktok,
  youtube,
  pinterest,
  telegram,
  x,
  whatsapp,
  onPhone,
  onAddress,
  onInstagram,
  onThreads,
  onFacebook,
  onTiktok,
  onYoutube,
  onPinterest,
  onTelegram,
  onX,
  onWhatsapp,
}: {
  copy: OnboardingCopy;
  phone: string;
  addressLine: string;
  city: string;
  mapsPlaceId: string;
  instagram: string;
  threads: string;
  facebook: string;
  tiktok: string;
  youtube: string;
  pinterest: string;
  telegram: string;
  x: string;
  whatsapp: string;
  onPhone: (value: string) => void;
  onAddress: (next: { addressLine: string; city: string; mapsPlaceId: string }) => void;
  onInstagram: (value: string) => void;
  onThreads: (value: string) => void;
  onFacebook: (value: string) => void;
  onTiktok: (value: string) => void;
  onYoutube: (value: string) => void;
  onPinterest: (value: string) => void;
  onTelegram: (value: string) => void;
  onX: (value: string) => void;
  onWhatsapp: (value: string) => void;
}) {
  const { locale } = useAppLocale();

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center gap-2">
          <MapPin className="size-5 text-[var(--accent)]" aria-hidden />
          <h2 className="text-xl font-semibold">{copy.contactTitle}</h2>
        </div>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">{copy.contactSubtitle}</p>
      </div>
      <label className="block text-sm font-medium">
        {copy.phone}
        <input
          className="field-control focus-ring mt-2"
          value={phone}
          onChange={(ev) => onPhone(ev.target.value)}
          placeholder={copy.phonePlaceholder}
          inputMode="tel"
          autoComplete="tel"
        />
        <span className="mt-1 block text-xs font-normal text-muted-foreground">{copy.phoneHint}</span>
      </label>
      <AddressPlacesFields
        value={{ addressLine, city, mapsPlaceId }}
        onChange={onAddress}
        addressLabel={copy.addressLine}
        addressPlaceholder={copy.addressLinePlaceholder}
        hint={copy.addressHint}
        loadErrorLabel={copy.addressMapsError}
        noResultsLabel={copy.addressNoResults}
        clearLabel={copy.addressClear}
        pinnedLabel={copy.addressPinned}
        changeLabel={copy.addressChange}
        openMapsLabel={copy.addressOpenMaps}
        language={locale}
        required
      />

      <div className="flex items-center gap-2 pt-2">
        <Share2 className="size-5 text-[var(--accent)]" aria-hidden />
        <h3 className="text-base font-semibold">{copy.socialsTitle}</h3>
      </div>
      <p className="text-sm text-muted-foreground">{copy.socialsHint}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        {(
          [
            [copy.instagram, instagram, onInstagram, copy.instagramPlaceholder],
            [copy.threads, threads, onThreads, copy.threadsPlaceholder],
            [copy.facebook, facebook, onFacebook, copy.facebookPlaceholder],
            [copy.tiktok, tiktok, onTiktok, copy.tiktokPlaceholder],
            [copy.youtube, youtube, onYoutube, copy.youtubePlaceholder],
            [copy.pinterest, pinterest, onPinterest, copy.pinterestPlaceholder],
            [copy.telegram, telegram, onTelegram, copy.telegramPlaceholder],
            [copy.whatsapp, whatsapp, onWhatsapp, copy.whatsappPlaceholder],
            [copy.x, x, onX, copy.xPlaceholder],
          ] as const
        ).map(([label, value, onChange, placeholder]) => (
          <label key={label} className="block text-sm font-medium">
            {label}
            <input
              className="field-control focus-ring mt-2"
              value={value}
              onChange={(ev) => onChange(ev.target.value)}
              placeholder={placeholder}
              autoComplete="off"
            />
          </label>
        ))}
      </div>
    </div>
  );
}
