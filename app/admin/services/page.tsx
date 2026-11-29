"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookslotImage } from "@/components/public/BookslotImage";
import { ServiceResultPhotosEditor } from "@/components/admin/ServiceResultPhotosEditor";
import { currentAdminWorkspaceId } from "@/lib/auth/currentWorkspace";
import { CurrencySelect } from "@/components/bookslot/CurrencySelect";
import { DEFAULT_SERVICE_CURRENCY, overrideOrNull, resolveDisplayCurrency } from "@/lib/bookslot/currency";
import { combineDuration, formatDurationForLocale, splitDuration } from "@/lib/bookslot/formatDuration";
import { assertImageSize } from "@/lib/bookslot/uploadLimits";
import { formatMinorUnits, pickLocalized } from "@/lib/bookslot/localized";
import { aboutToDisplayHtml, isAboutEmpty } from "@/lib/bookslot/richText";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { ApiRequestError } from "@/lib/api";
import {
  createTreatment,
  deleteTreatment,
  fetchAdminTreatments,
  replaceTreatment,
  rewriteTreatmentCategory,
  uploadTreatmentPhoto,
  type TreatmentAdminDto,
} from "@/lib/bookslot/treatmentsAdminApi";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { adminNav } from "@/lib/i18n/adminNav";
import { intlLocale } from "@/lib/i18n/bookslotTranslations";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { fetchAdminWorkspace, type RetranslatePolicy } from "@/lib/bookslot/workspaceAdminApi";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { CopyTranslationsEditor } from "@/components/admin/OwnerCopyTranslationsEditor";
import { TranslationPolicyDialog } from "@/components/admin/TranslationPolicyDialog";
import { TranslateAllControl } from "@/components/admin/TranslateAllControl";
import { ServiceCategoryPicker } from "@/components/admin/ServiceCategoryPicker";
import { CheckboxField } from "@/components/ui/Checkbox";
import { categoryEquals, treatmentsInCategory, uniqueCategories } from "@/lib/bookslot/serviceCatalog";
import {
  mergeResultPhotoPaths,
  photosFromSavedPaths,
  queuedPhotoFromFile,
  revokeQueuedPreviews,
  samePhotoOrder,
  type ResultPhotoItem,
} from "@/lib/bookslot/serviceResultPhotos";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  price: "",
  currency: DEFAULT_SERVICE_CURRENCY,
  hours: "0",
  minutes: "45",
  published: true,
};

