"use client";

import { ChevronDown, Pencil, Plus, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ServiceResultPhotoFrame } from "@/components/media/ServiceResultPhotoFrame";
import { ServiceResultPhotosEditor } from "@/components/admin/ServiceResultPhotosEditor";
import { currentAdminWorkspaceId, subscribeSessionUser } from "@/lib/auth/currentWorkspace";
import { CurrencySelect } from "@/components/bookslot/CurrencySelect";
import { DEFAULT_SERVICE_CURRENCY, overrideOrNull, resolveDisplayCurrency } from "@/lib/bookslot/currency";
import { newBookingQuestion, sanitizeBookingQuestions } from "@/lib/bookslot/bookingQuestions";
import {
  combineBufferMinutes,
  combineDuration,
  combineDurationExact,
  splitDuration,
} from "@/lib/bookslot/formatDuration";
import type { BookingQuestionDto } from "@/lib/bookslot/types";
import { catalogDurationLabel, catalogPriceLabel } from "@/lib/bookslot/treatmentDisplay";
import {
  catalogPriceAmount,
  hourlyMinMax,
  isHourlyPricing,
  isOptionPricing,
  isValidHourlyRange,
  pricingFromAdminForm,
  resolveTreatmentPricing,
  type TreatmentPriceOption,
} from "@/lib/bookslot/treatmentPricing";
import { uiStrings } from "@/lib/i18n/ui-strings";
import { assertPortfolioUploadSize } from "@/lib/bookslot/uploadLimits";
import { pickLocalized } from "@/lib/bookslot/localized";
import { aboutToDisplayHtml, isAboutEmpty } from "@/lib/bookslot/richText";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { ApiRequestError, isAuthRedirectError } from "@/lib/api";
import {
  createTreatment,
  deleteTreatment,
  fetchAdminTreatments,
  replaceTreatment,
  registerTreatmentCategory,
  rewriteTreatmentCategory,
  uploadTreatmentPhoto,
  type TreatmentAdminDto,
} from "@/lib/bookslot/treatmentsAdminApi";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { useAdminTreatments } from "@/lib/bookslot/hooks/useAdminTreatments";
import { useAdminWorkspace } from "@/lib/bookslot/hooks/useAdminWorkspace";
import { fetchAdminWorkspace, patchAdminWorkspace, type RetranslatePolicy } from "@/lib/bookslot/workspaceAdminApi";
import {
  fetchWorkspaceSettings,
  patchWorkspaceSettings,
  shouldFetchWorkspaceSettings,
} from "@/lib/bookslot/workspaceSettingsApi";
import {
  DEFAULT_BOOKING_LEAD_WEEKS,
  bookingLeadWeekUnit,
  clampBookingLeadWeeks,
  daysFromBookingLeadWeeks,
  weeksFromBookingLeadDays,
} from "@/lib/bookslot/bookingLeadDays";
import { maxBookingDateLocal } from "@/lib/bookslot/minBookingDate";
import { BookingLeadWeeksStepper } from "@/components/admin/BookingLeadWeeksStepper";
import { ServiceCatalogLayoutSettings } from "@/components/admin/ServiceCatalogLayoutSettings";
import {
  DEFAULT_SERVICE_CATALOG_DETAIL_SIZE,
  DEFAULT_SERVICE_CATALOG_MIN_COUNT,
  MAX_SERVICE_CATALOG_MIN_COUNT,
  MIN_SERVICE_CATALOG_MIN_COUNT,
  resolvedServiceCatalogDetailSize,
  resolvedServiceCatalogMinCount,
  type ServiceCatalogDetailSize,
} from "@/lib/bookslot/serviceCatalogLayout";
import { shouldUseServiceCatalog } from "@/lib/bookslot/serviceCatalog";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { CopyTranslationsEditor, type LocaleCopyMaps } from "@/components/admin/OwnerCopyTranslationsEditor";
import { TranslationPolicyDialog } from "@/components/admin/TranslationPolicyDialog";
import { TranslateAllControl } from "@/components/admin/TranslateAllControl";
import { ServiceCategoryPicker } from "@/components/admin/ServiceCategoryPicker";
import { CheckboxField } from "@/components/ui/Checkbox";
import {
  adminTreatmentCategory,
  categoryEquals,
  mergeAdminCategoryLocale,
  treatmentsInAdminCategory,
  uniqueAdminCategories,
} from "@/lib/bookslot/serviceCatalog";
import {
  mergeResultPhotoPaths,
  photosFromSavedPaths,
  queuedPhotoFromFile,
  revokeQueuedPreviews,
  samePhotoOrder,
  type ResultPhotoItem,
} from "@/lib/bookslot/serviceResultPhotos";
import {
  interpolateFormatHint,
  serviceResultPhotoFormatTokens,
} from "@/lib/bookslot/mediaFormatSuggestions";
import {
  alignResultPhotoLayouts,
  resultPhotoLayoutsForItems,
  resultPhotoLayoutsForSavedItems,
  type ServiceResultPhotoLayout,
} from "@/lib/bookslot/serviceResultPhotoLayout";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  price: "",
  currency: DEFAULT_SERVICE_CURRENCY,
  hours: "0",
  minutes: "45",
  bufferHours: "0",
  bufferMinutes: "0",
  askQuestions: false,
  pricingMode: "FIXED" as "FIXED" | "HOURLY" | "OPTIONS",
  pricingPrompt: "",
  minHours: "1",
  minMinutes: "0",
  maxHours: "4",
  maxMinutes: "0",
  published: true,
};

function hourlyMinuteOption(minutes: number): "0" | "30" {
  return minutes >= 30 ? "30" : "0";
}

type PricingOptionRow = {
  id: string;
  label: string;
  price: string;
  hours: string;
  minutes: string;
};

function newPricingOptionRow(): PricingOptionRow {
  return {
    id: "opt_" + crypto.randomUUID().replace(/-/g, "").slice(0, 10),
    label: "",
    price: "",
    hours: "1",
    minutes: "0",
  };
}

function pricingOptionNumberedLabel(baseLabel: string, index: number): string {
  return `${baseLabel} ${index + 1}`;
}

