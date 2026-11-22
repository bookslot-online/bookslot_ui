"use client";

import { Pencil, Trash2, Upload } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BookslotImage } from "@/components/public/BookslotImage";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";
import { CurrencySelect } from "@/components/bookslot/CurrencySelect";
import { DEFAULT_SERVICE_CURRENCY, overrideOrNull, resolveDisplayCurrency } from "@/lib/bookslot/currency";
import { combineDuration, formatDurationForLocale, splitDuration } from "@/lib/bookslot/formatDuration";
import { assertImageSize } from "@/lib/bookslot/uploadLimits";
import { formatMinorUnits, pickLocalized } from "@/lib/bookslot/localized";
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
import { categoryEquals, treatmentsInCategory, uniqueCategories } from "@/lib/bookslot/serviceCatalog";

const EMPTY_FORM = {
  title: "",
  description: "",
  category: "",
  price: "",
  currency: DEFAULT_SERVICE_CURRENCY,
  hours: "0",
  minutes: "45",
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
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [removedPhotoPaths, setRemovedPhotoPaths] = useState<string[]>([]);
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

  function startEdit(item: TreatmentAdminDto) {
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
    });
    setQueuedFiles([]);
    setRemovedPhotoPaths([]);
    setError(null);
  }

  function resetEditor() {
    const lastCategory = form.category;
    setEditing(null);
    setForm({ ...EMPTY_FORM, currency: workspaceCurrency, category: lastCategory });
    setQueuedFiles([]);
    setRemovedPhotoPaths([]);
  }

  async function persistPhotos(id: string, files: File[]) {
    let latest: TreatmentAdminDto | null = null;
    for (const file of files) {
      assertImageSize(file, t.admin.photoTooLarge);
      latest = await uploadTreatmentPhoto(id, file);
    }
    return latest;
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
    files: File[],
  ) {
    if ("id" in body && body.id) {
      const saved = await replaceTreatment(body as TreatmentAdminDto);
      if (files.length) await persistPhotos(saved.id, files);
      return saved;
    }
    const created = await createTreatment(body);
    if (files.length) await persistPhotos(created.id, files);
    return created;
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
    const remainingPhotos = editing
      ? (editing.resultAssetPaths ?? []).filter((path) => !removedPhotoPaths.includes(path))
      : [];
    const body = editing
      ? {
          ...editing,
          ...copy,
          priceMinorUnits: priceMinor,
          currency: overrideOrNull(form.currency, workspaceCurrency),
          durationMinutes,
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
          published: true,
        };
    try {
      await persistTreatment(body, queuedFiles);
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
          { ...heldSave, retranslatePolicy: policy, rememberRetranslatePolicy: remember },
          queuedFiles,
        );
        if (heldSaveKeepEditor) {
          setEditing(saved);
        } else {
          resetEditor();
        }
        await reload();
      } else if (heldRewrite) {
        setItems(
          await rewriteTreatmentCategory(workspaceId, heldRewrite.from, heldRewrite.to, {
            sourceLocale: locale,
            retranslatePolicy: policy,
            rememberRetranslatePolicy: remember,
          }),
        );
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
        setItems(await rewriteTreatmentCategory(workspaceId, from, next, { sourceLocale: locale }));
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
      setQueuedFiles((prev) => [...prev, ...files]);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "upload_failed");
    }
  }

  const categoryOptions = useMemo(
    () => uniqueCategories(items, locale),
    [items, locale],
  );

  const previewUrls = useMemo(
    () => queuedFiles.map((file) => URL.createObjectURL(file)),
    [queuedFiles],
  );
  useEffect(() => () => previewUrls.forEach((url) => URL.revokeObjectURL(url)), [previewUrls]);
  const editingPhotos = (editing?.resultAssetPaths ?? []).filter((path) => !removedPhotoPaths.includes(path));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{heading}</h1>
        <p className="text-sm text-muted-foreground">{t.admin.servicesHint}</p>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="glass-panel space-y-4 rounded-2xl p-5">
      <form id="service-editor-form" onSubmit={(ev) => void handleSave(ev)} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm sm:col-span-2">
            {t.admin.serviceName}
            <input
              required
              className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </label>
          <label className="text-sm sm:col-span-2">
            {t.admin.serviceDescription}
            <textarea
              rows={3}
              className="mt-1 w-full rounded-lg border border-[var(--surface-border)] bg-transparent px-3 py-2"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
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
              />
            </label>
          </div>
        </div>

        <div>
          <p className="text-sm">{t.admin.resultPhotos}</p>
          <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-[var(--surface-border)] px-4 py-6 text-sm text-muted-foreground hover:border-[var(--accent)]">
            <Upload className="size-4" strokeWidth={1.75} aria-hidden />
            {t.admin.choosePhoto}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="sr-only"
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = "";
                if (!files.length) return;
                queueFiles(files);
              }}
            />
          </label>
          {(editingPhotos.length > 0 || previewUrls.length > 0) && (
            <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {editingPhotos.map((src) => (
                <li key={src} className="relative aspect-square overflow-hidden rounded-xl">
                  <BookslotImage src={src} alt="" />
                  <button
                    type="button"
                    className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-[color-mix(in_srgb,var(--background)_80%,transparent)] text-red-600"
                    aria-label={t.admin.delete}
                    onClick={() => setRemovedPhotoPaths((prev) => [...prev, src])}
                  >
                    <Trash2 className="size-3.5" strokeWidth={1.8} />
                  </button>
                </li>
              ))}
              {previewUrls.map((src, i) => (
                <li key={src} className="relative aspect-square overflow-hidden rounded-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="size-full object-cover" />
                  <button
                    type="button"
                    className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-[color-mix(in_srgb,var(--background)_80%,transparent)] text-red-600"
                    aria-label={t.admin.delete}
                    onClick={() => setQueuedFiles((prev) => prev.filter((_, idx) => idx !== i))}
                  >
                    <Trash2 className="size-3.5" strokeWidth={1.8} />
                  </button>
                </li>
              ))}
            </ul>
          )}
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
            const remainingPhotos = editing
              ? (editing.resultAssetPaths ?? []).filter((path) => !removedPhotoPaths.includes(path))
              : [];
            const body = editing
              ? {
                  ...editing,
                  ...copy,
                  priceMinorUnits: priceMinor,
                  currency: overrideOrNull(form.currency, workspaceCurrency),
                  durationMinutes,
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
                  published: true,
                };
            try {
              const saved = await persistTreatment(body, queuedFiles);
              setEditing(saved);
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

        <div className="flex flex-wrap gap-2">
          <button type="submit" form="service-editor-form" disabled={pending} className="btn-primary disabled:opacity-50">
            {pending ? t.admin.translating : editing ? t.admin.saveService : t.admin.addService}
          </button>
          {editing ? (
            <button type="button" className="btn-ghost" onClick={resetEditor}>
              {t.common.cancel}
            </button>
          ) : null}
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
                    {pickLocalized(item.descriptionsByLocale, locale) ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {pickLocalized(item.descriptionsByLocale, locale)}
                      </p>
                    ) : null}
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
