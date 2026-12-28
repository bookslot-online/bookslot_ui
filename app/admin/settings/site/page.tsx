"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import { useAdminWorkspace } from "@/lib/bookslot/hooks/useAdminWorkspace";
import { CurrencySelect } from "@/components/bookslot/CurrencySelect";
import { DEFAULT_SERVICE_CURRENCY, normalizeCurrency } from "@/lib/bookslot/currency";
import { ImageIcon, Palette, Phone, Share2, Upload, UserRound, Wallet } from "lucide-react";
import { CircularLogoCropDialog } from "@/components/media/CircularLogoCropDialog";
import { BrandThemeLink } from "@/components/theme/BrandThemeLink";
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
import { TranslationPolicyDialog } from "@/components/admin/TranslationPolicyDialog";
import {
  OwnerCopyTranslationsEditor,
  type OwnerCopySavePayload,
} from "@/components/admin/OwnerCopyTranslationsEditor";
import { TranslateAllControl } from "@/components/admin/TranslateAllControl";
import {
  heroPhotoFormatTokens,
  interpolateFormatHint,
} from "@/lib/bookslot/mediaFormatSuggestions";
import { assertHeroMediaSize, assertLogoSourceFile, BOOKSLOT_LOGO_MAX_BYTES } from "@/lib/bookslot/uploadLimits";
import { isHeroVideo } from "@/lib/bookslot/assetUrl";
import { SalonBrandThemeFieldset } from "@/components/theme/SalonBrandThemeFieldset";
import { CheckboxField } from "@/components/ui/Checkbox";
import { SiteProfileSaveBar } from "@/components/admin/SiteProfileSaveBar";
import { StudioBookingShare } from "@/components/admin/StudioBookingShare";
import { bookingSiteUrl } from "@/lib/bookslot/bookingSiteUrl";
import { SiteProfileSectionNav } from "@/components/admin/SiteProfileSectionNav";
import { UnsavedChangesDialog } from "@/components/admin/UnsavedChangesDialog";
import { useUnsavedNavigationGuard } from "@/components/admin/useUnsavedNavigationGuard";
import { navigateDocument } from "@/lib/admin/adminDocumentNav";
import { studioProfileDraftSnapshot } from "@/lib/bookslot/studioProfileDraft";
import {
  pickSiteProfileSection,
  SITE_PROFILE_SECTION_IDS,
} from "@/lib/bookslot/siteProfileNav";
import {
  pruneSalonBrandColors,
  publishWorkspaceAccent,
  resolveSalonAccentHex,
  workspaceBrandColors,
  type SalonBrandColors,
} from "@/lib/theme/salonAccent";
import { useTheme } from "@/lib/theme/AppThemeProvider";
import { pickLocaleOverride, pickLocalized, pickOwnerText } from "@/lib/bookslot/localized";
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
    <section id={id} className="site-profile-section glass-panel space-y-5 rounded-[1.75rem] p-5 sm:p-7">
      <header className="space-y-1">
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
        {hint ? <p className="text-sm leading-relaxed text-muted-foreground">{hint}</p> : null}
      </header>
      {children}
    </section>
  );
}

const SAVED_NOTICE_MS = 2400;