export default function AdminServicesPage() {
  const workspaceId = currentAdminWorkspaceId();
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const heading = adminNav(locale).find((item) => item.href === "/admin/services")?.label ?? t.admin.services;
  const [items, setItems] = useState<TreatmentAdminDto[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState<TreatmentAdminDto | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [workspaceCurrency, setWorkspaceCurrency] = useState(DEFAULT_SERVICE_CURRENCY);
  const [editorPhotos, setEditorPhotos] = useState<ResultPhotoItem[]>([]);
  const editorPhotosRef = useRef(editorPhotos);
  editorPhotosRef.current = editorPhotos;
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [deleteGroupName, setDeleteGroupName] = useState<string | null>(null);
  const [groupPending, setGroupPending] = useState(false);
  const [policyOpen, setPolicyOpen] = useState(false);
  const [heldSave, setHeldSave] = useState<TreatmentAdminDto | (Omit<TreatmentAdminDto, "id"> & { id?: string }) | null>(
    null,
  );
  const [heldSaveKeepEditor, setHeldSaveKeepEditor] = useState(false);
  const [heldRewrite, setHeldRewrite] = useState<{ from: string; to: string } | null>(null);
  const [jobOpenNonce, setJobOpenNonce] = useState(0);
  const [photosFocus, setPhotosFocus] = useState(false);
  const photosHashHandled = useRef(false);

  function revealTranslationJob(queued?: boolean) {
    if (queued) setJobOpenNonce((n) => n + 1);
  }

  const reload = useCallback(() => {
    return fetchAdminTreatments(workspaceId)
      .then(setItems)
      .catch((e: Error) => setError(e.message));
  }, [workspaceId]);

  useEffect(() => {
    void reload();
    void fetchAdminWorkspace(workspaceId)
      .then((w) => {
        const code = resolveDisplayCurrency(w.defaultCurrency);
        setWorkspaceCurrency(code);
        setForm((f) => (f.title || f.price ? f : { ...f, currency: code }));
      })
      .catch((e: Error) => setError(e.message));
  }, [reload, workspaceId]);

  useEffect(() => {
    if (photosHashHandled.current) return;
    if (typeof window === "undefined") return;
    if (window.location.hash !== "#service-photos") return;
    if (items.length === 0) return;
    photosHashHandled.current = true;
    loadItemIntoEditor(items[0]);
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
    const split = splitDuration(item.durationMinutes);
    setEditing(item);
    setForm({
      title: pickLocalized(item.titlesByLocale, locale),
      description: pickLocalized(item.descriptionsByLocale, locale),
      category: pickLocalized(item.categoriesByLocale, locale),
      price: String(item.priceMinorUnits / 100),
      currency: resolveDisplayCurrency(workspaceCurrency, item.currency),
      hours: String(split.hours),
      minutes: String(split.minutes),
      published: item.published,
    });
    replaceEditorPhotos(photosFromSavedPaths(item.resultAssetPaths ?? []));
    setError(null);
  }

  function startEdit(item: TreatmentAdminDto) {
    loadItemIntoEditor(item);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetEditor() {
    const lastCategory = form.category;
    setEditing(null);
    setForm({ ...EMPTY_FORM, currency: workspaceCurrency, category: lastCategory });
    replaceEditorPhotos([]);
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
      assertImageSize(file, t.admin.photoTooLarge);
      const before = new Set(current);
      latest = await uploadTreatmentPhoto(id, file);
      current = latest.resultAssetPaths ?? current;
      const added = current.find((path) => !before.has(path));
      if (added) uploaded.push(added);
    }
    return { latest, uploaded };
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
    return {
      titlesByLocale: { ...(maps?.titlesByLocale ?? existing?.titlesByLocale ?? {}), [locale]: name },
      descriptionsByLocale: { ...(maps?.descriptionsByLocale ?? existing?.descriptionsByLocale ?? {}), [locale]: about },
      categoriesByLocale: { ...(maps?.categoriesByLocale ?? existing?.categoriesByLocale ?? {}), [locale]: category },
      sourceLocale: locale,
      manualLocalesByField: maps?.manualLocalesByField ?? existing?.manualLocalesByField,
    };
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

  async function persistTreatment(
    body: TreatmentAdminDto | (Omit<TreatmentAdminDto, "id"> & { id?: string }),
    photos: ResultPhotoItem[],
  ) {
    const remaining = photos.filter((item) => item.kind === "saved").map((item) => item.path);
    const files = photos.filter((item) => item.kind === "queued").map((item) => item.file);
    const withPhotos = {
      ...body,
      resultAssetPaths: remaining,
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
        coverAssetPath: ordered[0] ?? "",
      });
    }
    return saved;
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const priceMinor = Math.round(parseFloat(form.price.replace(",", ".")) * 100);
    if (!Number.isFinite(priceMinor) || priceMinor <= 0) {
      setError("invalid_price");
      setPending(false);
      return;
    }
    const durationMinutes = combineDuration(Number(form.hours), Number(form.minutes));
    const copy = treatmentCopyPayload(editing);
    const remainingPhotos = editorPhotos.filter((item) => item.kind === "saved").map((item) => item.path);
    const body = editing
      ? {
          ...editing,
          ...copy,
          priceMinorUnits: priceMinor,
          currency: overrideOrNull(form.currency, workspaceCurrency),
          durationMinutes,
          published: form.published,
          resultAssetPaths: remainingPhotos,
          coverAssetPath: remainingPhotos[0] ?? "",
        }
      : {
          workspaceId,
          ...copy,
          priceMinorUnits: priceMinor,
          currency: overrideOrNull(form.currency, workspaceCurrency),
          durationMinutes,
          resultAssetPaths: [] as string[],
          sortIndex: items.length + 1,
          published: form.published,
        };
    try {
      const saved = await persistTreatment(body, editorPhotos);
      resetEditor();
      await reload();
      revealTranslationJob(saved.translationQueued);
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
        );
        if (heldSaveKeepEditor) {
          setEditing(saved);
          replaceEditorPhotos(photosFromSavedPaths(saved.resultAssetPaths ?? []));
        } else {
          resetEditor();
        }
        await reload();
        revealTranslationJob(saved.translationQueued);
      } else if (heldRewrite) {
        const nextItems = await rewriteTreatmentCategory(workspaceId, heldRewrite.from, heldRewrite.to, {
          sourceLocale: locale,
          retranslatePolicy: policy,
          rememberRetranslatePolicy: remember,
          forceTranslate: true,
        });
        setItems(nextItems);
        revealTranslationJob(nextItems.some((item) => item.translationQueued));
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
      setError(err instanceof Error ? err.message : "delete_failed");
    } finally {
      setDeletePending(false);
    }
  }

  async function renameGroup(from: string, to: string) {
    const next = to.trim();
    if (!next || categoryEquals(from, next)) return;
    setError(null);
    setGroupPending(true);
    try {
      if (treatmentsInCategory(items, from, locale).length) {
        const nextItems = await rewriteTreatmentCategory(workspaceId, from, next, { sourceLocale: locale });
        setItems(nextItems);
        revealTranslationJob(nextItems.some((item) => item.translationQueued));
      }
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
      if (treatmentsInCategory(items, name, locale).length) {
        setItems(await rewriteTreatmentCategory(workspaceId, name, "", { sourceLocale: locale }));
      }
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
    try {
      files.forEach((file) => assertImageSize(file, t.admin.photoTooLarge));
      setError(null);
      setEditorPhotos((prev) => [...prev, ...files.map(queuedPhotoFromFile)]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "upload_failed");
    }
  }

  const categoryOptions = useMemo(
    () => uniqueCategories(items, locale),
    [items, locale],
  );

  useEffect(() => () => revokeQueuedPreviews(editorPhotosRef.current), []);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{heading}</h1>
        <p className="text-sm text-muted-foreground">{t.admin.servicesHint}</p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="glass-panel space-y-4 rounded-2xl p-5">
      <form id="service-editor-form" onSubmit={(ev) => void handleSave(ev)} className="space-y-4">
        <div className="rounded-xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--field-fill)_55%,transparent)] px-3 py-3">
          <CheckboxField
            checked={form.published}
            onChange={(e) => setForm((f) => ({ ...f, published: e.target.checked }))}
            label={t.admin.serviceShowOnSite}
            description={t.admin.serviceShowOnSiteHint}
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm sm:col-span-2">
            {t.admin.serviceName}
            <input
              required
              className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              suppressHydrationWarning
            />
          </label>
          <label className="text-sm sm:col-span-2">
            {t.admin.serviceDescription}
            <div className="mt-1">
              <RichTextEditor
                value={form.description}
                onChange={(description) => setForm((f) => ({ ...f, description }))}
                labels={{
                  bold: t.admin.formatBold,
                  italic: t.admin.formatItalic,
                  underline: t.admin.formatUnderline,
                  bullets: t.admin.formatBullets,
                  numbers: t.admin.formatNumbers,
                }}
              />
            </div>
          </label>
          <ServiceCategoryPicker
            value={form.category}
            options={categoryOptions}
            onChange={(category) => setForm((f) => ({ ...f, category }))}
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
          <label className="text-sm">
            {t.admin.price}
            <input
              required
              className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
              value={form.price}
              onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
              inputMode="decimal"
              suppressHydrationWarning
            />
          </label>
          <label className="text-sm">
            {t.admin.currency}
            <CurrencySelect
              className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
              value={form.currency}
              onChange={(currency) => setForm((f) => ({ ...f, currency }))}
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">
              {t.admin.hours}
              <input
                className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
                value={form.hours}
                onChange={(e) => setForm((f) => ({ ...f, hours: e.target.value }))}
                inputMode="numeric"
                min={0}
                suppressHydrationWarning
              />
            </label>
            <label className="text-sm">
              {t.admin.minutes}
              <input
                className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
                value={form.minutes}
                onChange={(e) => setForm((f) => ({ ...f, minutes: e.target.value }))}
                inputMode="numeric"
                min={0}
                max={59}
                suppressHydrationWarning
              />
            </label>
          </div>
        </div>

        <div
          id="service-photos"
          className={`scroll-mt-28 rounded-[1.35rem] p-1 transition-[box-shadow] duration-500 ${
            photosFocus
              ? "ring-2 ring-[var(--accent)] ring-offset-2 ring-offset-[var(--background)]"
              : ""
          }`}
        >
        <ServiceResultPhotosEditor
          photos={editorPhotos}
          pending={pending}
          onChange={replaceEditorPhotos}
          onAddFiles={queueFiles}
          labels={{
            title: t.admin.resultPhotos,
            hint: t.admin.resultPhotosHint,
            choose: t.admin.choosePhoto,
            cover: t.admin.resultPhotoCover,
            makeCover: t.admin.resultPhotoMakeCover,
            remove: t.admin.delete,
            moveEarlier: t.admin.resultPhotoMoveEarlier,
            moveLater: t.admin.resultPhotoMoveLater,
          }}
        />
        </div>
        </form>

        <CopyTranslationsEditor
          sourceLocale={locale}
          maps={{
            titlesByLocale: editing?.titlesByLocale ?? {},
            descriptionsByLocale: editing?.descriptionsByLocale ?? {},
            categoriesByLocale: editing?.categoriesByLocale ?? {},
          }}
          existingManuals={editing?.manualLocalesByField}
          fields={[
            { field: "title", mapKey: "titlesByLocale", label: t.admin.serviceName },
            { field: "description", mapKey: "descriptionsByLocale", label: t.admin.serviceDescription, multiline: true },
            { field: "category", mapKey: "categoriesByLocale", label: t.admin.serviceCategory },
          ]}
          labels={{
            title: t.admin.translations,
            hint: t.admin.translationsHint,
            save: t.admin.saveTranslations,
          }}
          pending={pending}
          onSave={async ({ maps, manualLocalesByField }) => {
            setError(null);
            setPending(true);
            const priceMinor = Math.round(parseFloat(form.price.replace(",", ".")) * 100);
            if (!Number.isFinite(priceMinor) || priceMinor <= 0) {
              setError("invalid_price");
              setPending(false);
              return;
            }
            const durationMinutes = combineDuration(Number(form.hours), Number(form.minutes));
            const copy = treatmentCopyPayload(editing, {
              titlesByLocale: maps.titlesByLocale ?? {},
              descriptionsByLocale: maps.descriptionsByLocale ?? {},
              categoriesByLocale: maps.categoriesByLocale ?? {},
              manualLocalesByField,
            });
            const remainingPhotos = editorPhotos.filter((item) => item.kind === "saved").map((item) => item.path);
            const body = editing
              ? {
                  ...editing,
                  ...copy,
                  priceMinorUnits: priceMinor,
                  currency: overrideOrNull(form.currency, workspaceCurrency),
                  durationMinutes,
                  published: form.published,
                  resultAssetPaths: remainingPhotos,
                  coverAssetPath: remainingPhotos[0] ?? "",
                }
              : {
                  workspaceId,
                  ...copy,
                  priceMinorUnits: priceMinor,
                  currency: overrideOrNull(form.currency, workspaceCurrency),
                  durationMinutes,
                  resultAssetPaths: [] as string[],
                  sortIndex: items.length + 1,
                  published: form.published,
                };
            try {
              const saved = await persistTreatment(body, editorPhotos);
              setEditing(saved);
              replaceEditorPhotos(photosFromSavedPaths(saved.resultAssetPaths ?? []));
              await reload();
              revealTranslationJob(saved.translationQueued);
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

        <div className="flex flex-wrap gap-2">
          <button type="submit" form="service-editor-form" disabled={pending} className="btn-primary disabled:opacity-50">
            {pending ? t.account.saving : editing ? t.admin.saveService : t.admin.addService}
          </button>
          {editing ? (
            <button type="button" className="btn-ghost" onClick={resetEditor}>
              {t.common.cancel}
            </button>
          ) : null}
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
            }}
          />
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t.admin.noServices}</p>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const photos = item.resultAssetPaths?.length ? item.resultAssetPaths : item.coverAssetPath ? [item.coverAssetPath] : [];
            return (
              <li key={item.id} className="glass-panel overflow-hidden rounded-2xl">
                {photos.length > 0 ? (
                  <div className="grid grid-cols-3 gap-px bg-[var(--surface-border)] sm:grid-cols-4">
                    {photos.slice(0, 4).map((src) => (
                      <div key={src} className="relative aspect-[4/3] bg-[var(--surface)]">
                        <BookslotImage src={src} alt="" />
                      </div>
                    ))}
                  </div>
                ) : null}
                <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <p className="font-medium">{pickLocalized(item.titlesByLocale, locale)}</p>
                    {pickLocalized(item.categoriesByLocale, locale).trim() ? (
                      <p className="mt-1">
                        <span className="pill-accent">{pickLocalized(item.categoriesByLocale, locale).trim()}</span>
                      </p>
                    ) : null}
                    {isAboutEmpty(pickLocalized(item.descriptionsByLocale, locale)) ? null : (
                      <div
                        className="salon-service-copy mt-1 text-sm text-muted-foreground"
                        dangerouslySetInnerHTML={{
                          __html: aboutToDisplayHtml(pickLocalized(item.descriptionsByLocale, locale)),
                        }}
                      />
                    )}
                    <p className="mt-2 text-sm text-muted-foreground">
                      {formatMinorUnits(
                        item.priceMinorUnits,
                        resolveDisplayCurrency(workspaceCurrency, item.currency),
                        intlLocale(locale),
                      )}{" "}
                      ·{" "}
                      {formatDurationForLocale(item.durationMinutes, locale)}
                      {!item.published && ` · ${t.admin.hidden}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      className="btn-ghost grid size-10 place-items-center"
                      aria-label={t.admin.editService}
                      onClick={() => startEdit(item)}
                    >
                      <Pencil className="size-4" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      className="btn-ghost grid size-10 place-items-center text-red-600"
                      aria-label={t.admin.delete}
                      onClick={() => requestDelete(item.id)}
                    >
                      <Trash2 className="size-4" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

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
