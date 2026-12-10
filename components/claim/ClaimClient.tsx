"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ConsentCheckbox } from "@/components/legal/ConsentCheckbox";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { ApiRequestError } from "@/lib/api";
import { applyAuthSessionForToken, discardExpiredAuthSession, getBearerToken } from "@/lib/auth/authSession";
import { acceptContentResponsibilityIso } from "@/lib/bookslot/acceptContentResponsibilityIso";
import { storefrontUrlForLabel } from "@/lib/bookslot/claimUrls";
import {
  claimOutcomeFromApiError,
  claimOutcomeFromPublicStatus,
  fillClaimTemplate,
  shouldAttemptClaim,
  type ClaimOutcome,
} from "@/lib/bookslot/claimScreen";
import { isInAppBrowser } from "@/lib/bookslot/inAppBrowser";
import { claimWorkspace, fetchPublicClaim, type PublicClaimDto } from "@/lib/bookslot/platformWorkspaceApi";
import { onboardingStrings } from "@/lib/i18n/onboarding-strings";
import { formatClaimDate, platformClaimStrings } from "@/lib/i18n/platform-claim-strings";

type View = "loading" | "guest" | "confirm" | "claiming" | "success" | ClaimOutcome;

export function ClaimClient() {
  const params = useParams<{ token: string }>();
  const token = typeof params.token === "string" ? params.token : "";
  const { locale } = useAppLocale();
  const copy = platformClaimStrings(locale);
  const onboardingCopy = onboardingStrings(locale);
  const [view, setView] = useState<View>("loading");
  const [info, setInfo] = useState<PublicClaimDto | null>(null);
  const [inApp, setInApp] = useState(false);
  const [storefrontHref, setStorefrontHref] = useState("");
  const [accepted, setAccepted] = useState(false);
  const posted = useRef(false);

  const goAdmin = useCallback(() => {
    window.location.replace("/admin/calendar");
  }, []);

  const runClaim = useCallback(
    async (contentResponsibilityAcceptedAt?: string) => {
      if (!token || posted.current) return;
      posted.current = true;
      setView("claiming");
      try {
        const result = await claimWorkspace(token, contentResponsibilityAcceptedAt);
        if (result.accessToken) applyAuthSessionForToken(result.accessToken);
        setView("success");
        window.setTimeout(goAdmin, 800);
      } catch (err) {
        posted.current = false;
        if (err instanceof ApiRequestError) {
          if (err.status === 401) {
            setView("guest");
            return;
          }
          const outcome = claimOutcomeFromApiError(err.errorCode, err.status, err.message);
          setView(outcome === "unclaimed" ? "confirm" : outcome);
          return;
        }
        setView("invalid");
      }
    },
    [goAdmin, token],
  );

  useEffect(() => {
    setInApp(isInAppBrowser(navigator.userAgent));
    setStorefrontHref("");
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function inspect() {
      discardExpiredAuthSession();
      if (!token) {
        setView("invalid");
        return;
      }
      try {
        const dto = await fetchPublicClaim(token);
        if (cancelled) return;
        setInfo(dto);
        if (dto.hostLabel) {
          setStorefrontHref(storefrontUrlForLabel(dto.hostLabel, window.location.origin));
        }
        const hasSession = Boolean(getBearerToken());
        if (shouldAttemptClaim(dto.status, hasSession)) {
          await runClaim();
          return;
        }
        const outcome = claimOutcomeFromPublicStatus(dto.status);
        if (outcome === "unclaimed") {
          setView(hasSession ? "confirm" : "guest");
          return;
        }
        setView(outcome);
      } catch {
        if (!cancelled) setView("invalid");
      }
    }
    void inspect();
    return () => {
      cancelled = true;
    };
  }, [runClaim, token]);

  const title = info?.title?.trim() || info?.hostLabel || "";
  const host = info?.hostLabel ?? "";
  const showConfirm = view === "confirm" || view === "unclaimed";
  const deadline =
    info?.expiresAt && (view === "guest" || showConfirm)
      ? formatClaimDate(copy.tokenDeadline, new Date(info.expiresAt).toLocaleDateString(locale))
      : "";

  const heading =
    view === "expired"
      ? copy.expiredTitle
      : view === "claimed"
        ? copy.claimedTitle
        : view === "already_owned"
          ? copy.alreadyOwnedTitle
          : view === "invalid"
            ? copy.invalidTitle
            : view === "claiming"
              ? copy.claiming
              : view === "success"
                ? copy.success
                : fillClaimTemplate(copy.claimTitle, { title });

  const body =
    view === "expired"
      ? copy.expiredBody
      : view === "claimed"
        ? copy.claimedBody
        : view === "already_owned"
          ? copy.alreadyOwnedBody
          : view === "invalid"
            ? copy.invalidBody
            : view === "claiming" || view === "success" || view === "loading"
              ? null
              : fillClaimTemplate(copy.claimSubtitle, { host });

  const nextClaim = `/claim/${encodeURIComponent(token)}`;

  return (
    <section className="glass-panel-strong w-full rounded-[1.75rem] p-8 shadow-xl md:p-10">
      {inApp ? (
        <div className="mb-6 rounded-2xl border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--surface)_70%,transparent)] px-4 py-3">
          <p className="text-sm font-medium">{copy.inAppBrowserTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{copy.inAppBrowserBody}</p>
        </div>
      ) : null}
      <p className="section-label">bookslot.online</p>
      {view === "loading" ? (
        <p className="mt-4 text-sm text-muted-foreground">…</p>
      ) : (
        <>
          <h1 className="mt-3 text-[1.5rem] font-semibold leading-tight tracking-tight md:text-[1.7rem]">{heading}</h1>
          {body ? <p className="mt-3 text-[0.9375rem] leading-snug text-foreground/80">{body}</p> : null}
          {deadline ? <p className="mt-2 text-sm text-muted-foreground">{deadline}</p> : null}
          {storefrontHref && view !== "claiming" && view !== "success" ? (
            <a
              href={storefrontHref}
              className="mt-3 inline-block text-sm text-[var(--accent)] underline-offset-4 hover:underline"
              target="_blank"
              rel="noreferrer"
            >
              {copy.openStorefront}
            </a>
          ) : null}
          {view === "guest" ? (
            <div className="mt-8 flex flex-col gap-3">
              <Link href={`/auth/register?next=${encodeURIComponent(nextClaim)}`} className="btn-primary w-full text-center">
                {copy.registerCta}
              </Link>
              <Link href={`/auth/login?next=${encodeURIComponent(nextClaim)}`} className="btn-secondary w-full text-center">
                {copy.loginCta}
              </Link>
            </div>
          ) : null}
          {showConfirm ? (
            <div className="mt-8 flex flex-col gap-4">
              <ConsentCheckbox id="claim-publish-consent" checked={accepted} onChange={setAccepted}>
                {onboardingCopy.publishConsent}
              </ConsentCheckbox>
              <button
                type="button"
                className="btn-primary w-full text-center"
                disabled={!accepted}
                onClick={() => {
                  const acceptedAt = acceptContentResponsibilityIso(accepted);
                  if (!acceptedAt) return;
                  void runClaim(acceptedAt);
                }}
              >
                {copy.claimConfirmCta}
              </button>
            </div>
          ) : null}
          {view === "claimed" ? (
            <Link href="/auth/login?next=%2Fadmin%2Fcalendar" className="btn-primary mt-8 block w-full text-center">
              {copy.loginCta}
            </Link>
          ) : null}
          {view === "already_owned" ? (
            <Link href="/admin/calendar" className="btn-primary mt-8 block w-full text-center">
              {copy.openAdmin}
            </Link>
          ) : null}
        </>
      )}
    </section>
  );
}