export default function AdminServicesPage() {
  const workspaceId = useSyncExternalStore(subscribeSessionUser, currentAdminWorkspaceId, () => "");
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const heading = adminNav(locale).find((item) => item.href === "/admin/services")?.label ?? t.admin.services;
  const treatmentsQuery = useAdminTreatments(workspaceId);
  const workspaceQuery = useAdminWorkspace(workspaceId);
  const [items, setItems] = useState<TreatmentAdminDto[]>(() => treatmentsQuery.data ?? []);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState<TreatmentAdminDto | null>(null);
  const copyMapsRef = useRef<{
    titlesByLocale: Record<string, string>;
    descriptionsByLocale: Record<string, string>;
    categoriesByLocale: Record<string, string>;
    maps: LocaleCopyMaps;
    manualLocalesByField?: Record<string, string[]>;
  } | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [bookingQuestions, setBookingQuestions] = useState<BookingQuestionDto[]>([]);
  const [pricingOptions, setPricingOptions] = useState<PricingOptionRow[]>(() => [
    newPricingOptionRow(),
    newPricingOptionRow(),
  ]);
  const [workspaceCurrency, setWorkspaceCurrency] = useState(DEFAULT_SERVICE_CURRENCY);
  const [catalogEnabled, setCatalogEnabled] = useState(true);
  const [catalogMinCount, setCatalogMinCount] = useState(DEFAULT_SERVICE_CATALOG_MIN_COUNT);
  const [catalogMinDraft, setCatalogMinDraft] = useState(String(DEFAULT_SERVICE_CATALOG_MIN_COUNT));
  const [catalogDetailSize, setCatalogDetailSize] = useState<ServiceCatalogDetailSize>(DEFAULT_SERVICE_CATALOG_DETAIL_SIZE);
  const resultPhotosFormatSuggested = useMemo(
    () =>
      interpolateFormatHint(t.admin.resultPhotosFormatSuggested, serviceResultPhotoFormatTokens(catalogDetailSize)),
    [catalogDetailSize, t.admin.resultPhotosFormatSuggested],
  );
  const [catalogLayoutPending, setCatalogLayoutPending] = useState(false);
  const [catalogLayoutSaved, setCatalogLayoutSaved] = useState(false);
  const [leadWeeks, setLeadWeeks] = useState(DEFAULT_BOOKING_LEAD_WEEKS);
  const [leadWeeksPending, setLeadWeeksPending] = useState(false);
  const [leadWeeksSaved, setLeadWeeksSaved] = useState(false);
  const [leadUntilDate, setLeadUntilDate] = useState("");
  const leadSaveGen = useRef(0);
  const [editorPhotos, setEditorPhotos] = useState<ResultPhotoItem[]>([]);
  const [editorLayouts, setEditorLayouts] = useState<ServiceResultPhotoLayout[]>([]);
  const editorPhotosRef = useRef(editorPhotos);
  editorPhotosRef.current = editorPhotos;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteGroupName, setDeleteGroupName] = useState<string | null>(null);
  const [groupPending, setGroupPending] = useState(false);
  const [groupCatalog, setGroupCatalog] = useState<string[]>([]);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [heldSave, setHeldSave] = useState<TreatmentAdminDto | (Omit<TreatmentAdminDto, "id"> & { id?: string }) | null>(
    null,
  );
  const [heldSaveKeepEditor, setHeldSaveKeepEditor] = useState(false);
  const [heldRewrite, setHeldRewrite] = useState<{ from: string; to: string } | null>(null);
  const [photosFocus, setPhotosFocus] = useState(false);
  const photosHashHandled = useRef(false);
  const titleInputRef = useRef<HTMLInputElement>(null);
  const [composerOpen, setComposerOpen] = useState(false);

  const reload = useCallback(() => {
    return Promise.all([fetchAdminTreatments(workspaceId), fetchAdminWorkspace(workspaceId)])
      .then(([treatments, w]) => {
        setItems(treatments);
        setGroupCatalog(w.serviceGroupNamesByLocale?.[locale] ?? []);
      })
      .catch((e: Error) => {
        if (isAuthRedirectError(e)) return;
        setError(e.message);
      });
  }, [workspaceId, locale]);

  useLayoutEffect(() => {
    if (treatmentsQuery.data) setItems(treatmentsQuery.data);
  }, [treatmentsQuery.data]);

  useLayoutEffect(() => {
    const w = workspaceQuery.data;
    if (!w) return;
    const code = resolveDisplayCurrency(w.defaultCurrency);
    setWorkspaceCurrency(code);
    setForm((f) => (f.title || f.price ? f : { ...f, currency: code }));
    const minCount = resolvedServiceCatalogMinCount(w.serviceCatalogMinCount);
    setCatalogEnabled(w.serviceCatalogEnabled !== false);
    setCatalogMinCount(minCount);
    setCatalogMinDraft(String(minCount));
    setCatalogDetailSize(resolvedServiceCatalogDetailSize(w.serviceCatalogDetailSize));
    setGroupCatalog(w.serviceGroupNamesByLocale?.[locale] ?? []);
  }, [workspaceQuery.data, locale]);

  useEffect(() => {
    if (!shouldFetchWorkspaceSettings(workspaceId)) return;
    void fetchWorkspaceSettings(workspaceId)
      .then((settings) => {
        setLeadWeeks(weeksFromBookingLeadDays(settings.bookingLeadDays));
        setError(null);
      })
      .catch((e: Error) => {
        if (isAuthRedirectError(e)) return;
        setError(e.message);
      });
  }, [workspaceId]);

  async function saveCatalogLayout(
    patch: Partial<{
      serviceCatalogEnabled: boolean;
      serviceCatalogMinCount: number;
      serviceCatalogDetailSize: ServiceCatalogDetailSize;
    }>,
  ) {
    setCatalogLayoutPending(true);
    setCatalogLayoutSaved(false);
    try {
      const w = await patchAdminWorkspace(workspaceId, patch);
      const minCount = resolvedServiceCatalogMinCount(w.serviceCatalogMinCount);
      setCatalogEnabled(w.serviceCatalogEnabled !== false);
      setCatalogMinCount(minCount);
      setCatalogMinDraft(String(minCount));
      setCatalogDetailSize(resolvedServiceCatalogDetailSize(w.serviceCatalogDetailSize));
      setCatalogLayoutSaved(true);
      window.setTimeout(() => setCatalogLayoutSaved(false), 2000);
    } catch (e: unknown) {
      if (isAuthRedirectError(e)) return;
      setError(e instanceof Error ? e.message : "save_failed");
    } finally {
      setCatalogLayoutPending(false);
    }
  }

  function commitCatalogMinCount(raw = catalogMinDraft) {
    const parsed = Number.parseInt(raw, 10);
    const next = resolvedServiceCatalogMinCount(Number.isFinite(parsed) ? parsed : catalogMinCount);
    setCatalogMinDraft(String(next));
    if (next === catalogMinCount) return;
    setCatalogMinCount(next);
    void saveCatalogLayout({ serviceCatalogMinCount: next });
  }

  async function saveLeadWeeks(weeks: number) {
    const gen = ++leadSaveGen.current;
    setLeadWeeksPending(true);
    setLeadWeeksSaved(false);
    try {
      const saved = await patchWorkspaceSettings(workspaceId, {
        bookingLeadDays: daysFromBookingLeadWeeks(weeks),
      });
      if (gen !== leadSaveGen.current) return;
      setLeadWeeks(weeksFromBookingLeadDays(saved.bookingLeadDays));
      setLeadWeeksSaved(true);
      window.setTimeout(() => {
        if (gen === leadSaveGen.current) setLeadWeeksSaved(false);
      }, 2000);
    } catch (e: unknown) {
      if (isAuthRedirectError(e)) return;
      if (gen === leadSaveGen.current) {
        setError(e instanceof Error ? e.message : "save_failed");
      }
    } finally {
      if (gen === leadSaveGen.current) setLeadWeeksPending(false);
    }
  }

  function changeLeadWeeks(next: number) {
    const weeks = clampBookingLeadWeeks(next);
    if (weeks === leadWeeks) return;
    setLeadWeeks(weeks);
    void saveLeadWeeks(weeks);
  }

  useEffect(() => {
    const iso = maxBookingDateLocal(daysFromBookingLeadWeeks(leadWeeks));
    setLeadUntilDate(
      new Date(`${iso}T12:00:00`).toLocaleDateString(intlLocale(locale), {
        day: "numeric",
        month: "long",
      }),
    );
  }, [leadWeeks, locale]);

  useEffect(() => {
    if (photosHashHandled.current) return;
    if (typeof window === "undefined") return;
    if (window.location.hash !== "#service-photos") return;
    if (items.length === 0) return;
    photosHashHandled.current = true;
    loadItemIntoEditor(items[0]);
    setComposerOpen(true);
    setPhotosFocus(true);
    const scrollTimer = window.setTimeout(() => {
      document.getElementById("service-photos")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
    const clearTimer = window.setTimeout(() => setPhotosFocus(false), 2800);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [items, locale, workspaceCurrency]);

  function loadItemIntoEditor(item: TreatmentAdminDto) {
    const pricing = resolveTreatmentPricing(item);
    const split = splitDuration(pricing.durationMinutes ?? item.durationMinutes);
    const { min, max } = hourlyMinMax(pricing);
    const minSplit = splitDuration(min);
    const maxSplit = splitDuration(max);
    const hourly = isHourlyPricing(pricing);
    const optionsMode = isOptionPricing(pricing);
    const buffer = splitDuration(item.bufferMinutes ?? 0);
    const questions = item.bookingQuestions ?? [];
    setEditing(item);
    setBookingQuestions(questions);
    setPricingOptions(
      optionsMode && pricing.options?.length
        ? pricing.options.map((option) => {
            const splitOpt = splitDuration(option.durationMinutes);
            return {
              id: option.id,
              label: pickLocalized(option.labelByLocale, locale),
              price: String(option.priceMinorUnits / 100),
              hours: String(splitOpt.hours),
              minutes: String(splitOpt.minutes),
            };
          })
        : [newPricingOptionRow(), newPricingOptionRow()],
    );
    setForm({
      title: pickLocalized(item.titlesByLocale, locale),
      description: pickLocalized(item.descriptionsByLocale, locale),
      category: adminTreatmentCategory(item, locale),
      price: String(catalogPriceAmount(pricing) / 100),
      currency: resolveDisplayCurrency(workspaceCurrency, item.currency),
      hours: String(hourly ? minSplit.hours : split.hours),
      minutes: String(hourly ? hourlyMinuteOption(minSplit.minutes) : split.minutes),
      bufferHours: String(buffer.hours),
      bufferMinutes: String(buffer.minutes),
      askQuestions: questions.length > 0,
      pricingMode: hourly ? "HOURLY" : optionsMode ? "OPTIONS" : "FIXED",
      pricingPrompt: optionsMode ? pickLocalized(pricing.promptByLocale, locale) : "",
      minHours: String(minSplit.hours),
      minMinutes: hourlyMinuteOption(minSplit.minutes),
      maxHours: String(maxSplit.hours),
      maxMinutes: hourlyMinuteOption(maxSplit.minutes),
      published: item.published,
    });
    replaceEditorPhotos(photosFromSavedPaths(item.resultAssetPaths ?? []));
    setEditorLayouts(alignResultPhotoLayouts(item.resultAssetPaths?.length ?? 0, item.resultAssetLayouts));
    setError(null);
  }

  function focusServiceEditor() {
    window.setTimeout(() => {
      document.getElementById("service-editor")?.scrollIntoView({ behavior: "smooth", block: "start" });
      titleInputRef.current?.focus();
    }, 50);
  }

  function startEdit(item: TreatmentAdminDto) {
    loadItemIntoEditor(item);
    setComposerOpen(true);
    focusServiceEditor();
  }

  function startAddService() {
    if (editing) resetEditor();
    setComposerOpen(true);
    focusServiceEditor();
  }

  function resetEditor() {
    const lastCategory = form.category;
    copyMapsRef.current = null;
    setEditing(null);
    setBookingQuestions([]);
    setPricingOptions([newPricingOptionRow(), newPricingOptionRow()]);
    setForm({ ...EMPTY_FORM, currency: workspaceCurrency, category: lastCategory });
    replaceEditorPhotos([]);
    setEditorLayouts([]);
    setComposerOpen(false);
  }

  function replaceEditorPhotos(next: ResultPhotoItem[]) {
    const keep = new Set(next.map((item) => item.id));
    for (const item of editorPhotosRef.current) {
      if (item.kind === "queued" && !keep.has(item.id)) {
        URL.revokeObjectURL(item.previewUrl);
      }
    }
    setEditorPhotos(next);
  }

  async function persistPhotos(id: string, files: File[], existingPaths: string[]) {
    const uploaded: string[] = [];
    let latest: TreatmentAdminDto | null = null;
    let current = existingPaths;
    for (const file of files) {
      assertPortfolioUploadSize(file, t.admin.photoTooLarge);
      const before = new Set(current);
      latest = await uploadTreatmentPhoto(id, file);
      current = latest.resultAssetPaths ?? current;
      const added = current.find((path) => !before.has(path));
      if (added) uploaded.push(added);
    }
    return { latest, uploaded };
  }

  function rememberCopyDraft(payload: {
    maps: LocaleCopyMaps;
    sourceLocale: string;
    manualLocalesByField: Record<string, string[]>;
  }) {
    copyMapsRef.current = {
      titlesByLocale: payload.maps.titlesByLocale ?? {},
      descriptionsByLocale: payload.maps.descriptionsByLocale ?? {},
      categoriesByLocale: payload.maps.categoriesByLocale ?? {},
      maps: payload.maps,
      manualLocalesByField: payload.manualLocalesByField,
    };
  }

  function treatmentCopyPayload(
    existing: TreatmentAdminDto | null,
    maps?: {
      titlesByLocale: Record<string, string>;
      descriptionsByLocale: Record<string, string>;
      categoriesByLocale: Record<string, string>;
      manualLocalesByField?: Record<string, string[]>;
    },
  ) {
    const name = form.title.trim();
    const about = form.description.trim();
    const category = form.category.trim();
    const categoriesByLocale = mergeAdminCategoryLocale(
      maps?.categoriesByLocale ?? existing?.categoriesByLocale,
      locale,
      category,
    );
    return {
      titlesByLocale: { ...(maps?.titlesByLocale ?? existing?.titlesByLocale ?? {}), [locale]: name },
      descriptionsByLocale: { ...(maps?.descriptionsByLocale ?? existing?.descriptionsByLocale ?? {}), [locale]: about },
      categoriesByLocale,
      sourceLocale: locale,
      manualLocalesByField: maps?.manualLocalesByField ?? existing?.manualLocalesByField,
    };
  }

  function questionsFromTranslationMaps(maps: Record<string, Record<string, string>>): BookingQuestionDto[] {
    return bookingQuestions.map((question) => ({
      id: question.id,
      required: question.required,
      promptByLocale: { ...question.promptByLocale, ...(maps[`bookingQuestion.${question.id}`] ?? {}) },
    }));
  }

  function bufferAndQuestionsPayload(questions = bookingQuestions) {
    return {
      bufferMinutes: combineBufferMinutes(Number(form.bufferHours), Number(form.bufferMinutes)),
      bookingQuestions: form.askQuestions ? sanitizeBookingQuestions(questions, locale) : [],
    };
  }

  function translationError(err: unknown): boolean {
    if (isAuthRedirectError(err)) return false;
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

  async function persistTreatment(
    body: TreatmentAdminDto | (Omit<TreatmentAdminDto, "id"> & { id?: string }),
    photos: ResultPhotoItem[],
    layouts: ServiceResultPhotoLayout[],
  ) {
    const remaining = photos.filter((item) => item.kind === "saved").map((item) => item.path);
    const files = photos.filter((item) => item.kind === "queued").map((item) => item.file);
    const layoutPayload = resultPhotoLayoutsForItems(photos, layouts);
    const withPhotos = {
      ...body,
      resultAssetPaths: remaining,
      resultAssetLayouts: resultPhotoLayoutsForSavedItems(photos, layouts),
      coverAssetPath: remaining[0] ?? "",
    };
    let saved =
      "id" in withPhotos && withPhotos.id
        ? await replaceTreatment(withPhotos as TreatmentAdminDto)
        : await createTreatment(withPhotos);
    if (!files.length) return saved;
    const { latest, uploaded } = await persistPhotos(saved.id, files, saved.resultAssetPaths ?? []);
    saved = latest ?? saved;
    const ordered = mergeResultPhotoPaths(photos, uploaded);
    if (
      !samePhotoOrder(ordered, saved.resultAssetPaths ?? []) ||
      (ordered[0] ?? "") !== (saved.coverAssetPath ?? "")
    ) {
      saved = await replaceTreatment({
        ...saved,
        resultAssetPaths: ordered,
        resultAssetLayouts: layoutPayload,
        coverAssetPath: ordered[0] ?? "",
      });
    }
    return saved;
  }

  async function persistCropLayouts(nextLayouts: ServiceResultPhotoLayout[]) {
    setEditorLayouts(nextLayouts);
    if (!editing) return;
    setError(null);
    const photos = editorPhotosRef.current;
    const paths = photos.filter((item) => item.kind === "saved").map((item) => item.path);
    if (!paths.length) return;
    const layoutPayload = resultPhotoLayoutsForSavedItems(photos, nextLayouts);
    try {
      const saved = await replaceTreatment({
        ...editing,
        resultAssetPaths: paths,
        resultAssetLayouts: layoutPayload,
        coverAssetPath: paths[0] ?? "",
      });
      const layouts = alignResultPhotoLayouts(photos.length, nextLayouts);
      setEditing({ ...saved, resultAssetLayouts: resultPhotoLayoutsForSavedItems(photos, layouts) });
      setEditorLayouts(layouts);
      setItems((prev) =>
        prev.map((item) =>
          item.id === saved.id
            ? { ...saved, resultAssetLayouts: resultPhotoLayoutsForSavedItems(photos, layouts) }
            : item,
        ),
      );
    } catch (err) {
      if (isAuthRedirectError(err)) return;
      setError(err instanceof Error ? err.message : "save_failed");
    }
  }

  function optionsFromRows(sourceLocale: string): TreatmentPriceOption[] {
    const out: TreatmentPriceOption[] = [];
    const optionLabelBase = t.admin.pricingOptionLabel;
    for (let index = 0; index < pricingOptions.length; index++) {
      const row = pricingOptions[index]!;
      const label =
        row.label.trim().slice(0, 80) || pricingOptionNumberedLabel(optionLabelBase, index);
      const priceMinor = Math.round(parseFloat(row.price.replace(",", ".")) * 100);
      const durationMinutes = combineDuration(Number(row.hours), Number(row.minutes));
      if (!label || !Number.isFinite(priceMinor) || priceMinor <= 0 || durationMinutes < 15) continue;
      const existing = editing?.pricing?.options?.find((option) => option.id === row.id);
      const translated = copyMapsRef.current?.maps[`pricingOption.${row.id}`] ?? {};
      out.push({
        id: row.id,
        labelByLocale: { ...(existing?.labelByLocale ?? {}), ...translated, [sourceLocale]: label },
        priceMinorUnits: priceMinor,
        durationMinutes,
      });
    }
    return out;
  }

  function pricingFieldsFromForm(priceMinor: number) {
    const durationMinutes = combineDuration(Number(form.hours), Number(form.minutes));
    const minDurationMinutes = combineDurationExact(Number(form.minHours), Number(form.minMinutes));
    const maxDurationMinutes = combineDurationExact(Number(form.maxHours), Number(form.maxMinutes));
    const options = form.pricingMode === "OPTIONS" ? optionsFromRows(locale) : undefined;
    const promptByLocale =
      form.pricingMode === "OPTIONS"
        ? {
            ...(editing?.pricing?.promptByLocale ?? {}),
            ...(copyMapsRef.current?.maps.pricingPrompt ?? {}),
            [locale]: form.pricingPrompt.trim().slice(0, 200),
          }
        : undefined;
    const pricing = pricingFromAdminForm({
      mode: form.pricingMode,
      amountMinorUnits: priceMinor,
      durationMinutes,
      minDurationMinutes,
      maxDurationMinutes,
      promptByLocale,
      options,
    });
    return {
      pricing,
      priceMinorUnits: pricing.amountMinorUnits,
      durationMinutes:
        form.pricingMode === "HOURLY"
          ? minDurationMinutes
          : form.pricingMode === "OPTIONS"
            ? (pricing.durationMinutes ?? durationMinutes)
            : durationMinutes,
    };
  }

  function setPricingMode(mode: "FIXED" | "HOURLY" | "OPTIONS") {
    setForm((f) => {
      if (f.pricingMode === mode) return f;
      if (mode === "OPTIONS") {
        setPricingOptions((rows) => (rows.length >= 2 ? rows : [newPricingOptionRow(), newPricingOptionRow()]));
        return { ...f, pricingMode: "OPTIONS", pricingPrompt: f.pricingPrompt };
      }
      if (mode === "HOURLY") {
        const duration = combineDuration(Number(f.hours), Number(f.minutes));
        const min = Math.max(30, Math.ceil(duration / 30) * 30);
        const max = Math.max(min, 240);
        const minSplit = splitDuration(min);
        const maxSplit = splitDuration(max);
        return {
          ...f,
          pricingMode: "HOURLY",
          minHours: String(minSplit.hours),
          minMinutes: hourlyMinuteOption(minSplit.minutes),
          maxHours: String(maxSplit.hours),
          maxMinutes: hourlyMinuteOption(maxSplit.minutes),
        };
      }
      const min = combineDuration(Number(f.minHours), Number(f.minMinutes));
      const split = splitDuration(min);
      return {
        ...f,
        pricingMode: "FIXED",
        hours: String(split.hours),
        minutes: String(split.minutes),
      };
    });
  }

  function hourlyRangeError(): string | null {
    if (form.pricingMode !== "HOURLY") return null;
    const min = combineDurationExact(Number(form.minHours), Number(form.minMinutes));
    const max = combineDurationExact(Number(form.maxHours), Number(form.maxMinutes));
    if (!isValidHourlyRange(min, max)) return uiStrings(locale).errDurationInvalid;
    return null;
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    if (form.pricingMode === "OPTIONS") {
      if (!form.pricingPrompt.trim() || optionsFromRows(locale).length < 2) {
        setError("invalid_price");
        setPending(false);
        return;
      }
    }
    const priceMinor =
      form.pricingMode === "OPTIONS"
        ? optionsFromRows(locale)[0]?.priceMinorUnits ?? 0
        : Math.round(parseFloat(form.price.replace(",", ".")) * 100);
    if (!Number.isFinite(priceMinor) || priceMinor <= 0) {
      setError("invalid_price");
      setPending(false);
      return;
    }
    const rangeError = hourlyRangeError();
    if (rangeError) {
      setError(rangeError);
      setPending(false);
      return;
    }
    const pricingFields = pricingFieldsFromForm(priceMinor);
    const draft = copyMapsRef.current;
    const mergedQuestions = draft ? questionsFromTranslationMaps(draft.maps) : bookingQuestions;
    const copy = treatmentCopyPayload(editing, draft ?? undefined);
    const remainingPhotos = editorPhotos.filter((item) => item.kind === "saved").map((item) => item.path);
    const timing = bufferAndQuestionsPayload(mergedQuestions);
    const body = editing
      ? {
          ...editing,
          ...copy,
          ...timing,
          ...pricingFields,
          currency: overrideOrNull(form.currency, workspaceCurrency),
          published: form.published,
          resultAssetPaths: remainingPhotos,
          resultAssetLayouts: resultPhotoLayoutsForSavedItems(editorPhotos, editorLayouts),
          coverAssetPath: remainingPhotos[0] ?? "",
        }
      : {
          workspaceId,
          ...copy,
          ...timing,
          ...pricingFields,
          currency: overrideOrNull(form.currency, workspaceCurrency),
          resultAssetPaths: [] as string[],
          resultAssetLayouts: [] as ServiceResultPhotoLayout[],
          sortIndex: items.length + 1,
          published: form.published,
        };
    try {
      const saved = await persistTreatment(body, editorPhotos, editorLayouts);
      resetEditor();
      await reload();
    } catch (err) {
      if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED") {
        setHeldSave(body);
        setHeldSaveKeepEditor(false);
        setHeldRewrite(null);
        setPolicyOpen(true);
      } else {
        translationError(err);
      }
    } finally {
      setPending(false);
    }
  }

  async function retryWithPolicy(policy: RetranslatePolicy, remember: boolean) {
    setPending(true);
    setError(null);
    try {
      if (heldSave) {
        const saved = await persistTreatment(
          {
            ...heldSave,
            retranslatePolicy: policy,
            rememberRetranslatePolicy: remember,
            forceTranslate: true,
          },
          editorPhotos,
          editorLayouts,
        );
        if (heldSaveKeepEditor) {
          setEditing(saved);
          setBookingQuestions(saved.bookingQuestions ?? []);
          setForm((current) => ({
            ...current,
            askQuestions: (saved.bookingQuestions?.length ?? 0) > 0,
          }));
          replaceEditorPhotos(photosFromSavedPaths(saved.resultAssetPaths ?? []));
          setEditorLayouts(alignResultPhotoLayouts(saved.resultAssetPaths?.length ?? 0, saved.resultAssetLayouts));
        } else {
          resetEditor();
        }
        await reload();
      } else if (heldRewrite) {
        const nextItems = await rewriteTreatmentCategory(workspaceId, heldRewrite.from, heldRewrite.to, {
          sourceLocale: locale,
          retranslatePolicy: policy,
          rememberRetranslatePolicy: remember,
          forceTranslate: true,
        });
        setItems(nextItems);
        await refreshGroupCatalog();
        if (categoryEquals(form.category, heldRewrite.from)) {
          setForm((current) => ({ ...current, category: heldRewrite.to }));
        }
        setDeleteGroupName(null);
      }
      setPolicyOpen(false);
      setHeldSave(null);
      setHeldSaveKeepEditor(false);
      setHeldRewrite(null);
    } catch (err) {
      translationError(err);
    } finally {
      setPending(false);
    }
  }

  function requestDelete(id: string) {
    setDeleteId(id);
  }

  async function confirmDelete() {
    if (!deleteId) return;
    setError(null);
    setDeletePending(true);
    try {
      await deleteTreatment(deleteId);
      if (editing?.id === deleteId) resetEditor();
      setDeleteId(null);
      await reload();
    } catch (err) {
      if (isAuthRedirectError(err)) return;
      setError(err instanceof Error ? err.message : "delete_failed");
    } finally {
      setDeletePending(false);
    }
  }

  async function refreshGroupCatalog() {
    const w = await fetchAdminWorkspace(workspaceId);
    setGroupCatalog(w.serviceGroupNamesByLocale?.[locale] ?? []);
  }

  async function ensureGroupRegistered(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const known = uniqueAdminCategories(items, locale, groupCatalog);
    if (known.some((item) => categoryEquals(item, trimmed))) return;
    const next = await registerTreatmentCategory(workspaceId, trimmed, locale);
    setGroupCatalog(next);
  }

  async function renameGroup(from: string, to: string) {
    const next = to.trim();
    if (!next || categoryEquals(from, next)) return;
    setError(null);
    setGroupPending(true);
    try {
      const nextItems = await rewriteTreatmentCategory(workspaceId, from, next, { sourceLocale: locale });
      setItems(nextItems);
      await refreshGroupCatalog();
      if (categoryEquals(form.category, from)) {
        setForm((current) => ({ ...current, category: next }));
      }
    } catch (err) {
      if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED") {
        setHeldRewrite({ from, to: next });
        setHeldSave(null);
        setHeldSaveKeepEditor(false);
        setPolicyOpen(true);
      } else {
        translationError(err);
      }
    } finally {
      setGroupPending(false);
    }
  }

  async function confirmDeleteGroup() {
    if (!deleteGroupName) return;
    const name = deleteGroupName;
    setError(null);
    setGroupPending(true);
    try {
      setItems(await rewriteTreatmentCategory(workspaceId, name, "", { sourceLocale: locale }));
      await refreshGroupCatalog();
      if (categoryEquals(form.category, name)) {
        setForm((current) => ({ ...current, category: "" }));
      }
      setDeleteGroupName(null);
    } catch (err) {
      if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED") {
        setHeldRewrite({ from: name, to: "" });
        setHeldSave(null);
        setHeldSaveKeepEditor(false);
        setDeleteGroupName(null);
        setPolicyOpen(true);
      } else {
        translationError(err);
      }
    } finally {
      setGroupPending(false);
    }
  }

  function queueFiles(files: File[]) {
    setError(null);
    setEditorPhotos((prev) => [...prev, ...files.map(queuedPhotoFromFile)]);
  }

  const categoryOptions = useMemo(
    () => uniqueAdminCategories(items, locale, groupCatalog),
    [items, locale, groupCatalog],
  );

  const publishedOnSite = useMemo(() => items.filter((item) => item.published), [items]);
  const catalogActiveOnSite = useMemo(
    () =>
      shouldUseServiceCatalog(
        publishedOnSite,
        { enabled: catalogEnabled, minCount: catalogMinCount },
        locale,
      ),
    [publishedOnSite, catalogEnabled, catalogMinCount, locale],
  );

  useEffect(() => () => revokeQueuedPreviews(editorPhotosRef.current), []);

  return (
    <div className="admin-services-page mx-auto max-w-5xl space-y-10 pb-16">
      <header className="space-y-2">
        <h1 className="section-title hidden md:block">{heading}</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{t.admin.servicesHint}</p>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
      </header>

      <section className="glass-panel rounded-3xl p-6 md:p-8" aria-labelledby="booking-lead-heading">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-1">
            <h2 id="booking-lead-heading" className="text-base font-semibold tracking-tight">
              {t.admin.bookingLeadDays}
            </h2>
            <p className="text-sm text-muted-foreground">
              {leadUntilDate
                ? t.admin.bookingLeadWeeksUntil.replace("{date}", leadUntilDate)
                : t.admin.bookingLeadDaysHint}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {leadWeeksPending ? t.account.saving : leadWeeksSaved ? t.admin.saved : null}
            </p>
            <BookingLeadWeeksStepper
              value={leadWeeks}
              label={t.admin.bookingLeadDays}
              decreaseLabel={t.admin.bookingLeadWeeksDecrease}
              increaseLabel={t.admin.bookingLeadWeeksIncrease}
              unit={bookingLeadWeekUnit(leadWeeks, intlLocale(locale), {
                one: t.admin.bookingLeadWeekUnitOne,
                few: t.admin.bookingLeadWeekUnitFew,
                other: t.admin.bookingLeadWeekUnitOther,
              })}
              onChange={changeLeadWeeks}
            />
          </div>
        </div>
      </section>

      <ServiceCatalogLayoutSettings
        statusLabel={
          catalogActiveOnSite
            ? t.admin.serviceCatalogStatusList.replace("{count}", String(publishedOnSite.length))
            : t.admin.serviceCatalogStatusCards
        }
        pending={catalogLayoutPending}
        saved={catalogLayoutSaved}
        enabled={catalogEnabled}
        onEnabledChange={(next) => {
          setCatalogEnabled(next);
          void saveCatalogLayout({ serviceCatalogEnabled: next });
        }}
        minDraft={catalogMinDraft}
        onMinDraftChange={setCatalogMinDraft}
        onMinCommit={commitCatalogMinCount}
        minMin={MIN_SERVICE_CATALOG_MIN_COUNT}
        minMax={MAX_SERVICE_CATALOG_MIN_COUNT}
        detailSize={catalogDetailSize}
        onDetailSizeChange={(next) => {
          if (next === catalogDetailSize) return;
          setCatalogDetailSize(next);
          void saveCatalogLayout({ serviceCatalogDetailSize: next });
        }}
        copy={{
          layoutTitle: t.admin.serviceCatalogLayoutTitle,
          layoutHint: t.admin.serviceCatalogLayoutHint,
          enabled: t.admin.serviceCatalogEnabled,
          enabledHint: t.admin.serviceCatalogEnabledHint,
          minCount: t.admin.serviceCatalogMinCount,
          minCountSuffix: t.admin.serviceCatalogMinCountSuffix,
          minCountHint: t.admin.serviceCatalogMinCountHint,
          minCountDecrease: t.admin.serviceCatalogMinCountDecrease,
          minCountIncrease: t.admin.serviceCatalogMinCountIncrease,
          detailSize: t.admin.serviceCatalogDetailSize,
          detailSizeHint: t.admin.serviceCatalogDetailSizeHint,
          detailSizeCompact: t.admin.serviceCatalogDetailSizeCompact,
          detailSizeStandard: t.admin.serviceCatalogDetailSizeStandard,
          detailSizeSpacious: t.admin.serviceCatalogDetailSizeSpacious,
          detailSizeCompactHint: t.admin.serviceCatalogDetailSizeCompactHint,
          detailSizeStandardHint: t.admin.serviceCatalogDetailSizeStandardHint,
          detailSizeSpaciousHint: t.admin.serviceCatalogDetailSizeSpaciousHint,
          saving: t.account.saving,
          saved: t.admin.saved,
        }}
      />

      <section aria-labelledby="service-catalog-heading" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="service-catalog-heading" className="text-xl font-semibold tracking-tight">
            {heading}
          </h2>
          <button type="button" className="btn-primary min-h-11 gap-2" onClick={startAddService}>
            <Plus className="size-4" strokeWidth={2} aria-hidden />
            {t.admin.addService}
          </button>
        </div>

        {items.length === 0 ? (
          <div className="glass-panel rounded-3xl px-8 py-16 text-center">
            <p className="text-base text-muted-foreground">{t.admin.noServices}</p>
            <button type="button" className="btn-primary mx-auto mt-6 min-h-11 gap-2" onClick={startAddService}>
              <Plus className="size-4" strokeWidth={2} aria-hidden />
              {t.admin.addService}
            </button>
          </div>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2">
            {items.map((item) => {
              const cover =
                item.coverAssetPath || (item.resultAssetPaths?.length ? item.resultAssetPaths[0] : "");
              const coverIndex = item.resultAssetPaths?.indexOf(cover) ?? 0;
              const pricing = resolveTreatmentPricing(item);
              const priceLabel = catalogPriceLabel(
                pricing,
                resolveDisplayCurrency(workspaceCurrency, item.currency),
                intlLocale(locale),
                uiStrings(locale).perHourSuffix,
              );
              const durationLabel = catalogDurationLabel(pricing, locale);
              const category = adminTreatmentCategory(item, locale);
              const description = pickLocalized(item.descriptionsByLocale, locale);
              const active = editing?.id === item.id;
              return (
                <li
                  key={item.id}
                  className={`admin-services-card glass-panel overflow-hidden rounded-3xl ${active ? "is-active" : ""}`}
                >
                  <div className="flex gap-5 p-5">
                    <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-[var(--field-fill)]">
                      {cover ? (
                        <ServiceResultPhotoFrame
                          src={cover}
                          layout={coverIndex >= 0 ? item.resultAssetLayouts?.[coverIndex] : undefined}
                          alt=""
                          sizes="96px"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 space-y-2">
                          <p className="truncate text-lg font-semibold tracking-tight">
                            {pickLocalized(item.titlesByLocale, locale)}
                          </p>
                          <div className="flex flex-wrap items-center gap-2">
                            {category ? <span className="pill-accent">{category}</span> : null}
                            {!item.published ? (
                              <span className="rounded-full bg-[var(--field-fill)] px-2.5 py-0.5 text-[11px] text-muted-foreground">
                                {t.admin.hidden}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center">
                          <button
                            type="button"
                            className="btn-ghost grid size-11 place-items-center"
                            aria-label={t.admin.editService}
                            onClick={() => startEdit(item)}
                          >
                            <Pencil className="size-4" strokeWidth={1.75} />
                          </button>
                          <button
                            type="button"
                            className="btn-ghost grid size-11 place-items-center text-red-600"
                            aria-label={t.admin.delete}
                            onClick={() => requestDelete(item.id)}
                          >
                            <Trash2 className="size-4" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                      {isAboutEmpty(description) ? null : (
                        <div
                          className="salon-service-copy mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground"
                          dangerouslySetInnerHTML={{
                            __html: aboutToDisplayHtml(description),
                          }}
                        />
                      )}
                      <p className="mt-3 text-base font-medium tabular-nums tracking-tight">
                        {priceLabel}
                        <span className="font-normal text-muted-foreground"> · {durationLabel}</span>
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {composerOpen ? (
        <div
          id="service-editor"
          className="admin-services-editor admin-services-editor-layout glass-panel scroll-mt-24 rounded-3xl p-6 md:p-8"
        >
          <div className="flex shrink-0 flex-wrap items-start justify-between gap-3">
            <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
              {editing ? form.title.trim() || t.admin.saveService : t.admin.addService}
            </h2>
            <button
              type="button"
              className="btn-ghost grid size-11 shrink-0 place-items-center"
              aria-label={t.common.cancel}
              onClick={resetEditor}
            >
              <X className="size-4" strokeWidth={1.75} />
            </button>
          </div>

          <form id="service-editor-form" onSubmit={(ev) => void handleSave(ev)} className="space-y-3">
            <section className="admin-services-editor-block space-y-4">
              <CheckboxField
                checked={form.published}
                onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
                label={t.admin.serviceShowOnSite}
                description={t.admin.serviceShowOnSiteHint}
              />
              <div className="grid gap-4 md:grid-cols-2 md:gap-5">
                <label className="block text-sm md:col-span-2">
                  {t.admin.serviceName}
                  <input
                    ref={titleInputRef}
                    required
                    className="field-control mt-2"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                    suppressHydrationWarning
                  />
                </label>
                <ServiceCategoryPicker
                  value={form.category}
                  options={categoryOptions}
                  onChange={(category) => {
                    setForm((f) => ({ ...f, category }));
                    void ensureGroupRegistered(category).catch((err: unknown) => {
                      if (isAuthRedirectError(err)) return;
                      setError(err instanceof Error ? err.message : "save_failed");
                    });
                  }}
                  onRenameGroup={(from, to) => void renameGroup(from, to)}
                  onDeleteGroup={setDeleteGroupName}
                  pending={pending || groupPending}
                  label={t.admin.serviceCategory}
                  noneLabel={t.admin.serviceCategoryNone}
                  addLabel={t.admin.serviceCategoryAdd}
                  editLabel={t.admin.serviceCategoryEdit}
                  deleteLabel={t.admin.serviceCategoryDelete}
                  saveLabel={t.common.save}
                  cancelLabel={t.common.cancel}
                  placeholder={t.admin.serviceCategoryNewPlaceholder}
                  hint={t.admin.serviceCategoryHint}
                />
                <label className="block text-sm">
                  {t.admin.currency}
                  <CurrencySelect
                    className="field-control mt-2"
                    value={form.currency}
                    onChange={(currency) => setForm((f) => ({ ...f, currency }))}
                  />
                </label>
              </div>
            </section>

            <section className="admin-services-editor-block space-y-4">
              <div className="admin-services-segment grid grid-cols-3 gap-1 rounded-2xl bg-[var(--field-fill)] p-1.5">
                <button
                  type="button"
                  className={`min-h-11 rounded-xl px-3 text-sm font-medium ${
                    form.pricingMode === "FIXED" ? "bg-[var(--accent)] text-white" : "text-foreground/70"
                  }`}
                  onClick={() => setPricingMode("FIXED")}
                >
                  {t.admin.pricingModeFixed}
                </button>
                <button
                  type="button"
                  className={`min-h-11 rounded-xl px-3 text-sm font-medium ${
                    form.pricingMode === "HOURLY" ? "bg-[var(--accent)] text-white" : "text-foreground/70"
                  }`}
                  onClick={() => setPricingMode("HOURLY")}
                >
                  {t.admin.pricingModeHourly}
                </button>
                <button
                  type="button"
                  className={`min-h-11 rounded-xl px-3 text-sm font-medium ${
                    form.pricingMode === "OPTIONS" ? "bg-[var(--accent)] text-white" : "text-foreground/70"
                  }`}
                  onClick={() => setPricingMode("OPTIONS")}
                >
                  {t.admin.pricingModeOptions}
                </button>
              </div>

              {form.pricingMode !== "OPTIONS" ? (
                <div className="grid gap-4 sm:grid-cols-2 sm:items-end">
                  <label className="block text-sm">
                    {form.pricingMode === "HOURLY" ? t.admin.pricePerHour : t.admin.price}
                    <input
                      required
                      className="field-control mt-2 tabular-nums"
                      value={form.price}
                      onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                      inputMode="decimal"
                      suppressHydrationWarning
                    />
                  </label>
                  {form.pricingMode === "FIXED" ? (
                    <div className="grid grid-cols-2 gap-3">
                        <label className="text-sm text-muted-foreground">
                          {t.admin.hours}
                          <input
                            className="field-control mt-2 tabular-nums text-foreground"
                            value={form.hours}
                            onChange={(e) => setForm((f) => ({ ...f, hours: e.target.value }))}
                            inputMode="numeric"
                            min={0}
                            suppressHydrationWarning
                          />
                        </label>
                        <label className="text-sm text-muted-foreground">
                          {t.admin.minutes}
                          <input
                            className="field-control mt-2 tabular-nums text-foreground"
                            value={form.minutes}
                            onChange={(e) => setForm((f) => ({ ...f, minutes: e.target.value }))}
                            inputMode="numeric"
                            min={0}
                            max={59}
                            suppressHydrationWarning
                          />
                        </label>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {form.pricingMode === "HOURLY" ? (
                <div className="space-y-4">
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <p className="text-sm">{t.admin.minDuration}</p>
                      <div className="mt-2 grid grid-cols-2 gap-3">
                        <input
                          id="service-min-hours"
                          className="field-control tabular-nums"
                          value={form.minHours}
                          onChange={(e) => setForm((f) => ({ ...f, minHours: e.target.value }))}
                          inputMode="numeric"
                          min={0}
                          aria-label={t.admin.hours}
                          suppressHydrationWarning
                        />
                        <select
                          id="service-min-minutes"
                          className="field-control field-control-select tabular-nums"
                          value={form.minMinutes}
                          onChange={(e) => setForm((f) => ({ ...f, minMinutes: e.target.value }))}
                          aria-label={t.admin.minutes}
                          suppressHydrationWarning
                        >
                          <option value="0">0</option>
                          <option value="30">30</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm">{t.admin.maxDuration}</p>
                      <div className="mt-2 grid grid-cols-2 gap-3">
                        <input
                          id="service-max-hours"
                          className="field-control tabular-nums"
                          value={form.maxHours}
                          onChange={(e) => setForm((f) => ({ ...f, maxHours: e.target.value }))}
                          inputMode="numeric"
                          min={0}
                          aria-label={t.admin.hours}
                          suppressHydrationWarning
                        />
                        <select
                          id="service-max-minutes"
                          className="field-control field-control-select tabular-nums"
                          value={form.maxMinutes}
                          onChange={(e) => setForm((f) => ({ ...f, maxMinutes: e.target.value }))}
                          aria-label={t.admin.minutes}
                          suppressHydrationWarning
                        >
                          <option value="0">0</option>
                          <option value="30">30</option>
                        </select>
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">{t.admin.hourlyStepHint}</p>
                </div>
              ) : form.pricingMode === "OPTIONS" ? (
                <div className="space-y-4">
                  <label className="block text-sm">
                    {t.admin.pricingOptionPrompt}
                    <input
                      required
                      className="field-control mt-2"
                      value={form.pricingPrompt}
                      onChange={(e) => setForm((f) => ({ ...f, pricingPrompt: e.target.value }))}
                      maxLength={200}
                    />
                  </label>
                  <div>
                    <p className="text-sm font-medium tracking-tight">{t.admin.pricingOptionsHeading}</p>
                    <div className="mt-1.5">
                      <div
                        className="mb-1.5 hidden gap-3 text-sm leading-none text-muted-foreground lg:grid lg:grid-cols-[minmax(0,1.4fr)_7rem_5.5rem_5.5rem_auto]"
                        aria-hidden
                      >
                        <span />
                        <span>{t.admin.price}</span>
                        <span>{t.admin.hours}</span>
                        <span>{t.admin.minutes}</span>
                        <span className="w-11" />
                      </div>
                      <div className="space-y-3">
                      {pricingOptions.map((row, index) => (
                        <div
                          key={row.id}
                          className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_7rem_5.5rem_5.5rem_auto]"
                        >
                          <label className="min-w-0 text-sm">
                            <span className="block lg:sr-only">
                              {pricingOptionNumberedLabel(t.admin.pricingOptionLabel, index)}
                            </span>
                            <input
                              className="field-control mt-2 lg:mt-0"
                              value={row.label}
                              placeholder={pricingOptionNumberedLabel(t.admin.pricingOptionLabel, index)}
                              onChange={(e) =>
                                setPricingOptions((rows) =>
                                  rows.map((item) => (item.id === row.id ? { ...item, label: e.target.value } : item)),
                                )
                              }
                              maxLength={80}
                            />
                          </label>
                          <label className="text-sm">
                            <span className="block lg:sr-only">{t.admin.price}</span>
                            <input
                              className="field-control mt-2 tabular-nums lg:mt-0"
                              value={row.price}
                              onChange={(e) =>
                                setPricingOptions((rows) =>
                                  rows.map((item) => (item.id === row.id ? { ...item, price: e.target.value } : item)),
                                )
                              }
                              inputMode="decimal"
                            />
                          </label>
                          <label className="text-sm">
                            <span className="block lg:sr-only">{t.admin.hours}</span>
                            <input
                              className="field-control mt-2 tabular-nums lg:mt-0"
                              value={row.hours}
                              onChange={(e) =>
                                setPricingOptions((rows) =>
                                  rows.map((item) => (item.id === row.id ? { ...item, hours: e.target.value } : item)),
                                )
                              }
                              inputMode="numeric"
                            />
                          </label>
                          <label className="text-sm">
                            <span className="block lg:sr-only">{t.admin.minutes}</span>
                            <input
                              className="field-control mt-2 tabular-nums lg:mt-0"
                              value={row.minutes}
                              onChange={(e) =>
                                setPricingOptions((rows) =>
                                  rows.map((item) => (item.id === row.id ? { ...item, minutes: e.target.value } : item)),
                                )
                              }
                              inputMode="numeric"
                            />
                          </label>
                          {pricingOptions.length > 2 ? (
                            <button
                              type="button"
                              className="btn-ghost grid size-11 shrink-0 place-items-center self-center"
                              aria-label={t.admin.removePricingOption}
                              onClick={() => setPricingOptions((rows) => rows.filter((item) => item.id !== row.id))}
                            >
                              <X className="size-4" strokeWidth={1.75} />
                            </button>
                          ) : (
                            <span className="hidden w-11 lg:block" aria-hidden />
                          )}
                        </div>
                      ))}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-ghost text-sm"
                    disabled={pricingOptions.length >= 8}
                    onClick={() => setPricingOptions((rows) => (rows.length >= 8 ? rows : [...rows, newPricingOptionRow()]))}
                  >
                    {t.admin.addPricingOption}
                  </button>
                </div>
              ) : null}

              <div className="space-y-2">
                <p className="text-sm">{t.admin.timeReserve}</p>
                <div className="grid grid-cols-2 gap-4">
                  <label className="text-sm text-muted-foreground">
                    {t.admin.hours}
                    <input
                      className="field-control mt-2 tabular-nums text-foreground"
                      value={form.bufferHours}
                      onChange={(e) => setForm((f) => ({ ...f, bufferHours: e.target.value }))}
                      inputMode="numeric"
                      min={0}
                      suppressHydrationWarning
                    />
                  </label>
                  <label className="text-sm text-muted-foreground">
                    {t.admin.minutes}
                    <input
                      className="field-control mt-2 tabular-nums text-foreground"
                      value={form.bufferMinutes}
                      onChange={(e) => setForm((f) => ({ ...f, bufferMinutes: e.target.value }))}
                      inputMode="numeric"
                      min={0}
                      max={59}
                      suppressHydrationWarning
                    />
                  </label>
                </div>
              </div>
            </section>

            <section className="admin-services-editor-block space-y-3">
              <p className="text-sm font-medium tracking-tight">{t.admin.serviceDescription}</p>
              <RichTextEditor
                value={form.description}
                onChange={(description) => setForm((f) => ({ ...f, description }))}
                ariaLabel={t.admin.serviceDescription}
                labels={{
                  bold: t.admin.formatBold,
                  italic: t.admin.formatItalic,
                  underline: t.admin.formatUnderline,
                  bullets: t.admin.formatBullets,
                  numbers: t.admin.formatNumbers,
                }}
              />
            </section>

            <section
              id="service-photos"
              className={`admin-services-editor-block scroll-mt-28 transition-[box-shadow] duration-500 ${
                photosFocus ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--background)]" : ""
              }`}
            >
              <ServiceResultPhotosEditor
                photos={editorPhotos}
                layouts={editorLayouts}
                pending={pending}
                onChange={replaceEditorPhotos}
                onLayoutsChange={setEditorLayouts}
                validateFile={(file) => assertPortfolioUploadSize(file, t.admin.photoTooLarge)}
                onValidateError={setError}
                onAddFiles={queueFiles}
                detailSize={catalogDetailSize}
                onCropPersist={persistCropLayouts}
                cropCopy={{
                  title: t.admin.resultPhotoCropTitle,
                  hint: t.admin.resultPhotoCropHint,
                  done: t.admin.resultPhotoCropDone,
                  cancel: t.admin.cancel,
                  dragHint: t.admin.resultPhotoCropDragHint,
                  zoom: t.admin.logoCropZoom,
                }}
                labels={{
                  title: t.admin.resultPhotos,
                  hint: t.admin.resultPhotosHint,
                  formatLimits: t.admin.resultPhotosFormatLimits,
                  formatSuggested: resultPhotosFormatSuggested,
                  choose: t.admin.chooseMedia,
                  cover: t.admin.resultPhotoCover,
                  makeCover: t.admin.resultPhotoMakeCover,
                  remove: t.admin.delete,
                  moveEarlier: t.admin.resultPhotoMoveEarlier,
                  moveLater: t.admin.resultPhotoMoveLater,
                  crop: t.admin.resultPhotoCrop,
                }}
              />
            </section>

            <details className="admin-services-details admin-services-editor-block">
              <summary className="flex cursor-pointer items-center justify-between gap-3 py-1 text-sm font-medium tracking-tight">
                {t.admin.askBookingQuestions}
                <ChevronDown className="admin-services-chevron size-4 text-muted-foreground" strokeWidth={1.75} />
              </summary>
              <div className="mt-5 space-y-5">
                <CheckboxField
                  checked={form.askQuestions}
                  onChange={(e) => setForm((f) => ({ ...f, askQuestions: e.target.checked }))}
                  label={t.admin.askBookingQuestions}
                  description={t.admin.askBookingQuestionsHint}
                />
                {form.askQuestions ? (
                  <div className="space-y-5">
                    {bookingQuestions.map((question, index) => (
                      <div key={question.id} className="space-y-3">
                        <label className="text-sm">
                          {t.admin.bookingQuestionPrompt}
                          <input
                            className="field-control mt-2"
                            value={question.promptByLocale[locale] ?? ""}
                            onChange={(e) => {
                              const prompt = e.target.value;
                              setBookingQuestions((current) =>
                                current.map((item, itemIndex) =>
                                  itemIndex === index
                                    ? { ...item, promptByLocale: { ...item.promptByLocale, [locale]: prompt } }
                                    : item,
                                ),
                              );
                            }}
                            maxLength={200}
                            suppressHydrationWarning
                          />
                        </label>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <CheckboxField
                            checked={question.required}
                            onChange={(e) => {
                              const required = e.target.checked;
                              setBookingQuestions((current) =>
                                current.map((item, itemIndex) => (itemIndex === index ? { ...item, required } : item)),
                              );
                            }}
                            label={t.admin.bookingQuestionRequired}
                          />
                          <button
                            type="button"
                            className="btn-ghost text-sm"
                            onClick={() =>
                              setBookingQuestions((current) => current.filter((item) => item.id !== question.id))
                            }
                          >
                            {t.admin.delete}
                          </button>
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      className="btn-ghost disabled:opacity-50"
                      disabled={bookingQuestions.length >= 5}
                      onClick={() => setBookingQuestions((current) => [...current, newBookingQuestion()])}
                    >
                      {t.admin.addBookingQuestion}
                    </button>
                  </div>
                ) : null}
              </div>
            </details>
          </form>

          <div className="admin-services-editor-block">
          <CopyTranslationsEditor
            sourceLocale={locale}
            workspaceId={workspaceId}
            onDraftChange={rememberCopyDraft}
            sourceValuesByField={{
              title: form.title,
              description: form.description,
              category: form.category,
              ...Object.fromEntries(
                bookingQuestions.map((question) => [
                  `bookingQuestion.${question.id}`,
                  question.promptByLocale[locale] ?? "",
                ]),
              ),
              ...(form.pricingMode === "OPTIONS"
                ? {
                    pricingPrompt: form.pricingPrompt,
                    ...Object.fromEntries(pricingOptions.map((row) => [`pricingOption.${row.id}`, row.label])),
                  }
                : {}),
            }}
            maps={{
              titlesByLocale: editing?.titlesByLocale ?? {},
              descriptionsByLocale: editing?.descriptionsByLocale ?? {},
              categoriesByLocale: editing?.categoriesByLocale ?? {},
              ...Object.fromEntries(
                bookingQuestions.map((question) => [`bookingQuestion.${question.id}`, question.promptByLocale]),
              ),
              ...(form.pricingMode === "OPTIONS"
                ? {
                    pricingPrompt: editing?.pricing?.promptByLocale ?? {},
                    ...Object.fromEntries(
                      (editing?.pricing?.options ?? []).map((option) => [
                        `pricingOption.${option.id}`,
                        option.labelByLocale,
                      ]),
                    ),
                  }
                : {}),
            }}
            existingManuals={editing?.manualLocalesByField}
            fields={[
              {
                field: "title",
                mapKey: "titlesByLocale",
                label: t.admin.serviceName,
                translateRole: "treatment title",
              },
              {
                field: "description",
                mapKey: "descriptionsByLocale",
                label: t.admin.serviceDescription,
                multiline: true,
                translateRole: "treatment description; preserve line breaks, bullet lists and HTML tags",
              },
              { field: "category", mapKey: "categoriesByLocale", label: t.admin.serviceCategory, translateRole: "category" },
              ...bookingQuestions.map((question) => ({
                field: `bookingQuestion.${question.id}`,
                mapKey: `bookingQuestion.${question.id}`,
                label: question.promptByLocale[locale]?.trim() || t.admin.bookingQuestionPrompt,
                translateRole: "booking question prompt",
              })),
              ...(form.pricingMode === "OPTIONS"
                ? [
                    {
                      field: "pricingPrompt",
                      mapKey: "pricingPrompt",
                      label: t.admin.pricingOptionPrompt,
                      translateRole: "service option question",
                    },
                    ...pricingOptions.map((row, optionIndex) => ({
                      field: `pricingOption.${row.id}`,
                      mapKey: `pricingOption.${row.id}`,
                      label:
                        row.label.trim() ||
                        pricingOptionNumberedLabel(t.admin.pricingOptionLabel, optionIndex),
                      translateRole: "service option label",
                    })),
                  ]
                : []),
            ]}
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
            }}
            pending={pending}
            onSave={async ({ maps, manualLocalesByField }) => {
              setError(null);
              setPending(true);
              const priceMinor =
                form.pricingMode === "OPTIONS"
                  ? optionsFromRows(locale)[0]?.priceMinorUnits ?? 0
                  : Math.round(parseFloat(form.price.replace(",", ".")) * 100);
              if (!Number.isFinite(priceMinor) || priceMinor <= 0) {
                setError("invalid_price");
                setPending(false);
                return;
              }
              const rangeError = hourlyRangeError();
              if (rangeError) {
                setError(rangeError);
                setPending(false);
                return;
              }
              const pricingFields = pricingFieldsFromForm(priceMinor);
              const mergedQuestions = questionsFromTranslationMaps(maps);
              setBookingQuestions(mergedQuestions);
              const copy = treatmentCopyPayload(editing, {
                titlesByLocale: maps.titlesByLocale ?? {},
                descriptionsByLocale: maps.descriptionsByLocale ?? {},
                categoriesByLocale: maps.categoriesByLocale ?? {},
                manualLocalesByField,
              });
              const remainingPhotos = editorPhotos.filter((item) => item.kind === "saved").map((item) => item.path);
              const timing = bufferAndQuestionsPayload(mergedQuestions);
              const body = editing
                ? {
                    ...editing,
                    ...copy,
                    ...timing,
                    ...pricingFields,
                    currency: overrideOrNull(form.currency, workspaceCurrency),
                    published: form.published,
                    resultAssetPaths: remainingPhotos,
                    resultAssetLayouts: resultPhotoLayoutsForSavedItems(editorPhotos, editorLayouts),
                    coverAssetPath: remainingPhotos[0] ?? "",
                  }
                : {
                    workspaceId,
                    ...copy,
                    ...timing,
                    ...pricingFields,
                    currency: overrideOrNull(form.currency, workspaceCurrency),
                    resultAssetPaths: [] as string[],
                    resultAssetLayouts: [] as ServiceResultPhotoLayout[],
                    sortIndex: items.length + 1,
                    published: form.published,
                  };
              try {
                const saved = await persistTreatment(body, editorPhotos, editorLayouts);
                setEditing(saved);
                setBookingQuestions(saved.bookingQuestions ?? mergedQuestions);
                replaceEditorPhotos(photosFromSavedPaths(saved.resultAssetPaths ?? []));
                setEditorLayouts(alignResultPhotoLayouts(saved.resultAssetPaths?.length ?? 0, saved.resultAssetLayouts));
                setComposerOpen(true);
                await reload();
              } catch (err) {
                if (err instanceof ApiRequestError && err.errorCode === "TRANSLATION_POLICY_REQUIRED") {
                  setHeldSave(body);
                  setHeldSaveKeepEditor(true);
                  setHeldRewrite(null);
                  setPolicyOpen(true);
                } else {
                  translationError(err);
                }
              } finally {
                setPending(false);
              }
            }}
          />
          </div>

          <div className="admin-services-editor-footer">
          <div className="admin-services-editor-footer-actions flex flex-wrap items-center gap-3">
            <button
              type="submit"
              form="service-editor-form"
              disabled={pending}
              className="btn-primary min-h-11 w-full disabled:opacity-50 sm:w-auto"
            >
              {pending ? t.account.saving : editing ? t.admin.saveService : t.admin.addService}
            </button>
            <button type="button" className="btn-ghost min-h-11" onClick={resetEditor}>
              {t.common.cancel}
            </button>
            <TranslateAllControl
              workspaceId={workspaceId}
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
          </div>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={deleteId != null}
        title={t.admin.deleteServiceConfirm}
        confirmLabel={t.admin.delete}
        cancelLabel={t.common.cancel}
        pending={deletePending}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deletePending) setDeleteId(null);
        }}
      />
      <ConfirmDialog
        open={deleteGroupName != null}
        title={t.admin.serviceCategoryDeleteConfirm.replace("{name}", deleteGroupName ?? "")}
        confirmLabel={t.admin.delete}
        cancelLabel={t.common.cancel}
        pending={groupPending}
        onConfirm={() => void confirmDeleteGroup()}
        onCancel={() => {
          if (!groupPending) setDeleteGroupName(null);
        }}
      />
      <TranslationPolicyDialog
        open={policyOpen}
        title={t.admin.translationPolicyTitle}
        body={t.admin.translationPolicyBody}
        replaceAutoLabel={t.admin.translationPolicyReplaceAuto}
        keepManualLabel={t.admin.translationPolicyKeepManual}
        rememberLabel={t.admin.translationPolicyRemember}
        cancelLabel={t.common.cancel}
        pending={pending}
        onChoose={(policy, remember) => void retryWithPolicy(policy, remember)}
        onCancel={() => {
          if (!pending) setPolicyOpen(false);
        }}
      />
    </div>
  );
}