export default function AdminSiteSettingsPage() {
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");
  const { locale } = useAppLocale();
  const { resolvedTheme } = useTheme();
  const t = useBookslotTranslation();
  const heroMediaFormatSuggested = useMemo(
    () => interpolateFormatHint(t.admin.heroMediaFormatSuggested, heroPhotoFormatTokens()),
    [t.admin.heroMediaFormatSuggested],
  );
  const publicCopy = uiStrings(locale);
  const heading = adminNav(locale).find((item) => item.href === "/admin/settings/site")?.label ?? t.admin.salonProfile;
  const workspaceQuery = useAdminWorkspace(workspaceId);
  const [title, setTitle] = useState("");
  const [tagline, setTagline] = useState("");
  const [heroKicker, setHeroKicker] = useState("");
  const [heroHint, setHeroHint] = useState("");
  const [heroKickerEnabled, setHeroKickerEnabled] = useState(false);
  const [heroHintEnabled, setHeroHintEnabled] = useState(true);
  const [heroTaglineEnabled, setHeroTaglineEnabled] = useState(false);
  const [about, setAbout] = useState("");
  const [titlesByLocale, setTitlesByLocale] = useState<Record<string, string>>({});
  const [cityByLocale, setCityByLocale] = useState<Record<string, string>>({});
  const [taglineByLocale, setTaglineByLocale] = useState<Record<string, string>>({});
  const [heroKickerByLocale, setHeroKickerByLocale] = useState<Record<string, string>>({});
  const [heroHintByLocale, setHeroHintByLocale] = useState<Record<string, string>>({});
  const [aboutByLocale, setAboutByLocale] = useState<Record<string, string>>({});
  const copyMapsRef = useRef<OwnerCopySavePayload | null>(null);
  const [phone, setPhone] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [city, setCity] = useState("");
  const [mapsPlaceId, setMapsPlaceId] = useState("");
  const [instagram, setInstagram] = useState("");
  const [threads, setThreads] = useState("");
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
  const savedClearTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingHeroRef = useRef<string[] | null>(null);
  const pendingCopyRef = useRef<{ x: number; y: number } | null>(null);
  const [logoPath, setLogoPath] = useState("");
  const [logoCropFile, setLogoCropFile] = useState<File | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [hostLabel, setHostLabel] = useState("");
  const [currency, setCurrency] = useState(DEFAULT_SERVICE_CURRENCY);
  const [manualLocalesByField, setManualLocalesByField] = useState<Record<string, string[]>>({});
  const [error, setError] = useState<string | null>(null);
  const [copyPending, setCopyPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [heldPatch, setHeldPatch] = useState<Partial<WorkspaceAdminDto> | null>(null);
  const [jobOpenNonce, setJobOpenNonce] = useState(0);
  const [cleanDraft, setCleanDraft] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState("site-profile");

  function revealTranslationJob(queued?: boolean) {
    if (queued) setJobOpenNonce((n) => n + 1);
  }

  function clearSavedNotice() {
    if (savedClearTimer.current) {
      window.clearTimeout(savedClearTimer.current);
      savedClearTimer.current = null;
    }
    setSaved(false);
  }

  function markSaved() {
    setSaved(true);
    if (savedClearTimer.current) window.clearTimeout(savedClearTimer.current);
    savedClearTimer.current = setTimeout(() => {
      setSaved(false);
      savedClearTimer.current = null;
    }, SAVED_NOTICE_MS);
  }

  useLayoutEffect(() => {
    const w = workspaceQuery.data;
    if (!w) return;
    setHostLabel(w.hostLabel);
    setCurrency(normalizeCurrency(w.defaultCurrency));
    setTitlesByLocale(w.titlesByLocale ?? {});
    setCityByLocale(w.cityByLocale ?? {});
    setTaglineByLocale(w.taglineByLocale ?? {});
    setHeroKickerByLocale(w.heroKickerByLocale ?? {});
    setHeroHintByLocale(w.heroHintByLocale ?? {});
    setAboutByLocale(w.aboutByLocale ?? {});
    setTitle(pickLocaleOverride(w.titlesByLocale, locale) ?? pickOwnerText(w.titlesByLocale));
    setTagline(pickLocaleOverride(w.taglineByLocale, locale) ?? "");
    setHeroKicker(pickLocaleOverride(w.heroKickerByLocale, locale) ?? publicCopy.heroKicker);
    setHeroHint(pickLocaleOverride(w.heroHintByLocale, locale) || publicCopy.flowHint);
    setHeroKickerEnabled(w.heroKickerEnabled === true);
    setHeroHintEnabled(w.heroHintEnabled !== false);
    setHeroTaglineEnabled(w.heroTaglineEnabled !== false);
    setAbout(pickLocalized(w.aboutByLocale, locale));
    setPhone(w.phoneE164 ?? "");
    setAddressLine(w.addressLine ?? "");
    setCity(pickLocaleOverride(w.cityByLocale, locale) ?? w.city ?? "");
    setMapsPlaceId(w.mapsPlaceId ?? "");
    setInstagram(w.instagramHandle ?? "");
    setThreads(w.threadsHandle ?? "");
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
    rememberCopyMaps({
      titlesByLocale: w.titlesByLocale ?? {},
      cityByLocale: w.cityByLocale ?? {},
      taglineByLocale: w.taglineByLocale ?? {},
      heroKickerByLocale: w.heroKickerByLocale ?? {},
      heroHintByLocale: w.heroHintByLocale ?? {},
      aboutByLocale: w.aboutByLocale ?? {},
      sourceLocale: locale,
      manualLocalesByField: w.manualLocalesByField ?? {},
    });
    setCleanDraft(
      studioProfileDraftSnapshot({
        title: pickLocaleOverride(w.titlesByLocale, locale) ?? pickOwnerText(w.titlesByLocale),
        titlesByLocale: w.titlesByLocale ?? {},
        cityByLocale: w.cityByLocale ?? {},
        taglineByLocale: w.taglineByLocale ?? {},
        heroKickerByLocale: w.heroKickerByLocale ?? {},
        heroHintByLocale: w.heroHintByLocale ?? {},
        aboutByLocale: w.aboutByLocale ?? {},
        manualLocalesByField: w.manualLocalesByField ?? {},
        about: pickLocalized(w.aboutByLocale, locale),
        tagline: pickLocaleOverride(w.taglineByLocale, locale) ?? "",
        heroKicker: pickLocaleOverride(w.heroKickerByLocale, locale) ?? publicCopy.heroKicker,
        heroHint: pickLocaleOverride(w.heroHintByLocale, locale) || publicCopy.flowHint,
        heroKickerEnabled: w.heroKickerEnabled === true,
        heroHintEnabled: w.heroHintEnabled !== false,
        heroTaglineEnabled: w.heroTaglineEnabled !== false,
        heroTextMode: normalizeHeroTextMode(w.heroTextMode),
        heroTextSize: normalizeHeroTextSize(w.heroTextSize),
        phone: w.phoneE164 ?? "",
        addressLine: w.addressLine ?? "",
        city: pickLocaleOverride(w.cityByLocale, locale) ?? w.city ?? "",
        mapsPlaceId: w.mapsPlaceId ?? "",
        instagram: w.instagramHandle ?? "",
        threads: w.threadsHandle ?? "",
        facebook: w.facebookHandle ?? "",
        tiktok: w.tiktokHandle ?? "",
        youtube: w.youtubeHandle ?? "",
        pinterest: w.pinterestHandle ?? "",
        telegram: w.telegramHandle ?? "",
        xHandle: w.xHandle ?? "",
        whatsapp: w.whatsappHandle ?? "",
        currency: normalizeCurrency(w.defaultCurrency),
        brandColors: workspaceBrandColors(w),
      }),
    );
  }, [workspaceQuery.data, locale, publicCopy.heroKicker, publicCopy.flowHint]);

  useEffect(() => {
    const ids = SITE_PROFILE_SECTION_IDS;
    const marker = 176;
    const update = () => {
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
      const tops = ids.map((id) => {
        const node = document.getElementById(id);
        return node ? node.getBoundingClientRect().top : Number.POSITIVE_INFINITY;
      });
      setActiveSection(pickSiteProfileSection(ids, tops, marker, atBottom));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  function applyWorkspace(w: WorkspaceAdminDto) {
    setTitlesByLocale(w.titlesByLocale ?? {});
    setCityByLocale(w.cityByLocale ?? {});
    setTaglineByLocale(w.taglineByLocale ?? {});
    setHeroKickerByLocale(w.heroKickerByLocale ?? {});
    setHeroHintByLocale(w.heroHintByLocale ?? {});
    setAboutByLocale(w.aboutByLocale ?? {});
    setTitle(pickLocaleOverride(w.titlesByLocale, locale) ?? pickOwnerText(w.titlesByLocale));
    setTagline(pickLocaleOverride(w.taglineByLocale, locale) ?? "");
    setHeroKicker(pickLocaleOverride(w.heroKickerByLocale, locale) ?? publicCopy.heroKicker);
    setHeroHint(pickLocaleOverride(w.heroHintByLocale, locale) || publicCopy.flowHint);
    setHeroKickerEnabled(w.heroKickerEnabled === true);
    setHeroHintEnabled(w.heroHintEnabled !== false);
    setHeroTaglineEnabled(w.heroTaglineEnabled !== false);
    setAbout(pickLocalized(w.aboutByLocale, locale));
    setCity(pickLocaleOverride(w.cityByLocale, locale) ?? w.city ?? "");
    setManualLocalesByField(w.manualLocalesByField ?? {});
    rememberCopyMaps({
      titlesByLocale: w.titlesByLocale ?? {},
      cityByLocale: w.cityByLocale ?? {},
      taglineByLocale: w.taglineByLocale ?? {},
      heroKickerByLocale: w.heroKickerByLocale ?? {},
      heroHintByLocale: w.heroHintByLocale ?? {},
      aboutByLocale: w.aboutByLocale ?? {},
      sourceLocale: locale,
      manualLocalesByField: w.manualLocalesByField ?? {},
    });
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

  function rememberCopyMaps(payload: OwnerCopySavePayload) {
    copyMapsRef.current = payload;
  }

  function rememberCopyDraft(payload: OwnerCopySavePayload) {
    rememberCopyMaps(payload);
    setTitlesByLocale(payload.titlesByLocale);
    setCityByLocale(payload.cityByLocale);
    setTaglineByLocale(payload.taglineByLocale);
    setHeroKickerByLocale(payload.heroKickerByLocale);
    setHeroHintByLocale(payload.heroHintByLocale);
    setAboutByLocale(payload.aboutByLocale);
    setManualLocalesByField(payload.manualLocalesByField);
  }

  function siteCopyPatch(maps?: {
    titlesByLocale: Record<string, string>;
    cityByLocale: Record<string, string>;
    taglineByLocale: Record<string, string>;
    heroKickerByLocale: Record<string, string>;
    heroHintByLocale: Record<string, string>;
    aboutByLocale: Record<string, string>;
  }): Partial<WorkspaceAdminDto> {
    const name = title.trim();
    const draft = maps ?? copyMapsRef.current;
    const titles = draft?.titlesByLocale ?? titlesByLocale;
    const cities = draft?.cityByLocale ?? cityByLocale;
    const taglines = draft?.taglineByLocale ?? taglineByLocale;
    const kickers = draft?.heroKickerByLocale ?? heroKickerByLocale;
    const hints = draft?.heroHintByLocale ?? heroHintByLocale;
    const abouts = draft?.aboutByLocale ?? aboutByLocale;
    return {
      sourceLocale: locale,
      titlesByLocale: { ...titles, [locale]: name },
      cityByLocale: { ...cities, [locale]: city.trim() },
      taglineByLocale: { ...taglines, [locale]: tagline.trim() },
      heroKickerByLocale: { ...kickers, [locale]: heroKicker.trim() },
      heroHintByLocale: { ...hints, [locale]: heroHint.trim() },
      aboutByLocale: { ...abouts, [locale]: about.trim() },
    };
  }

  function persistHeroPaths(next: string[]) {
    clearSavedNotice();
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
          markSaved();
        })
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : "save_failed");
        });
    }, 350);
  }

  function scheduleHeroLayoutSave(point: { x: number; y: number }) {
    clearSavedNotice();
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
            clearSavedNotice();
            return;
          }
          setHeroCopyX(normalizeHeroCopyPercent(w.heroCopyX, next.x));
          setHeroCopyY(normalizeHeroCopyPercent(w.heroCopyY, next.y));
          markSaved();
        })
        .catch((err: unknown) => {
          setError(err instanceof Error ? err.message : "save_failed");
        });
    }, 350);
  }

  function scheduleHeroSlideLayoutSave(nextLayouts: HeroSlideLayout[]) {
    clearSavedNotice();
    if (heroLayoutTimer.current) window.clearTimeout(heroLayoutTimer.current);
    heroLayoutTimer.current = setTimeout(() => {
      void patchAdminWorkspace(workspaceId, { heroSlideLayouts: nextLayouts })
        .then((w) => {
          setHeroSlideLayouts(alignHeroSlideLayouts(heroPaths.length, w.heroSlideLayouts));
          markSaved();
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
    if (savedClearTimer.current) window.clearTimeout(savedClearTimer.current);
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
      threadsHandle: threads.replace(/^@/, "").trim(),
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
      heroTaglineEnabled,
      defaultCurrency: currency,
    });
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

  const draftSnapshot = studioProfileDraftSnapshot({
    title,
    titlesByLocale,
    cityByLocale,
    taglineByLocale,
    heroKickerByLocale,
    heroHintByLocale,
    aboutByLocale,
    manualLocalesByField,
    about,
    tagline,
    heroKicker,
    heroHint,
    heroKickerEnabled,
    heroHintEnabled,
    heroTaglineEnabled,
    heroTextMode,
    heroTextSize,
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
    xHandle,
    whatsapp,
    currency,
    brandColors,
  });
  const dirty = cleanDraft !== null && draftSnapshot !== cleanDraft;
  const leaveGuard = useUnsavedNavigationGuard(dirty);

  useEffect(() => {
    if (!dirty) return;
    clearSavedNotice();
  }, [dirty]);

  async function saveProfile(): Promise<boolean> {
    setError(null);
    clearSavedNotice();
    setCopyPending(true);
    const draft = copyMapsRef.current;
    const patch: Partial<WorkspaceAdminDto> = {
      ...siteCopyPatch(draft ?? undefined),
      manualLocalesByField: draft?.manualLocalesByField ?? manualLocalesByField,
    };
    try {
      const savedWs = await persist(patch);
      markSaved();
      setCleanDraft(draftSnapshot);
      revealTranslationJob(savedWs.translationQueued);
      return true;
    } catch (err) {
      if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED") {
        setHeldPatch(patch);
        setPolicyOpen(true);
      } else {
        translationError(err);
      }
      return false;
    } finally {
      setCopyPending(false);
    }
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    await saveProfile();
  }

  async function saveAndLeave() {
    const ok = await saveProfile();
    if (!ok) return;
    const href = leaveGuard.consumeHref();
    if (href) navigateDocument(href);
  }

  function discardAndLeave() {
    const href = leaveGuard.consumeHref();
    if (href) navigateDocument(href);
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
      markSaved();
      setCleanDraft(draftSnapshot);
      revealTranslationJob(savedWs.translationQueued);
      const href = leaveGuard.consumeHref();
      if (href) navigateDocument(href);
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

  const sectionNavItems = [
    { id: "site-profile" as const, label: t.admin.siteSectionProfile, icon: <UserRound className="size-4" strokeWidth={1.75} /> },
    { id: "site-hero" as const, label: t.admin.siteSectionHero, icon: <ImageIcon className="size-4" strokeWidth={1.75} /> },
    { id: "site-contact" as const, label: t.admin.siteSectionContact, icon: <Phone className="size-4" strokeWidth={1.75} /> },
    { id: "site-socials" as const, label: t.admin.siteSectionSocials, icon: <Share2 className="size-4" strokeWidth={1.75} /> },
    { id: "site-look" as const, label: t.admin.siteSectionLook, icon: <Palette className="size-4" strokeWidth={1.75} /> },
    { id: "site-booking" as const, label: t.admin.siteSectionBooking, icon: <Wallet className="size-4" strokeWidth={1.75} /> },
  ];

  return (
    <div className="site-profile-page mx-auto max-w-4xl space-y-5 pb-36 sm:pb-28">
      <header className="space-y-2 px-0.5">
        <h1 className="text-2xl font-semibold tracking-tight">{heading}</h1>
        <p className="text-sm text-muted-foreground">
          {t.admin.subdomain}: <span className="font-medium text-foreground">{hostLabel || "…"}</span>
        </p>
      </header>
      <div className="salon-brand-themed space-y-5">
      <BrandThemeLink colors={brandColors} />
      <SiteProfileSectionNav
        items={sectionNavItems}
        activeId={activeSection}
        ariaLabel={heading}
        onSelect={setActiveSection}
      />
        <SettingsSection id="site-profile" title={t.admin.siteSectionProfile} hint={t.admin.siteSectionProfileHint}>
        <div className="space-y-5">
        <div className="space-y-2">
          <p className="text-sm font-medium">{t.admin.logoImage}</p>
          <p className="text-sm leading-relaxed text-muted-foreground">{t.admin.logoHint}</p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
            <span
              className={`salon-logo-ring relative mx-auto grid size-16 shrink-0 place-items-center overflow-hidden rounded-full text-xl font-semibold text-[var(--accent-foreground)] sm:mx-0 ${logoPath ? "" : "salon-initial-mark bg-[var(--accent)]"}`}
            >
              {logoPath ? <BookslotImage src={logoPath} alt="" sizes="64px" /> : salonMarkLetter(title)}
            </span>
            <label className="flex min-h-24 min-w-0 w-full flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--surface-border)] px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-[var(--accent)]">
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
                  markSaved();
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
            className="field-control mt-1"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </label>
        <label className="block text-sm">
          {t.admin.city}
          <input
            form="salon-profile-form"
            className="field-control mt-1"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder={t.admin.cityPlaceholder}
          />
        </label>
        <div className="block text-sm">
          {t.admin.about}
          <RichTextEditor
            value={about}
            onChange={setAbout}
            hint={t.admin.aboutHint}
            ariaLabel={t.admin.about}
            labels={{
              bold: t.admin.formatBold,
              italic: t.admin.formatItalic,
              underline: t.admin.formatUnderline,
              bullets: t.admin.formatBullets,
              numbers: t.admin.formatNumbers,
            }}
          />
        </div>
        </div>
        <OwnerCopyTranslationsEditor
          sourceLocale={locale}
          workspaceId={workspaceId}
          onDraftChange={rememberCopyDraft}
          sourceValuesByField={{
            salonTitle: title,
            city,
            tagline,
            heroKicker,
            heroHint,
            about,
          }}
          maps={{
            titlesByLocale,
            cityByLocale,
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
            translateLocaleWorking: t.admin.translateLocaleWorking,
            translateLocaleWaitHint: t.admin.translateLocaleWaitHint,
            translateLocaleElapsed: t.admin.translateLocaleElapsed,
            translationInProgress: t.admin.translationInProgress,
            translationFailed: t.admin.translationFailed,
            translationTimedOut: t.admin.translationTimedOut,
            translationPolicyTitle: t.admin.translationPolicyTitle,
            translationPolicyBody: t.admin.translationPolicyBody,
            translationPolicyReplaceAuto: t.admin.translationPolicyReplaceAuto,
            translationPolicyKeepManual: t.admin.translationPolicyKeepManual,
            translationPolicyRemember: t.admin.translationPolicyRemember,
            cancel: t.admin.cancel,
            salonName: t.admin.salonName,
            city: t.admin.city,
            tagline: t.admin.salonTagline,
            heroKicker: t.admin.heroKicker,
            heroHint: t.admin.heroHint,
            about: t.admin.about,
          }}
          pending={copyPending}
          onSave={async (payload) => {
            setError(null);
            clearSavedNotice();
            setCopyPending(true);
            const patch: Partial<WorkspaceAdminDto> = {
              ...siteCopyPatch(payload),
              manualLocalesByField: payload.manualLocalesByField,
            };
            try {
              const savedWs = await persist(patch);
              markSaved();
              setCleanDraft(draftSnapshot);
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
        <form id="salon-profile-form" onSubmit={(ev) => void save(ev)} className="space-y-5">
        <SettingsSection id="site-hero" title={t.admin.siteSectionHero} hint={t.admin.siteSectionHeroHint}>
        <div className="salon-brand-themed">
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
                tagline={resolveOptionalHeroLine(heroTaglineEnabled, tagline, "") || undefined}
                city={city.trim() || undefined}
                heroSources={heroPaths}
                slideLayouts={heroSlideLayouts}
                copy={{
                  ...publicCopy,
                  heroKicker: resolveOptionalHeroLine(heroKickerEnabled, heroKicker, publicCopy.heroKicker),
                  flowHint: resolveOptionalHeroLine(heroHintEnabled, heroHint.trim() || undefined, publicCopy.flowHint),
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
        <div className="site-profile-subpanel">
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t.admin.heroCopyPosition}</legend>
          <p className="text-sm leading-relaxed text-muted-foreground">{t.admin.heroCopyPositionHint}</p>
          <div className="grid w-36 grid-cols-3 gap-1.5" role="group" aria-label={t.admin.heroCopyPreset}>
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
                  className={`min-h-11 rounded-lg border transition-colors ${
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
                  className={`min-h-11 rounded-full border px-4 text-sm transition-colors ${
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
          <p className="text-xs leading-relaxed text-muted-foreground">{t.admin.heroReadabilityHint}</p>
        </fieldset>
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium">{t.admin.heroTextSize}</legend>
          <div className="flex flex-wrap gap-2">
            {HERO_TEXT_SIZES.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => setHeroTextSize(size)}
                className={`min-h-11 min-w-11 rounded-lg border px-3 text-sm uppercase transition-colors ${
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
                className="field-control"
                value={heroKicker}
                placeholder={publicCopy.heroKicker}
                onChange={(e) => setHeroKicker(e.target.value)}
                onBlur={() => setHeroKicker((value) => value.trim())}
              />
              <p className="text-xs leading-relaxed text-muted-foreground">{t.admin.heroKickerHint}</p>
            </>
          ) : null}
        </fieldset>
        <fieldset className="space-y-2">
          <CheckboxField
            checked={heroTaglineEnabled}
            onChange={(e) => setHeroTaglineEnabled(e.target.checked)}
            label={t.admin.salonTagline}
          />
          {heroTaglineEnabled ? (
            <>
              <input
                className="field-control"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                onBlur={() => setTagline((value) => value.trim())}
              />
              <p className="text-xs leading-relaxed text-muted-foreground">{t.admin.salonTaglineHint}</p>
            </>
          ) : null}
        </fieldset>
        <fieldset className="space-y-2">
          <CheckboxField
            checked={heroHintEnabled}
            onChange={(e) => setHeroHintEnabled(e.target.checked)}
            label={t.admin.heroHint}
          />
          {heroHintEnabled ? (
            <>
              <textarea
                className="field-control min-h-[4.5rem]"
                value={heroHint}
                placeholder={publicCopy.flowHint}
                onChange={(e) => setHeroHint(e.target.value)}
                onBlur={() => setHeroHint((value) => value.trim())}
              />
              <p className="text-xs leading-relaxed text-muted-foreground">{t.admin.heroHintHint}</p>
            </>
          ) : null}
        </fieldset>
        </div>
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
                markSaved();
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
            className="field-control mt-1"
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
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
          {(
            [
              [t.admin.instagram, instagram, setInstagram, t.admin.instagramPlaceholder],
              [t.admin.threads, threads, setThreads, t.admin.threadsPlaceholder],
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
                className="field-control mt-1"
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
        <SettingsSection id="site-booking" title={t.admin.siteSectionBooking} hint={t.admin.currencyHint}>
          <div className="space-y-5">
            <label className="block text-sm">
              {t.admin.currency}
              <CurrencySelect
                className="field-control field-control-select mt-1"
                value={currency}
                onChange={setCurrency}
              />
            </label>
            {hostLabel ? (
              <StudioBookingShare
                url={bookingSiteUrl(hostLabel)}
                title={t.admin.integrationsBookingUrl}
                hint={t.admin.studioBookingQrHint}
                copyLabel={t.admin.integrationsCopy}
              />
            ) : null}
          </div>
        </SettingsSection>
      </form>
        <SiteProfileSaveBar
          saved={saved}
          error={error}
          pending={copyPending}
          savedLabel={t.admin.saved}
          saveLabel={t.admin.saveProfile}
          savingLabel={t.account.saving}
          extra={
            <TranslateAllControl
              workspaceId={workspaceId}
              openNonce={jobOpenNonce}
              labels={{
                translateAll: t.admin.translateAll,
                inProgress: t.admin.translationInProgress,
                failed: t.admin.translationFailed,
                timedOut: t.admin.translationTimedOut,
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
          }
        />
      </div>
      <UnsavedChangesDialog
        open={leaveGuard.open}
        title={t.admin.unsavedChangesTitle}
        body={t.admin.unsavedChangesBody}
        saveLabel={t.admin.unsavedChangesSave}
        discardLabel={t.admin.unsavedChangesDiscard}
        closeLabel={t.common.close}
        pending={copyPending}
        onSave={() => void saveAndLeave()}
        onDiscard={discardAndLeave}
        onDismiss={leaveGuard.dismiss}
      />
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
