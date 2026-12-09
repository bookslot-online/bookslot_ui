"use client";

import { useState } from "react";
import { Palette } from "lucide-react";
import { CircularLogoCropDialog } from "@/components/media/CircularLogoCropDialog";
import { BookslotImage } from "@/components/public/BookslotImage";
import { AccentColorPicker } from "@/components/theme/AccentColorPicker";
import { isHeroVideo, resolveBookslotSrc } from "@/lib/bookslot/assetUrl";
import { assertLogoSourceFile } from "@/lib/bookslot/uploadLimits";
import { accentForeground, normalizeHex, salonThemeStyle } from "@/lib/theme/salonAccent";
import { salonMarkLetter } from "@/lib/bookslot/salonTab";
import type { OnboardingCopy } from "@/lib/i18n/onboarding-strings";
import { UploadResponsibilityNote } from "@/components/legal/UploadResponsibilityNote";

export function StepVisual({
  copy,
  logoPath,
  fallbackLetter,
  previewName,
  heroPath,
  accent,
  uploadingLogo,
  uploadingHero,
  onLogoFile,
  onHeroFile,
  onAccent,
  onLogoError,
}: {
  copy: OnboardingCopy;
  logoPath: string;
  fallbackLetter: string;
  previewName: string;
  heroPath: string;
  accent: string;
  uploadingLogo: boolean;
  uploadingHero: boolean;
  onLogoFile: (file: File) => void;
  onHeroFile: (file: File) => void;
  onAccent: (value: string) => void;
  onLogoError: (message: string | null) => void;
}) {
  const [cropFile, setCropFile] = useState<File | null>(null);
  const brand = normalizeHex(accent);
  const onBrand = { color: accentForeground(brand) };
  const studioName = previewName.trim() || "…";
  const markLetter = salonMarkLetter(studioName === "…" ? "" : studioName);

  async function openCropper(file: File) {
    onLogoError(null);
    try {
      await assertLogoSourceFile(file, { tooLarge: copy.logoTooLarge, wrongSize: copy.logoWrongSize });
    } catch (err: unknown) {
      onLogoError(err instanceof Error ? err.message : copy.saveFailed);
      return;
    }
    setCropFile(file);
  }

  return (
    <div className="salon-brand-themed space-y-5" style={salonThemeStyle(brand)}>
      <div>
        <div className="flex items-center gap-2">
          <Palette className="size-5 text-[var(--accent)]" aria-hidden />
          <h2 className="text-xl font-semibold">{copy.visualTitle}</h2>
        </div>
        <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">{copy.visualSubtitle}</p>
      </div>

      <figure className="overflow-hidden rounded-2xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--foreground)_4%,transparent)]">
        <figcaption className="px-4 pt-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {copy.visualPreviewLabel}
        </figcaption>
        <div className="p-3 pt-2">
          <div className="overflow-hidden rounded-xl border border-[var(--surface-border)] bg-[var(--background)] shadow-sm">
            <div className="flex items-center justify-between gap-3 px-3 py-2">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`salon-logo-ring relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full text-xs font-semibold ${logoPath ? "" : "salon-initial-mark"}`}
                  style={logoPath ? undefined : { background: brand, ...onBrand }}
                >
                  {logoPath ? <BookslotImage src={logoPath} alt="" sizes="32px" /> : markLetter}
                </span>
                <span className="truncate text-sm font-semibold">{studioName}</span>
              </div>
              <span
                className="shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold"
                style={{ background: brand, ...onBrand }}
              >
                {copy.bookPreview}
              </span>
            </div>
            <div className="relative h-24 w-full overflow-hidden bg-[color-mix(in_srgb,var(--accent)_22%,#1a1614)]">
              {heroPath ? (
                isHeroVideo(heroPath) ? (
                  <video
                    src={resolveBookslotSrc(heroPath)}
                    className="absolute inset-0 size-full object-cover"
                    muted
                    playsInline
                  />
                ) : (
                  <BookslotImage src={heroPath} alt="" sizes="480px" />
                )
              ) : (
                <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--accent)_35%,transparent),transparent_60%)]" />
              )}
            </div>
          </div>
        </div>
      </figure>

      <section className="space-y-2 rounded-2xl border border-[var(--surface-border)] p-4">
        <p className="text-sm font-medium">{copy.logoLabel}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">{copy.logoHint}</p>
        <div className="flex items-center gap-4 pt-1">
          <span
            className={`salon-logo-ring relative grid size-14 shrink-0 place-items-center overflow-hidden rounded-full text-lg font-semibold ${logoPath ? "" : "salon-initial-mark"}`}
            style={logoPath ? undefined : { background: brand, ...onBrand }}
          >
            {logoPath ? <BookslotImage src={logoPath} alt="" sizes="56px" /> : markLetter}
          </span>
          <label className="btn-secondary focus-ring cursor-pointer text-sm">
            {uploadingLogo ? "…" : logoPath ? copy.logoChange : copy.logoChoose}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="sr-only"
              disabled={uploadingLogo}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void openCropper(file);
              }}
            />
          </label>
        </div>
        <p className="text-xs leading-relaxed text-[color-mix(in_srgb,var(--foreground)_86%,transparent)]">
          {copy.logoLimit}
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">{copy.logoFormatSuggested}</p>
        <UploadResponsibilityNote />
      </section>

      <section className="space-y-2 rounded-2xl border border-[var(--surface-border)] p-4">
        <p className="text-sm font-medium">{copy.heroLabel}</p>
        <p className="text-sm leading-relaxed text-muted-foreground">{copy.heroHint}</p>
        <div className="flex items-center gap-4 pt-1">
          {heroPath ? (
            <span className="relative h-14 w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--surface-border)]">
              {isHeroVideo(heroPath) ? (
                <video src={resolveBookslotSrc(heroPath)} className="absolute inset-0 size-full object-cover" muted playsInline />
              ) : (
                <BookslotImage src={heroPath} alt="" sizes="96px" />
              )}
            </span>
          ) : null}
          <label className="btn-secondary focus-ring cursor-pointer text-sm">
            {uploadingHero ? "…" : heroPath ? copy.heroChange : copy.heroChoose}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
              className="sr-only"
              disabled={uploadingHero}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) onHeroFile(file);
              }}
            />
          </label>
        </div>
        <p className="text-xs leading-relaxed text-[color-mix(in_srgb,var(--foreground)_86%,transparent)]">
          {copy.heroLimit}
        </p>
        <p className="text-xs leading-relaxed text-muted-foreground">{copy.heroFormatHint}</p>
        <UploadResponsibilityNote />
      </section>

      <section className="space-y-3 rounded-2xl border border-[var(--surface-border)] p-4">
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">{copy.accent}</legend>
          <p className="text-sm leading-relaxed text-muted-foreground">{copy.accentHint}</p>
          <AccentColorPicker accent={accent} onAccent={onAccent} customHexLabel={copy.customHex} align="start" />
        </fieldset>
      </section>

      <CircularLogoCropDialog
        file={cropFile}
        copy={{
          title: copy.logoCropTitle,
          hint: copy.logoCropHint,
          apply: copy.logoCropApply,
          cancel: copy.logoCropCancel,
          zoom: copy.logoCropZoom,
          preview: copy.logoCropPreview,
          replace: copy.logoCropReplace,
          reset: copy.logoCropReset,
          dragHint: copy.logoCropDragHint,
        }}
        accent={accent}
        previewName={previewName}
        previewLetter={markLetter}
        busy={uploadingLogo}
        onCancel={() => setCropFile(null)}
        onReplaceFile={(file) => void openCropper(file)}
        onApply={(cropped) => {
          setCropFile(null);
          onLogoFile(cropped);
        }}
      />
    </div>
  );
}
