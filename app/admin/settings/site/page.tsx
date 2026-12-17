"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import { CurrencySelect } from "@/components/bookslot/CurrencySelect";
import { DEFAULT_SERVICE_CURRENCY, normalizeCurrency } from "@/lib/bookslot/currency";
import { Upload } from "lucide-react";
import { CircularLogoCropDialog } from "@/components/media/CircularLogoCropDialog";
import { BookslotImage } from "@/components/public/BookslotImage";
import { SortableMediaEditor } from "@/components/admin/SortableMediaEditor";
import { ApiRequestError } from "@/lib/api";
import {
  fetchAdminWorkspace,
  patchAdminWorkspace,
  uploadWorkspaceHero,
  uploadWorkspaceLogo,
  type RetranslatePolicy,
  type WorkspaceAdminDto,
} from "@/lib/bookslot/workspaceAdminApi";
import { fetchWorkspaceSettings, patchWorkspaceSettings } from "@/lib/bookslot/workspaceSettingsApi";
import {
  DEFAULT_BOOKING_LEAD_DAYS,
  bookingLeadDayChoices,
  bookingLeadDaysLabel,
} from "@/lib/bookslot/bookingLeadDays";
import { TranslationPolicyDialog } from "@/components/admin/TranslationPolicyDialog";
import { OwnerCopyTranslationsEditor } from "@/components/admin/OwnerCopyTranslationsEditor";
import { TranslateAllControl } from "@/components/admin/TranslateAllControl";
import {
  heroPhotoFormatTokens,
  interpolateFormatHint,
} from "@/lib/bookslot/mediaFormatSuggestions";
import { assertHeroMediaSize, assertLogoSourceFile, BOOKSLOT_LOGO_MAX_BYTES } from "@/lib/bookslot/uploadLimits";
import { isHeroVideo } from "@/lib/bookslot/assetUrl";
import { SalonBrandThemeFieldset } from "@/components/theme/SalonBrandThemeFieldset";
import { CheckboxField } from "@/components/ui/Checkbox";
import { ChipScroll } from "@/components/ui/ChipScroll";
import {
  pruneSalonBrandColors,
  publishWorkspaceAccent,
  resolveSalonAccentHex,
  salonThemeStyle,
  workspaceBrandColors,
  type SalonBrandColors,
} from "@/lib/theme/salonAccent";
import { useTheme } from "@/lib/theme/AppThemeProvider";
import { broadcastOwnerText, pickLocaleOverride, pickLocalized } from "@/lib/bookslot/localized";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { AddressPlacesFields } from "@/components/bookslot/AddressPlacesFields";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { BookingProvider } from "@/components/salon/booking/BookingContext";
import { SalonHero } from "@/components/salon/SalonHero";
import { HeroFitControls } from "@/components/admin/HeroFitControls";
import { HeroLivePreview } from "@/components/admin/HeroLivePreview";
import { uiStrings } from "@/lib/i18n/ui-strings";
import {
  HERO_TEXT_SIZES,
  normalizeHeroTextMode,
  normalizeHeroTextSize,
  resolveOptionalHeroLine,
  type HeroTextMode,
  type HeroTextSize,
} from "@/lib/bookslot/heroTextStyle";
import {
  HERO_COPY_DEFAULT_X,
  HERO_COPY_DEFAULT_Y,
  HERO_COPY_PRESETS,
  normalizeHeroCopyPercent,
} from "@/lib/bookslot/heroCopyPosition";
import { heroCopyPatchEchoed } from "@/lib/bookslot/heroCopyPatch";
import {
  alignHeroSlideLayouts,
  defaultHeroSlideLayout,
  remapHeroSlideLayouts,
  type HeroFit,
  type HeroSlideLayout,
} from "@/lib/bookslot/heroSlideLayout";
import { salonMarkLetter } from "@/lib/bookslot/salonTab";
import { UploadResponsibilityNote } from "@/components/legal/UploadResponsibilityNote";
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
  const { resolvedTheme } = useTheme();
  const t = useBookslotTranslation();
  const heroMediaFormatSuggested = useMemo(
    () => interpolateFormatHint(t.admin.heroMediaFormatSuggested, heroPhotoFormatTokens()),
    [t.admin.heroMediaFormatSuggested],
  );
  const publicCopy = uiStrings(locale);
  const heading = adminNav(locale).find((item) => item.href === "/admin/settings/site")?.label ?? t.admin.salonProfile;
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [heroKicker, setHeroKicker] = useState("");
  const [heroHint, setHeroHint] = useState("");
  const [heroKickerEnabled, setHeroKickerEnabled] = useState(false);
  const [heroHintEnabled, setHeroHintEnabled] = useState(true);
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
  const [whatsapp, setWhatsapp] = useState("");
  const [brandColors, setBrandColors] = useState<SalonBrandColors>(() => workspaceBrandColors());
  const [heroTextMode, setHeroTextMode] = useState<HeroTextMode>("glass");
  const [heroTextSize, setHeroTextSize] = useState<HeroTextSize>("m");
  const [heroCopyX, setHeroCopyX] = useState(HERO_COPY_DEFAULT_X);
  const [heroCopyY, setHeroCopyY] = useState(HERO_COPY_DEFAULT_Y);
  const [heroPaths, setHeroPaths] = useState<string[]>([]);
  const [heroSlideLayouts, setHeroSlideLayouts] = useState<HeroSlideLayout[]>([]);
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [heroBusy, setHeroBusy] = useState(false);
  const heroSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heroLayoutTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingHeroRef = useRef<string[] | null>(null);
  const pendingCopyRef = useRef<{ x: number; y: number } | null>(null);
  const [logoPath, setLogoPath] = useState("");
  const [logoCropFile, setLogoCropFile] = useState<File | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [hostLabel, setHostLabel] = useState("");
  const [currency, setCurrency] = useState(DEFAULT_SERVICE_CURRENCY);
  const [bookingLeadDays, setBookingLeadDays] = useState(DEFAULT_BOOKING_LEAD_DAYS);
  const [manualLocalesByField, setManualLocalesByField] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [copyPending, setCopyPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [heldPatch, setHeldPatch] = useState<Partial<WorkspaceAdminDto> | null>(null);
  const [jobOpenNonce, setJobOpenNonce] = useState(0);

  function revealTranslationJob(queued?: boolean) {
    if (queued) setJobOpenNonce((n) => n + 1);
  }
  const [activeSection, setActiveSection] = useState("site-profile");

  useEffect(() => {
    Promise.all([
      fetchAdminWorkspace(workspaceId),
      fetchWorkspaceSettings(workspaceId).catch(() => null),
    ])
      .then(([w, settings]) => {
        setHostLabel(w.hostLabel);
        setCurrency(normalizeCurrency(w.defaultCurrency));
        if (typeof settings?.bookingLeadDays === "number") {
          setBookingLeadDays(settings.bookingLeadDays);
        }
        setTitlesByLocale(w.titlesByLocale ?? {});
        setTaglineByLocale(w.taglineByLocale ?? {});
        setHeroKickerByLocale(w.heroKickerByLocale ?? {});
        setHeroHintByLocale(w.heroHintByLocale ?? {});
        setAboutByLocale(w.aboutByLocale ?? {});
        setTitle(pickLocalized(w.titlesByLocale, locale));
        setTagline(pickLocalized(w.taglineByLocale, locale));
        setHeroKicker(pickLocaleOverride(w.heroKickerByLocale, locale) ?? publicCopy.heroKicker);
        setHeroHint(pickLocaleOverride(w.heroHintByLocale, locale) ?? publicCopy.flowHint);
        setHeroKickerEnabled(w.heroKickerEnabled === true);
        setHeroHintEnabled(w.heroHintEnabled !== false);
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
        setWhatsapp(w.whatsappHandle ?? "");
        setBrandColors(workspaceBrandColors(w));
        setLogoPath(w.logoAssetPath ?? "");
        const paths = w.heroAssetPaths?.length ? w.heroAssetPaths : w.heroAssetPath ? [w.heroAssetPath] : [];
        setHeroPaths(paths);
        setHeroSlideLayouts(alignHeroSlideLayouts(paths.length, w.heroSlideLayouts));
        setHeroTextMode(normalizeHeroTextMode(w.heroTextMode));
        setHeroTextSize(normalizeHeroTextSize(w.heroTextSize));
        setHeroCopyX(normalizeHeroCopyPercent(w.heroCopyX, HERO_COPY_DEFAULT_X));
        setHeroCopyY(normalizeHeroCopyPercent(w.heroCopyY, HERO_COPY_DEFAULT_Y));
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
    setHeroKicker(pickLocaleOverride(w.heroKickerByLocale, locale) ?? publicCopy.heroKicker);
    setHeroHint(pickLocaleOverride(w.heroHintByLocale, locale) ?? publicCopy.flowHint);
    setHeroKickerEnabled(w.heroKickerEnabled === true);
    setHeroHintEnabled(w.heroHintEnabled !== false);
    setAbout(pickLocalized(w.aboutByLocale, locale));
    setManualLocalesByField(w.manualLocalesByField ?? {});
    if (typeof w.heroCopyX === "number") {
      setHeroCopyX(normalizeHeroCopyPercent(w.heroCopyX, HERO_COPY_DEFAULT_X));
    }
    if (typeof w.heroCopyY === "number") {
      setHeroCopyY(normalizeHeroCopyPercent(w.heroCopyY, HERO_COPY_DEFAULT_Y));
    }
    if (Array.isArray(w.heroSlideLayouts)) {
      setHeroSlideLayouts(alignHeroSlideLayouts(heroPaths.length, w.heroSlideLayouts));
    }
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

  function persistHeroPaths(next: string[]) {
    const layouts = remapHeroSlideLayouts(heroPaths, heroSlideLayouts, next);
    setHeroPaths(next);
    setHeroSlideLayouts(layouts);
    pendingHeroRef.current = next;
    if (heroSaveTimer.current) window.clearTimeout(heroSaveTimer.current);
    heroSaveTimer.current = setTimeout(() => {
      const ordered = pendingHeroRef.current ?? next;
      pendingHeroRef.current = null;
      void patchAdminWorkspace(workspaceId, {
        heroAssetPaths: ordered,
        heroAssetPath: ordered[0] ?? "",
        heroSlideLayouts: layouts,
      })
        .then((w) => {
          if (pendingHeroRef.current) return;
          const paths = w.heroAssetPaths?.length ? w.heroAssetPaths : w.heroAssetPath ? [w.heroAssetPath] : [];
          setHeroPaths(paths);
          setHeroSlideLayouts(alignHeroSlideLayouts(paths.length, w.heroSlideLayouts));
          setSaved(true);
        })
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : "save_failed");
        });
    }, 350);
  }

  function scheduleHeroLayoutSave(point: { x: number; y: number }) {
    pendingCopyRef.current = point;
    if (heroLayoutTimer.current) window.clearTimeout(heroLayoutTimer.current);
    heroLayoutTimer.current = setTimeout(() => {
      const next = pendingCopyRef.current ?? point;
      pendingCopyRef.current = null;
      void patchAdminWorkspace(workspaceId, {
        heroCopyX: next.x,
        heroCopyY: next.y,
      })
        .then((w) => {
          if (pendingCopyRef.current) return;
          if (!heroCopyPatchEchoed(w, next)) {
            setError("save_failed");
            setSaved(false);
            return;
          }
          setHeroCopyX(normalizeHeroCopyPercent(w.heroCopyX, next.x));
          setHeroCopyY(normalizeHeroCopyPercent(w.heroCopyY, next.y));
          setSaved(true);
        })
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : "save_failed");
        });
    }, 350);
  }

  function scheduleHeroSlideLayoutSave(nextLayouts: HeroSlideLayout[]) {
    if (heroLayoutTimer.current) window.clearTimeout(heroLayoutTimer.current);
    heroLayoutTimer.current = setTimeout(() => {
      void patchAdminWorkspace(workspaceId, { heroSlideLayouts: nextLayouts })
        .then((w) => {
          setHeroSlideLayouts(alignHeroSlideLayouts(heroPaths.length, w.heroSlideLayouts));
          setSaved(true);
        })
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : "save_failed");
        });
    }, 350);
  }

  function applyHeroFit(fit: HeroFit) {
    setHeroSlideLayouts((prev) => {
      const next = alignHeroSlideLayouts(heroPaths.length, prev).map((item, i) =>
        i === activeHeroSlide ? { ...item, fit } : item,
      );
      scheduleHeroSlideLayoutSave(next);
      return next;
    });
  }

  function applyHeroFocus(point: { x: number; y: number }) {
    setHeroSlideLayouts((prev) => {
      const next = alignHeroSlideLayouts(heroPaths.length, prev).map((item, i) =>
        i === activeHeroSlide ? { ...item, focusX: point.x, focusY: point.y } : item,
      );
      scheduleHeroSlideLayoutSave(next);
      return next;
    });
  }

  useEffect(() => {
    if (!heroPaths.length) {
      setActiveHeroSlide(0);
      return;
    }
    setActiveHeroSlide((i) => i % heroPaths.length);
  }, [heroPaths.length]);

  useEffect(() => () => {
    if (heroSaveTimer.current) window.clearTimeout(heroSaveTimer.current);
    if (heroLayoutTimer.current) window.clearTimeout(heroLayoutTimer.current);
  }, []);

  async function persist(patch: Partial<WorkspaceAdminDto>) {
    const brandPatch = pruneSalonBrandColors(brandColors);
    const savedAccent = brandPatch.accentColorHex ?? "#c9a27a";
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
      whatsappHandle: whatsapp.trim(),
      accentColorHex: savedAccent,
      accentColorHexLight: brandPatch.accentColorHexLight ?? "",
      accentColorHexDark: brandPatch.accentColorHexDark ?? "",
      accentForegroundHexLight: brandPatch.accentForegroundHexLight ?? "",
      accentForegroundHexDark: brandPatch.accentForegroundHexDark ?? "",
      heroTextMode,
      heroTextSize,
      heroCopyX: patch.heroCopyX ?? heroCopyX,
      heroCopyY: patch.heroCopyY ?? heroCopyY,
      heroSlideLayouts: patch.heroSlideLayouts ?? heroSlideLayouts,
      heroKickerEnabled,
      heroHintEnabled,
      defaultCurrency: currency,
    });
    const savedSettings = await patchWorkspaceSettings(workspaceId, { bookingLeadDays });
    if (typeof savedSettings.bookingLeadDays === "number") {
      setBookingLeadDays(savedSettings.bookingLeadDays);
    }
    setBrandColors(workspaceBrandColors(savedWs));
    publishWorkspaceAccent(workspaceBrandColors(savedWs));
    applyWorkspace(savedWs);
    return savedWs;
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
      const savedWs = await persist(patch);
      setSaved(true);
      revealTranslationJob(savedWs.translationQueued);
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
      const savedWs = await persist({
        ...heldPatch,
        retranslatePolicy: policy,
        rememberRetranslatePolicy: remember,
        forceTranslate: true,
      });
      setPolicyOpen(false);
      setHeldPatch(null);
      setSaved(true);
      revealTranslationJob(savedWs.translationQueued);
    } catch (err) {
      translationError(err);
    } finally {
      setCopyPending(false);
    }
  }

  const previewHeroLayout = heroSlideLayouts[activeHeroSlide] ?? defaultHeroSlideLayout();
  const tabTheme: "light" | "dark" =
    resolvedTheme ??
    (typeof document !== "undefined" && document.documentElement.classList.contains("dark") ? "dark" : "light");

  return (
    <div className="mx-auto max-w-2xl space-y-4 pb-20">
      <h1 className="text-2xl font-semibold">{heading}</h1>
      <p className="text-sm text-muted-foreground">
        {t.admin.subdomain}: <strong>{hostLabel || "…"}</strong>
      </p>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {saved && <p className="text-sm text-emerald-600">{t.admin.saved}</p>}
      <div className="salon-brand-themed space-y-4" style={salonThemeStyle(brandColors)}>
      <ChipScroll as="nav" aria-label={heading} className="sticky top-[4.125rem] z-20 -mx-1">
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
      </ChipScroll>
        <SettingsSection id="site-profile" title={t.admin.siteSectionProfile} hint={t.admin.siteSectionProfileHint}>
        <div className="space-y-4">
        <div className="space-y-2">
          <p className="text-sm">{t.admin.logoImage}</p>
          <p className="text-sm text-muted-foreground">{t.admin.logoHint}</p>
          <div className="flex items-center gap-4">
            <span
              className={`salon-logo-ring relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full text-lg font-semibold text-[var(--accent-foreground)] ${logoPath ? "" : "salon-initial-mark bg-[var(--accent)]"}`}
            >
              {logoPath ? <BookslotImage src={logoPath} alt="" sizes="56px" /> : salonMarkLetter(title)}
            </span>
            <label className="flex min-w-0 flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--surface-border)] px-4 py-6 text-sm text-muted-foreground hover:border-[var(--accent)]">
              <Upload className="size-4" strokeWidth={1.75} aria-hidden />
              {uploadingLogo ? "…" : t.admin.choosePhoto}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="sr-only"
                disabled={uploadingLogo}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  setError(null);
                  void (async () => {
                    try {
                      await assertLogoSourceFile(file, {
                        tooLarge: t.admin.logoTooLarge,
                        wrongSize: t.admin.logoWrongSize,
                      });
                    } catch (err: unknown) {
                      setError(err instanceof Error ? err.message : "upload_failed");
                      return;
                    }
                    setLogoCropFile(file);
                  })();
                }}
              />
            </label>
          </div>
          <div className="space-y-1 text-xs leading-relaxed text-muted-foreground">
            <p className="text-[color-mix(in_srgb,var(--foreground)_86%,transparent)]">{t.admin.logoFormatLimits}</p>
            <p>{t.admin.logoFormatSuggested}</p>
            <UploadResponsibilityNote />
          </div>
          <CircularLogoCropDialog
            file={logoCropFile}
            copy={{
              title: t.admin.logoCropTitle,
              hint: t.admin.logoCropHint,
              apply: t.admin.logoCropApply,
              cancel: t.admin.cancel,
              zoom: t.admin.logoCropZoom,
              preview: t.admin.logoCropPreview,
              replace: t.admin.logoCropReplace,
              reset: t.admin.logoCropReset,
              dragHint: t.admin.logoCropDragHint,
            }}
            accent={resolveSalonAccentHex(brandColors, tabTheme)}
            previewName={title}
            previewLetter={salonMarkLetter(title)}
            busy={uploadingLogo}
            onCancel={() => setLogoCropFile(null)}
            onReplaceFile={(file) => {
              setError(null);
              void (async () => {
                try {
                  await assertLogoSourceFile(file, {
                    tooLarge: t.admin.logoTooLarge,
                    wrongSize: t.admin.logoWrongSize,
                  });
                } catch (err: unknown) {
                  setError(err instanceof Error ? err.message : "upload_failed");
                  return;
                }
                setLogoCropFile(file);
              })();
            }}
            onApply={(cropped) => {
              setLogoCropFile(null);
              if (cropped.size > BOOKSLOT_LOGO_MAX_BYTES) {
                setError(t.admin.logoTooLarge);
                return;
              }
              setUploadingLogo(true);
              void uploadWorkspaceLogo(workspaceId, cropped)
                .then((w) => {
                  setLogoPath(w.logoAssetPath ?? "");
                  setSaved(true);
                })
                .catch((err: unknown) => {
                  setError(err instanceof Error ? err.message : "upload_failed");
                })
                .finally(() => setUploadingLogo(false));
            }}
          />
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
          workspaceId={workspaceId}
          sourceValuesByField={{
            tagline,
            heroKicker,
            heroHint,
            about,
          }}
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
            translateLocale: t.admin.translateLocale,
            translateLocaleEmpty: t.admin.translateLocaleEmpty,
            translationFailed: t.admin.translationFailed,
            translationPolicyTitle: t.admin.translationPolicyTitle,
            translationPolicyBody: t.admin.translationPolicyBody,
            translationPolicyReplaceAuto: t.admin.translationPolicyReplaceAuto,
            translationPolicyKeepManual: t.admin.translationPolicyKeepManual,
            translationPolicyRemember: t.admin.translationPolicyRemember,
            cancel: t.admin.cancel,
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
              const savedWs = await persist(patch);
              setSaved(true);
              revealTranslationJob(savedWs.translationQueued);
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
        <div className="salon-brand-themed" style={salonThemeStyle(brandColors)}>
          <p className="sr-only">{t.admin.heroLivePreview}</p>
          <HeroLivePreview
            pan={
              heroPaths.length && previewHeroLayout.fit === "cover"
                ? {
                    enabled: true,
                    focusX: previewHeroLayout.focusX,
                    focusY: previewHeroLayout.focusY,
                    onChange: applyHeroFocus,
                  }
                : undefined
            }
          >
            <BookingProvider>
              <SalonHero
                preview
                layoutEditable
                copyPositionLabel={t.admin.heroCopyPosition}
                title={title.trim() || t.admin.salonName}
                tagline={tagline.trim() || undefined}
                city={city.trim() || undefined}
                heroSources={heroPaths}
                slideLayouts={heroSlideLayouts}
                copy={{
                  ...publicCopy,
                  heroKicker: resolveOptionalHeroLine(heroKickerEnabled, heroKicker, publicCopy.heroKicker),
                  flowHint: resolveOptionalHeroLine(heroHintEnabled, heroHint, publicCopy.flowHint),
                }}
                textMode={heroTextMode}
                textSize={heroTextSize}
                copyX={heroCopyX}
                copyY={heroCopyY}
                onCopyPositionChange={(p) => {
                  setHeroCopyX(p.x);
                  setHeroCopyY(p.y);
                  scheduleHeroLayoutSave(p);
                }}
                onSlideLayoutChange={(index, layout) => {
                  setHeroSlideLayouts((prev) => {
                    const next = prev.map((item, i) => (i === index ? layout : item));
                    scheduleHeroSlideLayoutSave(next);
                    return next;
                  });
                }}
                onActiveSlideChange={setActiveHeroSlide}
              />
            </BookingProvider>
          </HeroLivePreview>
          {heroPaths.length ? (
            <div className="mt-3">
              <HeroFitControls
                fit={previewHeroLayout.fit}
                title={t.admin.heroFitTitle}
                containLabel={t.admin.heroFitContain}
                coverLabel={t.admin.heroFitCover}
                containHint={t.admin.heroFitHintContain}
                coverHint={t.admin.heroFitHintCover}
                onChange={applyHeroFit}
              />
            </div>
          ) : null}
        </div>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t.admin.heroCopyPosition}</legend>
          <p className="text-sm text-muted-foreground">{t.admin.heroCopyPositionHint}</p>
          <div className="grid w-28 grid-cols-3 gap-1" role="group" aria-label={t.admin.heroCopyPreset}>
            {Object.entries(HERO_COPY_PRESETS).map(([key, point]) => {
              const selected = heroCopyX === point.x && heroCopyY === point.y;
              return (
                <button
                  key={key}
                  type="button"
                  aria-label={`${t.admin.heroCopyPreset}: ${key}`}
                  aria-pressed={selected}
                  onClick={() => {
                    setHeroCopyX(point.x);
                    setHeroCopyY(point.y);
                    scheduleHeroLayoutSave(point);
                  }}
                  className={`h-8 rounded-md border ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--accent)]"
                      : "border-[var(--surface-border)] hover:border-[var(--accent)]"
                  }`}
                />
              );
            })}
          </div>
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t.admin.heroReadability}</legend>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["nothing", t.admin.heroModeNothing],
                ["glass", t.admin.heroModeGlass],
                ["clear", t.admin.heroModeClear],
                ["plaque", t.admin.heroModePlaque],
              ] as const
            ).map(([mode, label]) => {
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
        <fieldset className="space-y-2">
          <CheckboxField
            checked={heroKickerEnabled}
            onChange={(e) => setHeroKickerEnabled(e.target.checked)}
            label={t.admin.heroKicker}
          />
          {heroKickerEnabled ? (
            <>
              <input
                className="w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 text-sm"
                value={heroKicker}
                placeholder={publicCopy.heroKicker}
                onChange={(e) => setHeroKicker(e.target.value)}
                onBlur={() => setHeroKicker((value) => value.trim())}
              />
              <p className="text-xs text-muted-foreground">{t.admin.heroKickerHint}</p>
            </>
          ) : null}
        </fieldset>
        <label className="block text-sm">
          {t.admin.salonTagline}
          <input
            className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
          />
          <p className="mt-1 text-xs text-muted-foreground">{t.admin.salonTaglineHint}</p>
        </label>
        <fieldset className="space-y-2">
          <CheckboxField
            checked={heroHintEnabled}
            onChange={(e) => setHeroHintEnabled(e.target.checked)}
            label={t.admin.heroHint}
          />
          {heroHintEnabled ? (
            <>
              <textarea
                className="min-h-[4.5rem] w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2 text-sm"
                value={heroHint}
                placeholder={publicCopy.flowHint}
                onChange={(e) => setHeroHint(e.target.value)}
                onBlur={() => setHeroHint((value) => value.trim())}
              />
              <p className="text-xs text-muted-foreground">{t.admin.heroHintHint}</p>
            </>
          ) : null}
        </fieldset>
        <SortableMediaEditor
          items={heroPaths.map((src) => ({ id: src, src, video: isHeroVideo(src) }))}
          pending={heroBusy}
          aspect="wide"
          uploadPosition="bottom"
          accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
          labels={{
            title: t.admin.heroImage,
            hint: t.admin.heroMediaHint,
            formatLimits: t.admin.heroMediaFormatLimits,
            formatSuggested: heroMediaFormatSuggested,
            choose: t.admin.chooseMedia,
            cover: t.admin.resultPhotoCover,
            makeCover: t.admin.resultPhotoMakeCover,
            remove: t.admin.delete,
            moveEarlier: t.admin.resultPhotoMoveEarlier,
            moveLater: t.admin.resultPhotoMoveLater,
          }}
          validateFile={(file) => assertHeroMediaSize(file, t.admin.photoTooLarge)}
          onValidateError={setError}
          onChange={(next) => persistHeroPaths(next.map((item) => item.src))}
          onAddFiles={(files) => {
            setError(null);
            void (async () => {
              setHeroBusy(true);
              try {
                let latest = await fetchAdminWorkspace(workspaceId);
                for (const file of files) {
                  latest = await uploadWorkspaceHero(workspaceId, file);
                }
                const paths = latest.heroAssetPaths?.length
                  ? latest.heroAssetPaths
                  : latest.heroAssetPath
                    ? [latest.heroAssetPath]
                    : [];
                setHeroPaths(paths);
                setHeroSlideLayouts(alignHeroSlideLayouts(paths.length, latest.heroSlideLayouts));
                setSaved(true);
              } catch (err: unknown) {
                setError(err instanceof Error ? err.message : "upload_failed");
              } finally {
                setHeroBusy(false);
              }
            })();
          }}
        />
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
              [t.admin.whatsapp, whatsapp, setWhatsapp, t.admin.whatsappPlaceholder],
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
          <SalonBrandThemeFieldset
            colors={brandColors}
            onColors={(next) => {
              const pruned = pruneSalonBrandColors(next);
              setBrandColors(pruned);
              publishWorkspaceAccent(pruned);
            }}
            customHexLabel={t.admin.customHex}
            themeLightLabel={t.admin.brandThemeLight}
            themeDarkLabel={t.admin.brandThemeDark}
            fillLabel={t.admin.brandButtonFill}
            textLabel={t.admin.brandButtonText}
            fillResetLabel={t.admin.brandButtonFillUseBrand}
            textAutoLabel={t.admin.brandButtonTextAuto}
            bookLabel={t.admin.book}
            quickPickLabel={t.admin.brandThemeQuickPick}
          />
        </fieldset>
        </SettingsSection>
        <SettingsSection id="site-booking" title={t.admin.siteSectionBooking} hint={t.admin.siteSectionBookingHint}>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{t.admin.bookingLeadDays}</legend>
            <p className="text-sm text-muted-foreground">{t.admin.bookingLeadDaysHint}</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label={t.admin.bookingLeadDays}>
              {bookingLeadDayChoices(bookingLeadDays).map((days) => {
                const selected = bookingLeadDays === days;
                return (
                  <button
                    key={days}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setBookingLeadDays(days)}
                    className={`rounded-full border px-3 py-1.5 text-sm ${
                      selected
                        ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-foreground)]"
                        : "border-[var(--surface-border)] hover:border-[var(--accent)]"
                    }`}
                  >
                    {bookingLeadDaysLabel(days, t.admin)}
                  </button>
                );
              })}
            </div>
          </fieldset>
          <label className="block text-sm">
            {t.admin.currency}
            <CurrencySelect
              className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
              value={currency}
              onChange={setCurrency}
            />
          </label>
          <p className="text-xs text-muted-foreground">{t.admin.currencyHint}</p>
        </SettingsSection>
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={copyPending} className="btn-primary disabled:opacity-50">
            {copyPending ? t.account.saving : t.admin.saveProfile}
          </button>
          <TranslateAllControl
            workspaceId={workspaceId}
            openNonce={jobOpenNonce}
            labels={{
              translateAll: t.admin.translateAll,
              inProgress: t.admin.translationInProgress,
              failed: t.admin.translationFailed,
              close: t.common.close,
              starting: t.admin.translationJobStarting,
              profile: t.admin.translationJobProfile,
              service: t.admin.translationJobService,
              count: t.admin.translationJobCount,
              remaining: t.admin.translationJobRemaining,
              done: t.admin.translationJobDone,
              hint: t.admin.translationJobHint,
              policyTitle: t.admin.translationPolicyTitle,
              policyBody: t.admin.translationPolicyBody,
              policyReplaceAuto: t.admin.translationPolicyReplaceAuto,
              policyKeepManual: t.admin.translationPolicyKeepManual,
              policyRemember: t.admin.translationPolicyRemember,
              cancel: t.common.cancel,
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
