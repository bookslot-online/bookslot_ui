"use client";

import { Check, ExternalLink, LoaderCircle, MapPin } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { formatSalonAddress, mapsSearchUrl } from "@/lib/bookslot/salonAddress";
import { getGoogleMapsApiKey, loadGoogleMapsPlaces } from "@/lib/bookslot/googleMapsLoader";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { legalStrings } from "@/lib/i18n/legal-strings";
import { CookieSettingsButton } from "@/components/legal/CookieBanner";
import { COOKIE_CONSENT_EVENT, hasMapsConsent } from "@/lib/legal/cookieConsent";
import { parseGooglePlace } from "@/lib/bookslot/parseGooglePlace";
import {
  fetchAddressPredictions,
  fetchPlaceDetails,
  type AddressPrediction,
} from "@/lib/bookslot/placesAutocomplete";
import { splitMatchedText } from "@/lib/bookslot/splitMatchedText";

export type SalonAddressValue = {
  addressLine: string;
  city: string;
  mapsPlaceId: string;
};

function displayAddress(value: SalonAddressValue): string {
  return formatSalonAddress(value.addressLine, value.city)?.full ?? "";
}

type MenuBox = { top: number; left: number; width: number; maxHeight: number };

export function AddressPlacesFields({
  value,
  onChange,
  addressLabel,
  addressPlaceholder,
  hint,
  loadErrorLabel,
  noResultsLabel = "No matching addresses",
  clearLabel = "Clear address",
  pinnedLabel = "Pinned in Google Maps",
  changeLabel = "Change",
  openMapsLabel = "Open in Google Maps",
  language,
  required = false,
}: {
  value: SalonAddressValue;
  onChange: (next: SalonAddressValue) => void;
  addressLabel: string;
  addressPlaceholder: string;
  required?: boolean;
  hint?: string;
  loadErrorLabel: string;
  noResultsLabel?: string;
  clearLabel?: string;
  pinnedLabel?: string;
  changeLabel?: string;
  openMapsLabel?: string;
  language: string;
}) {
  const { locale } = useAppLocale();
  const legal = legalStrings(locale);
  const mapsDisabledHint = legal.mapsDisabledHint;
  const [mapsAllowed, setMapsAllowed] = useState(false);
  const listId = useId();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const sessionRef = useRef<google.maps.places.AutocompleteSessionToken | undefined>(undefined);

  const pinned = Boolean(value.mapsPlaceId);
  const [editing, setEditing] = useState(!pinned);
  const [query, setQuery] = useState(() => displayAddress(value));
  const [loadError, setLoadError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [predictions, setPredictions] = useState<AddressPrediction[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuBox, setMenuBox] = useState<MenuBox | null>(null);
  const [mounted, setMounted] = useState(false);

  onChangeRef.current = onChange;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    function syncMapsConsent() {
      setMapsAllowed(hasMapsConsent());
    }
    syncMapsConsent();
    window.addEventListener(COOKIE_CONSENT_EVENT, syncMapsConsent);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, syncMapsConsent);
  }, []);

  useEffect(() => {
    if (!editing) setQuery(displayAddress(value));
  }, [editing, value.addressLine, value.city, value.mapsPlaceId]);

  useEffect(() => {
    if (value.mapsPlaceId && document.activeElement !== inputRef.current) {
      setEditing(false);
    }
  }, [value.mapsPlaceId]);

  useEffect(() => {
    if (!mapsAllowed) {
      setReady(false);
      setLoadError(null);
      return;
    }
    if (!getGoogleMapsApiKey()) {
      setLoadError(loadErrorLabel);
      return;
    }
    let cancelled = false;
    void loadGoogleMapsPlaces(language)
      .then(() => {
        if (cancelled) return;
        setLoadError(null);
        setReady(true);
      })
      .catch(() => {
        if (!cancelled) setLoadError(loadErrorLabel);
      });
    return () => {
      cancelled = true;
    };
  }, [language, loadErrorLabel, mapsAllowed]);

  useEffect(() => {
    if (!ready || !editing) return;
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setPredictions([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = window.setTimeout(() => {
      if (!sessionRef.current && window.google?.maps?.places) {
        sessionRef.current = new google.maps.places.AutocompleteSessionToken();
      }
      void fetchAddressPredictions(trimmed, language, sessionRef.current)
        .then((next) => {
          if (cancelled) return;
          setPredictions(next);
          setActiveIndex(0);
        })
        .catch(() => {
          if (!cancelled) setPredictions([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [editing, language, query, ready]);

  const showMenu = editing && open && !loadError && query.trim().length >= 2;

  useLayoutEffect(() => {
    if (!showMenu) {
      setMenuBox(null);
      return;
    }
    function placeMenu() {
      const el = wrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const gap = 8;
      const spaceBelow = window.innerHeight - rect.bottom - 16;
      const spaceAbove = rect.top - 16;
      const maxHeight = Math.min(320, Math.max(spaceBelow, spaceAbove, 160));
      const openUp = spaceBelow < 180 && spaceAbove > spaceBelow;
      setMenuBox({
        top: openUp ? Math.max(8, rect.top - gap - maxHeight) : rect.bottom + gap,
        left: rect.left,
        width: rect.width,
        maxHeight,
      });
    }
    placeMenu();
    window.addEventListener("resize", placeMenu);
    window.addEventListener("scroll", placeMenu, true);
    return () => {
      window.removeEventListener("resize", placeMenu);
      window.removeEventListener("scroll", placeMenu, true);
    };
  }, [showMenu, predictions.length, loading]);

  useEffect(() => {
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (wrapRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  async function selectPrediction(prediction: AddressPrediction) {
    setOpen(false);
    const token = sessionRef.current;
    sessionRef.current = undefined;
    try {
      const place = await fetchPlaceDetails(prediction.placeId, token);
      const parsed = parseGooglePlace(place);
      if (parsed) {
        onChangeRef.current(parsed);
        setQuery(parsed.formatted);
        setEditing(false);
        return;
      }
    } catch {
      /* use prediction text */
    }
    onChangeRef.current({
      addressLine: prediction.mainText,
      city: prediction.secondaryText.split(",")[0]?.trim() ?? "",
      mapsPlaceId: prediction.placeId,
    });
    setQuery(prediction.description);
    setEditing(false);
  }

  function startEditing() {
    setEditing(true);
    setQuery(displayAddress(value));
    setOpen(true);
    window.setTimeout(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    }, 0);
  }

  function updateQuery(next: string) {
    setQuery(next);
    setOpen(true);
    setEditing(true);
    onChangeRef.current({ addressLine: next, city: "", mapsPlaceId: "" });
  }

  function clearAddress() {
    setQuery("");
    setPredictions([]);
    setOpen(false);
    setEditing(true);
    onChangeRef.current({ addressLine: "", city: "", mapsPlaceId: "" });
    inputRef.current?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (!open) setOpen(true);
      setActiveIndex((index) => Math.min(index + 1, Math.max(predictions.length - 1, 0)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter") {
      const active = predictions[activeIndex];
      if (open && active) {
        event.preventDefault();
        void selectPrediction(active);
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      if (pinned) setEditing(false);
    }
  }

  const mapsHref = displayAddress(value) ? mapsSearchUrl(displayAddress(value), value.mapsPlaceId) : null;

  const menu =
    mounted && showMenu && menuBox
      ? createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            style={{
              top: menuBox.top,
              left: menuBox.left,
              width: menuBox.width,
              maxHeight: menuBox.maxHeight,
            }}
            className="fixed z-[4000] overflow-y-auto rounded-[1.25rem] border border-[var(--surface-border)] bg-[var(--background)] p-1.5 shadow-[0_24px_60px_rgba(0,0,0,0.38)]"
          >
            {predictions.map((prediction, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={prediction.placeId}
                  type="button"
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={active}
                  className={`flex w-full items-start gap-3 rounded-[1rem] px-3 py-2.5 text-left transition-colors ${
                    active
                      ? "bg-[color-mix(in_srgb,var(--accent)_18%,transparent)]"
                      : "bg-transparent hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => void selectPrediction(prediction)}
                >
                  <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] text-[var(--accent)]">
                    <MapPin className="size-3.5" strokeWidth={2} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-[var(--foreground)]">
                      {splitMatchedText(prediction.mainText, prediction.matches).map((segment, i) =>
                        segment.matched ? (
                          <strong key={i} className="font-semibold text-[color-mix(in_srgb,var(--accent)_70%,var(--foreground))]">
                            {segment.text}
                          </strong>
                        ) : (
                          <span key={i}>{segment.text}</span>
                        ),
                      )}
                    </span>
                    {prediction.secondaryText ? (
                      <span className="mt-0.5 block truncate text-xs text-muted-foreground">{prediction.secondaryText}</span>
                    ) : null}
                  </span>
                </button>
              );
            })}
            {loading && predictions.length === 0 ? (
              <p className="flex items-center gap-2 px-3 py-3 text-sm text-muted-foreground">
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
                {addressPlaceholder}
              </p>
            ) : null}
            {!loading && predictions.length === 0 ? (
              <p className="px-3 py-3 text-sm text-muted-foreground">{noResultsLabel}</p>
            ) : null}
            <p className="px-3 pt-1 pb-1.5 text-right text-[10px] tracking-wide text-muted-foreground uppercase">
              Google
            </p>
          </div>,
          document.body,
        )
      : null;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <label className="block text-sm font-medium" htmlFor={editing ? inputId : undefined}>
          {addressLabel}
          {required ? <span aria-hidden> *</span> : null}
        </label>
        {editing && query ? (
          <button
            type="button"
            className="shrink-0 text-xs font-medium text-muted-foreground underline-offset-2 hover:text-[var(--foreground)] hover:underline"
            onClick={clearAddress}
          >
            {clearLabel}
          </button>
        ) : null}
      </div>

      {!editing && pinned ? (
        <div className="field-control flex h-auto items-start gap-3 px-3.5 py-3">
          <span className="mt-0.5 grid size-10 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] text-[var(--accent)] shadow-[0_0_24px_color-mix(in_srgb,var(--accent)_28%,transparent)]">
            <MapPin className="size-4" strokeWidth={2} aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold tracking-tight">{value.addressLine || displayAddress(value)}</p>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              {value.city ? <span>{value.city}</span> : null}
              <span className="inline-flex items-center gap-1 text-[color-mix(in_srgb,var(--accent)_80%,var(--foreground))]">
                <Check className="size-3" strokeWidth={2.4} aria-hidden />
                {pinnedLabel}
              </span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-full border border-[var(--surface-border)] px-3 py-1 text-xs font-medium hover:bg-[color-mix(in_srgb,var(--foreground)_6%,transparent)]"
                onClick={startEditing}
              >
                {changeLabel}
              </button>
              {mapsHref ? (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium text-[var(--accent)] hover:bg-[color-mix(in_srgb,var(--accent)_12%,transparent)]"
                >
                  {openMapsLabel}
                  <ExternalLink className="size-3" aria-hidden />
                </a>
              ) : null}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div ref={wrapRef} className="relative">
            <input
              id={inputId}
              ref={inputRef}
              className={`field-control focus-ring ${loading ? "pr-10" : ""}`}
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              onFocus={() => {
                if (query.trim().length >= 2) setOpen(true);
              }}
              onKeyDown={onKeyDown}
              placeholder={addressPlaceholder}
              required={required}
              aria-required={required || undefined}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={showMenu}
              aria-controls={listId}
              aria-activedescendant={showMenu && predictions[activeIndex] ? `${listId}-${activeIndex}` : undefined}
            />
            {loading ? (
              <div className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2">
                <LoaderCircle className="size-4 animate-spin text-muted-foreground" aria-hidden />
              </div>
            ) : null}
          </div>
          {menu}
          {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
          {!mapsAllowed ? (
            <p className="text-xs text-muted-foreground">
              {mapsDisabledHint}{" "}
              <CookieSettingsButton appearance="text" />
            </p>
          ) : null}
        </>
      )}
      {loadError ? <p className="text-xs text-amber-700 dark:text-amber-300">{loadError}</p> : null}
    </div>
  );
}
