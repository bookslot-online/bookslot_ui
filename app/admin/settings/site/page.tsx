"use client";

import { useEffect, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import { CurrencySelect } from "@/components/bookslot/CurrencySelect";
import { DEFAULT_SERVICE_CURRENCY, normalizeCurrency } from "@/lib/bookslot/currency";
import { Trash2, Upload } from "lucide-react";
import { BookslotImage } from "@/components/public/BookslotImage";
import { ApiRequestError } from "@/lib/api";
import {
  fetchAdminWorkspace,
  patchAdminWorkspace,
  uploadWorkspaceHero,
  uploadWorkspaceLogo,
  type RetranslatePolicy,
  type WorkspaceAdminDto,
} from "@/lib/bookslot/workspaceAdminApi";
import { TranslationPolicyDialog } from "@/components/admin/TranslationPolicyDialog";
import { OwnerCopyTranslationsEditor } from "@/components/admin/OwnerCopyTranslationsEditor";
import { TranslateAllControl } from "@/components/admin/TranslateAllControl";
import { assertHeroMediaSize, assertLogoFile } from "@/lib/bookslot/uploadLimits";
import { isHeroVideo, resolveBookslotSrc } from "@/lib/bookslot/assetUrl";
import { SALON_ACCENT_PRESETS, normalizeHex, parseFlexibleHex, publishWorkspaceAccent, salonThemeStyle } from "@/lib/theme/salonAccent";
import { broadcastOwnerText, pickLocalized } from "@/lib/bookslot/localized";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { AddressPlacesFields } from "@/components/bookslot/AddressPlacesFields";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { BookingProvider } from "@/components/salon/booking/BookingContext";
import { SalonHero } from "@/components/salon/SalonHero";
import { HeroLivePreview } from "@/components/admin/HeroLivePreview";
import { uiStrings } from "@/lib/i18n/ui-strings";
import {
  HERO_TEXT_MODES,
  HERO_TEXT_SIZES,
  normalizeHeroTextMode,
  normalizeHeroTextSize,
  type HeroTextMode,
  type HeroTextSize,
} from "@/lib/bookslot/heroTextStyle";
import "@/app/salon/salon.css";

function SettingsSection({
  id,
  title,
  hint,
  children,
}: {
  id: string;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="glass-panel scroll-mt-32 space-y-4 rounded-2xl p-5 sm:p-6">
      <header className="space-y-1">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {hint ? <p className="text-sm text-muted-foreground">{hint}</p> : null}
      </header>
      {children}
    </section>
  );
}

export default function AdminSiteSettingsPage() {
  const workspaceId = currentAdminWorkspaceId();
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const publicCopy = uiStrings(locale);
  const heading = adminNav(locale).find((item) => item.href === "/admin/settings/site")?.label ?? t.admin.salonProfile;
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [heroKicker, setHeroKicker] = useState("");
  const [heroHint, setHeroHint] = useState("");
  const [about, setAbout] = useState("");
  const [titlesByLocale, setTitlesByLocale] = useState<Record<string, string>>({});
  const [taglineByLocale, setTaglineByLocale] = useState<Record<string, string>>({});
  const [heroKickerByLocale, setHeroKickerByLocale] = useState<Record<string, string>>({});
  const [heroHintByLocale, setHeroHintByLocale] = useState<Record<string, string>>({});
  const [aboutByLocale, setAboutByLocale] = useState<Record<string, string>>({});
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [mapsPlaceId, setMapsPlaceId] = useState("");
  const [instagram, setInstagram] = useState("");
  const [facebook, setFacebook] = useState("");
  const [tiktok, setTiktok] = useState("");
  const [youtube, setYoutube] = useState("");
  const [pinterest, setPinterest] = useState("");
  const [telegram, setTelegram] = useState("");
  const [xHandle, setXHandle] = useState("");
  const [accent, setAccent] = useState("#c9a27a");
  const [hexDraft, setHexDraft] = useState("#c9a27a");
  const [heroTextMode, setHeroTextMode] = useState<HeroTextMode>("auto");
  const [heroTextSize, setHeroTextSize] = useState<HeroTextSize>("m");
  const [heroPaths, setHeroPaths] = useState<string[]>([]);
  const [logoPath, setLogoPath] = useState("");
  const [hostLabel, setHostLabel] = useState("");
  const [currency, setCurrency] = useState(DEFAULT_SERVICE_CURRENCY);
  const [manualLocalesByField, setManualLocalesByField] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [copyPending, setCopyPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [heldPatch, setHeldPatch] = useState<Partial<WorkspaceAdminDto> | null>(null);
  const [activeSection, setActiveSection] = useState("site-profile");
  const heroKickerValue = heroKicker.trim() || publicCopy.heroKicker;
  const heroHintValue = heroHint.trim() || publicCopy.flowHint;

  useEffect(() => {
    fetchAdminWorkspace(workspaceId)
      .then((w) => {
        setHostLabel(w.hostLabel);
        setCurrency(normalizeCurrency(w.defaultCurrency));
        setTitlesByLocale(w.titlesByLocale ?? {});
        setTaglineByLocale(w.taglineByLocale ?? {});
        setHeroKickerByLocale(w.heroKickerByLocale ?? {});
        setHeroHintByLocale(w.heroHintByLocale ?? {});
        setAboutByLocale(w.aboutByLocale ?? {});
        setTitle(pickLocalized(w.titlesByLocale, locale));
        setTagline(pickLocalized(w.taglineByLocale, locale));
        setHeroKicker(pickLocalized(w.heroKickerByLocale, locale).trim() || publicCopy.heroKicker);
        setHeroHint(pickLocalized(w.heroHintByLocale, locale).trim() || publicCopy.flowHint);
        setAbout(pickLocalized(w.aboutByLocale, locale));
        setPhone(w.phoneE164 ?? "");
        setAddressLine(w.addressLine ?? "");
        setCity(w.city ?? "");
        setMapsPlaceId(w.mapsPlaceId ?? "");
        setInstagram(w.instagramHandle ?? "");
        setFacebook(w.facebookHandle ?? "");
        setTiktok(w.tiktokHandle ?? "");
        setYoutube(w.youtubeHandle ?? "");
        setPinterest(w.pinterestHandle ?? "");
        setTelegram(w.telegramHandle ?? "");
        setXHandle(w.xHandle ?? "");
        const nextAccent = normalizeHex(w.accentColorHex ?? "#c9a27a");
        setAccent(nextAccent);
        setHexDraft(nextAccent);
        setLogoPath(w.logoAssetPath ?? "");
        setHeroPaths(w.heroAssetPaths?.length ? w.heroAssetPaths : w.heroAssetPath ? [w.heroAssetPath] : []);
        setHeroTextMode(normalizeHeroTextMode(w.heroTextMode));
        setHeroTextSize(normalizeHeroTextSize(w.heroTextSize));
        setManualLocalesByField(w.manualLocalesByField ?? {});
      })
      .catch((e: Error) => setError(e.message));
  }, [workspaceId, locale]);

  useEffect(() => {
    const ids = ["site-profile", "site-hero", "site-contact", "site-socials", "site-look", "site-booking"];
    const marker = 160;
    const update = () => {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
      if (atBottom) {
        setActiveSection(ids[ids.length - 1]);
        return;
      }
      let current = ids[0];
      for (const id of ids) {
        const node = document.getElementById(id);
        if (node && node.getBoundingClientRect().top <= marker) current = id;
      }
      setActiveSection(current);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  function applyWorkspace(w: WorkspaceAdminDto) {
    setTitlesByLocale(w.titlesByLocale ?? {});
    setTaglineByLocale(w.taglineByLocale ?? {});
    setHeroKickerByLocale(w.heroKickerByLocale ?? {});
    setHeroHintByLocale(w.heroHintByLocale ?? {});
    setAboutByLocale(w.aboutByLocale ?? {});
    setTitle(pickLocalized(w.titlesByLocale, locale));
    setTagline(pickLocalized(w.taglineByLocale, locale));
    setHeroKicker(pickLocalized(w.heroKickerByLocale, locale).trim() || publicCopy.heroKicker);
    setHeroHint(pickLocalized(w.heroHintByLocale, locale).trim() || publicCopy.flowHint);
    setAbout(pickLocalized(w.aboutByLocale, locale));
    setManualLocalesByField(w.manualLocalesByField ?? {});
  }

  function siteCopyPatch(maps?: {
    taglineByLocale: Record<string, string>;
    heroKickerByLocale: Record<string, string>;
    heroHintByLocale: Record<string, string>;
    aboutByLocale: Record<string, string>;
  }): Partial<WorkspaceAdminDto> {
    const name = title.trim();
    const taglines = maps?.taglineByLocale ?? taglineByLocale;
    const kickers = maps?.heroKickerByLocale ?? heroKickerByLocale;
    const hints = maps?.heroHintByLocale ?? heroHintByLocale;
    const abouts = maps?.aboutByLocale ?? aboutByLocale;
    return {
      sourceLocale: locale,
      titlesByLocale: broadcastOwnerText(name),
      taglineByLocale: { ...taglines, [locale]: tagline.trim() },
      heroKickerByLocale: { ...kickers, [locale]: heroKicker.trim() },
      heroHintByLocale: { ...hints, [locale]: heroHint.trim() },
      aboutByLocale: { ...abouts, [locale]: about.trim() },
    };
  }

  async function persist(patch: Partial<WorkspaceAdminDto>) {
    const savedAccent = normalizeHex(accent);
    const savedWs = await patchAdminWorkspace(workspaceId, {
      ...patch,
      phoneE164: phone.trim(),
      addressLine: addressLine.trim(),
      city: city.trim(),
      mapsPlaceId: mapsPlaceId.trim(),
      instagramHandle: instagram.replace(/^@/, "").trim(),
      facebookHandle: facebook.replace(/^@/, "").trim(),
      tiktokHandle: tiktok.replace(/^@/, "").trim(),
      youtubeHandle: youtube.replace(/^@/, "").trim(),
      pinterestHandle: pinterest.replace(/^@/, "").trim(),
      telegramHandle: telegram.replace(/^@/, "").trim(),
      xHandle: xHandle.replace(/^@/, "").trim(),
      accentColorHex: savedAccent,
      heroTextMode,
      heroTextSize,
      defaultCurrency: currency,
    });
    setAccent(savedAccent);
    publishWorkspaceAccent(savedAccent);
    applyWorkspace(savedWs);
  }

  function translationError(err: unknown): boolean {
    if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED") {
      return true;
    }
    if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_FAILED") {
      setError(t.admin.translationFailed);
      return false;
    }
    setError(err instanceof Error ? err.message : "save_failed");
    return false;
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaved(false);
    setCopyPending(true);
    const patch = siteCopyPatch();
    try {
      await persist(patch);
      setSaved(true);
    } catch (err) {
      if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED") {
        setHeldPatch(patch);
        setPolicyOpen(true);
      } else {
        translationError(err);
      }
    } finally {
      setCopyPending(false);
    }
  }

  async function retryWithPolicy(policy: RetranslatePolicy, remember: boolean) {
    if (!heldPatch) return;
    setCopyPending(true);
    setError(null);
    try {
      await persist({
        ...heldPatch,
        retranslatePolicy: policy,
        rememberRetranslatePolicy: remember,
      });
      setPolicyOpen(false);
      setHeldPatch(null);
      setSaved(true);
    } catch (err) {
      translationError(err);
    } finally {
      setCopyPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-20">
      <h1 className="text-2xl font-semibold">{heading}</h1>
      <p className="text-sm text-muted-foreground">
        {t.admin.subdomain}: <strong>{hostLabel || "…"}</strong>
      </p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">{t.admin.saved}</p>}
      <nav
        aria-label={heading}
        className="sticky top-[4.125rem] z-20 -mx-1 flex gap-2 overflow-x-auto rounded-2xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--background)_96%,var(--accent))] px-2 py-2"
      >
        {(
          [
            ["site-profile", t.admin.siteSectionProfile],
            ["site-hero", t.admin.siteSectionHero],
            ["site-contact", t.admin.siteSectionContact],
            ["site-socials", t.admin.siteSectionSocials],
            ["site-look", t.admin.siteSectionLook],
            ["site-booking", t.admin.siteSectionBooking],
          ] as const
        ).map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            aria-current={activeSection === id ? "true" : undefined}
            onClick={() => setActiveSection(id)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${
              activeSection === id
                ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "border-[var(--surface-border)] hover:border-[var(--accent)]"
            }`}
          >
            {label}
          </a>
        ))}
      </nav>
      <div className="space-y-4" style={salonThemeStyle(normalizeHex(accent))}>
        <SettingsSection id="site-profile" title={t.admin.siteSectionProfile} hint={t.admin.siteSectionProfileHint}>
        <div className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm">{t.admin.logoImage}</p>
          <div className="flex items-center gap-4">
            <span
              className="salon-logo-ring relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full text-lg font-semibold text-[var(--accent-foreground)]"
              style={logoPath ? undefined : { background: accent }}
            >
              {logoPath ? <BookslotImage src={logoPath} alt="" sizes="56px" /> : title.trim().charAt(0) || "•"}
            </span>
            <label className="flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--surface-border)] px-4 py-6 text-sm text-muted-foreground hover:border-[var(--accent)]">
              <Upload className="size-4" strokeWidth={1.75} aria-hidden />
              {t.admin.choosePhoto}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  setError(null);
                  void (async () => {
                    try {
                      await assertLogoFile(file, {
                        tooLarge: t.admin.logoTooLarge,
                        wrongSize: t.admin.logoWrongSize,
                      });
                    } catch (err: unknown) {
                      setError(err instanceof Error ? err.message : "upload_failed");
                      return;
                    }
                    try {
                      const w = await uploadWorkspaceLogo(workspaceId, file);
                      setLogoPath(w.logoAssetPath ?? "");
                      setSaved(true);
                    } catch (err: unknown) {
                      setError(err instanceof Error ? err.message : "upload_failed");
                    }
                  })();
                }}
              />
            </label>
          </div>
        </div>
        <label className="block text-sm">
          {t.admin.salonName}
          <input
            form="salon-profile-form"
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm">
          {t.admin.about}
          <RichTextEditor
            value={about}
            onChange={setAbout}
            hint={t.admin.aboutHint}
            labels={{
              bold: t.admin.formatBold,
              italic: t.admin.formatItalic,
              underline: t.admin.formatUnderline,
              bullets: t.admin.formatBullets,
              numbers: t.admin.formatNumbers,
            }}
          />
        </label>
        </div>
        <OwnerCopyTranslationsEditor
          sourceLocale={locale}
          maps={{
            taglineByLocale,
            heroKickerByLocale,
            heroHintByLocale,
            aboutByLocale,
          }}
          existingManuals={manualLocalesByField}
          labels={{
            title: t.admin.translations,
            hint: t.admin.translationsHint,
            save: t.admin.saveTranslations,
            tagline: t.admin.salonTagline,
            heroKicker: t.admin.heroKicker,
            heroHint: t.admin.heroHint,
            about: t.admin.about,
          }}
          pending={copyPending}
          onSave={async (payload) => {
            setError(null);
            setSaved(false);
            setCopyPending(true);
            const patch: Partial<WorkspaceAdminDto> = {
              ...siteCopyPatch(payload),
              manualLocalesByField: payload.manualLocalesByField,
            };
            try {
              await persist(patch);
              setSaved(true);
            } catch (err) {
              if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED") {
                setHeldPatch(patch);
                setPolicyOpen(true);
              } else {
                translationError(err);
              }
            } finally {
              setCopyPending(false);
            }
          }}
        />
        </SettingsSection>
        <form id="salon-profile-form" onSubmit={(ev) => void save(ev)} className="space-y-4">
        <SettingsSection id="site-hero" title={t.admin.siteSectionHero} hint={t.admin.siteSectionHeroHint}>
        <div style={salonThemeStyle(normalizeHex(accent))}>
          <p className="sr-only">{t.admin.heroLivePreview}</p>
          <HeroLivePreview>
            <BookingProvider>
              <SalonHero
                preview
                title={title.trim() || t.admin.salonName}
                tagline={tagline.trim() || undefined}
                city={city.trim() || undefined}
                heroSources={heroPaths}
                copy={{
                  ...publicCopy,
                  heroKicker: heroKickerValue,
                  flowHint: heroHintValue,
                }}
                textMode={heroTextMode}
                textSize={heroTextSize}
              />
            </BookingProvider>
          </HeroLivePreview>
        </div>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t.admin.heroReadability}</legend>
          <div className="flex flex-wrap gap-2">
            {HERO_TEXT_MODES.map((mode) => {
              const label =
                mode === "nothing"
                  ? t.admin.heroModeNothing
                  : mode === "auto"
                    ? t.admin.heroModeAuto
                    : mode === "glass"
                      ? t.admin.heroModeGlass
                      : t.admin.heroModePlaque;
              const selected = heroTextMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setHeroTextMode(mode)}
                  className={`rounded-full border px-3 py-1.5 text-sm ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "border-[var(--surface-border)] hover:border-[var(--accent)]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">{t.admin.heroReadabilityHint}</p>
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t.admin.heroTextSize}</legend>
          <div className="flex gap-2">
            {HERO_TEXT_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setHeroTextSize(size)}
                className={`min-w-10 rounded-lg border px-3 py-1.5 text-sm uppercase ${
                  heroTextSize === size
                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                    : "border-[var(--surface-border)] hover:border-[var(--accent)]"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block text-sm">
          {t.admin.heroKicker}
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={heroKickerValue}
            onChange={(e) => setHeroKicker(e.target.value)}
            onBlur={() => setHeroKicker((value) => value.trim() || publicCopy.heroKicker)}
          />
          <p className="mt-1 text-xs text-muted-foreground">{t.admin.heroKickerHint}</p>
        </label>
        <label className="block text-sm">
          {t.admin.salonTagline}
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
          />
          <p className="mt-1 text-xs text-muted-foreground">{t.admin.salonTaglineHint}</p>
        </label>
        <label className="block text-sm">
          {t.admin.heroHint}
          <textarea
            className="mt-1 min-h-[4.5rem] w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={heroHintValue}
            onChange={(e) => setHeroHint(e.target.value)}
            onBlur={() => setHeroHint((value) => value.trim() || publicCopy.flowHint)}
          />
          <p className="mt-1 text-xs text-muted-foreground">{t.admin.heroHintHint}</p>
        </label>
        <div className="space-y-2">
          <p className="text-sm">{t.admin.heroImage}</p>
          {heroPaths.length ? (
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {heroPaths.map((src) => (
                <li key={src} className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[var(--surface-border)]">
                  {isHeroVideo(src) ? (
                    <video src={resolveBookslotSrc(src)} className="absolute inset-0 size-full object-cover" muted playsInline />
                  ) : (
                    <BookslotImage src={src} alt="" sizes="(max-width:768px) 50vw, 240px" />
                  )}
                  <button
                    type="button"
                    className="absolute right-1.5 top-1.5 grid size-8 place-items-center rounded-full bg-[color-mix(in_srgb,var(--background)_82%,transparent)] text-red-600"
                    aria-label={t.admin.delete}
                    onClick={() => {
                      const next = heroPaths.filter((path) => path !== src);
                      void patchAdminWorkspace(workspaceId, {
                        heroAssetPaths: next,
                        heroAssetPath: next[0] ?? "",
                      })
                        .then((w) => {
                          setHeroPaths(
                            w.heroAssetPaths?.length ? w.heroAssetPaths : w.heroAssetPath ? [w.heroAssetPath] : [],
                          );
                          setSaved(true);
                        })
                        .catch((err: unknown) => {
                          setError(err instanceof Error ? err.message : "save_failed");
                        });
                    }}
                  >
                    <Trash2 className="size-3.5" strokeWidth={1.8} />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
          <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--surface-border)] px-4 py-6 text-sm text-muted-foreground hover:border-[var(--accent)]">
            <Upload className="size-4" strokeWidth={1.75} aria-hidden />
            {t.admin.choosePhoto}
            <input
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
              className="sr-only"
              onChange={(e) => {
                const files = [...(e.target.files ?? [])];
                e.target.value = "";
                if (!files.length) return;
                setError(null);
                try {
                  for (const file of files) assertHeroMediaSize(file, t.admin.photoTooLarge);
                } catch (err: unknown) {
                  setError(err instanceof Error ? err.message : "upload_failed");
                  return;
                }
                void (async () => {
                  try {
                    let latest = await fetchAdminWorkspace(workspaceId);
                    for (const file of files) {
                      latest = await uploadWorkspaceHero(workspaceId, file);
                    }
                    setHeroPaths(
                      latest.heroAssetPaths?.length
                        ? latest.heroAssetPaths
                        : latest.heroAssetPath
                          ? [latest.heroAssetPath]
                          : [],
                    );
                    setSaved(true);
                  } catch (err: unknown) {
                    setError(err instanceof Error ? err.message : "upload_failed");
                  }
                })();
              }}
            />
          </label>
        </div>
        </SettingsSection>
        <SettingsSection id="site-contact" title={t.admin.siteSectionContact} hint={t.admin.siteSectionContactHint}>
        <label className="block text-sm">
          {t.admin.phone}
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.admin.phonePlaceholder}
            inputMode="tel"
            autoComplete="tel"
          />
        </label>
        <AddressPlacesFields
          value={{ addressLine, city, mapsPlaceId }}
          onChange={(next) => {
            setAddressLine(next.addressLine);
            setCity(next.city);
            setMapsPlaceId(next.mapsPlaceId);
          }}
          addressLabel={t.admin.addressLine}
          addressPlaceholder={t.admin.addressLinePlaceholder}
          hint={t.admin.addressHint}
          loadErrorLabel={t.admin.addressMapsError}
          noResultsLabel={t.admin.addressNoResults}
          clearLabel={t.admin.addressClear}
          pinnedLabel={t.admin.addressPinned}
          changeLabel={t.admin.addressChange}
          openMapsLabel={t.admin.addressOpenMaps}
          language={locale}
        />
        </SettingsSection>
        <SettingsSection id="site-socials" title={t.admin.siteSectionSocials} hint={t.admin.socialsHint}>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              [t.admin.instagram, instagram, setInstagram, t.admin.instagramPlaceholder],
              [t.admin.facebook, facebook, setFacebook, t.admin.facebookPlaceholder],
              [t.admin.tiktok, tiktok, setTiktok, t.admin.tiktokPlaceholder],
              [t.admin.youtube, youtube, setYoutube, t.admin.youtubePlaceholder],
              [t.admin.pinterest, pinterest, setPinterest, t.admin.pinterestPlaceholder],
              [t.admin.telegram, telegram, setTelegram, t.admin.telegramPlaceholder],
              [t.admin.x, xHandle, setXHandle, t.admin.xPlaceholder],
            ] as const
          ).map(([label, value, onChange, placeholder]) => (
            <label key={label} className="block text-sm">
              {label}
              <input
                className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
              />
            </label>
          ))}
        </div>
        </SettingsSection>
        <SettingsSection id="site-look" title={t.admin.siteSectionLook} hint={t.admin.siteSectionLookHint}>
        <fieldset className="space-y-3">
          <legend className="mx-auto text-sm font-medium">{t.admin.accentColor}</legend>
          <div className="flex flex-col items-center gap-3">
            <label className="text-center text-sm">
              {t.admin.customHex}
              <span className="mt-1 flex items-center justify-center gap-2">
                <input
                  type="color"
                  aria-label={t.admin.customHex}
                  className="h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-[var(--surface-border)] bg-transparent p-1"
                  value={normalizeHex(accent)}
                  onChange={(e) => {
                    const next = normalizeHex(e.target.value);
                    setAccent(next);
                    setHexDraft(next.toUpperCase());
                  }}
                />
                <input
                  className="w-[9.75rem] rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 font-mono text-sm uppercase tracking-wide"
                  value={hexDraft}
                  placeholder="#C9A27A"
                  spellCheck={false}
                  autoCapitalize="off"
                  autoCorrect="off"
                  onChange={(e) => {
                    const raw = e.target.value;
                    setHexDraft(raw);
                    const next = parseFlexibleHex(raw);
                    if (next) setAccent(next);
                  }}
                  onBlur={() => setHexDraft(normalizeHex(accent).toUpperCase())}
                />
              </span>
            </label>
            <ul className="flex flex-wrap items-center justify-center gap-2">
              {SALON_ACCENT_PRESETS.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    title={p.name}
                    className="h-9 w-9 rounded-lg border-2 border-transparent ring-offset-2 transition hover:scale-105 focus-visible:ring-2 focus-visible:ring-[var(--ring)]"
                    style={{
                      background: p.hex,
                      borderColor: normalizeHex(accent) === normalizeHex(p.hex) ? "var(--accent)" : "transparent",
                    }}
                    onClick={() => {
                      setAccent(p.hex);
                      setHexDraft(p.hex.toUpperCase());
                    }}
                  />
                </li>
              ))}
            </ul>
          </div>
          <div
            className="glass-panel rounded-2xl p-4 text-sm"
            style={salonThemeStyle(normalizeHex(accent))}
          >
            <p className="section-label">{t.admin.buttonPreview}</p>
            <button type="button" className="btn-primary mt-2" tabIndex={-1}>
              {t.admin.book}
            </button>
          </div>
        </fieldset>
        </SettingsSection>
        <SettingsSection id="site-booking" title={t.admin.siteSectionBooking} hint={t.admin.currencyHint}>
          <label className="block text-sm">
            {t.admin.currency}
            <CurrencySelect
              className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
              value={currency}
              onChange={setCurrency}
            />
          </label>
        </SettingsSection>
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={copyPending} className="btn-primary disabled:opacity-50">
            {copyPending ? t.admin.translating : t.admin.saveProfile}
          </button>
          <TranslateAllControl
            workspaceId={workspaceId}
            labels={{
              translateAll: t.admin.translateAll,
              inProgress: t.admin.translationInProgress,
              failed: t.admin.translationFailed,
              close: t.common.close,
            }}
          />
        </div>
      </form>
      </div>
      <TranslationPolicyDialog
        open={policyOpen}
        title={t.admin.translationPolicyTitle}
        body={t.admin.translationPolicyBody}
        replaceAutoLabel={t.admin.translationPolicyReplaceAuto}
        keepManualLabel={t.admin.translationPolicyKeepManual}
        rememberLabel={t.admin.translationPolicyRemember}
        cancelLabel={t.common.cancel}
        pending={copyPending}
        onChoose={(policy, remember) => void retryWithPolicy(policy, remember)}
        onCancel={() => {
          if (!copyPending) setPolicyOpen(false);
        }}
      />
    </div>
  );
}
