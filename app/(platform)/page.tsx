import Link from "next/link";
import { cookies } from "next/headers";
import { LOCALE_COOKIE } from "@/lib/i18n/localeCookie";
import { normalizeAppLocale } from "@/lib/i18n/locales";
import { platformStrings } from "@/lib/i18n/platform-strings";

export const instant = false;

export default async function PlatformHomePage() {
  const jar = await cookies();
  const locale = normalizeAppLocale(jar.get(LOCALE_COOKIE)?.value);
  const copy = platformStrings(locale);

  return (
    <main className="auth-mesh mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-10 px-6 py-20">
      <section className="glass-panel-strong relative overflow-hidden rounded-[2.25rem] border border-[var(--surface-border)] p-10 shadow-2xl md:p-16">
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full opacity-40 blur-3xl"
          style={{ background: "color-mix(in srgb, var(--accent) 55%, transparent)" }}
          aria-hidden
        />
        <p className="section-label">{copy.brandLabel}</p>
        <h1 className="section-title mt-4 max-w-2xl">{copy.title}</h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">{copy.subtitle}</p>
        <ul className="mt-8 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
          {copy.features.map((f) => (
            <li key={f} className="flex items-start gap-2">
              <span className="text-[var(--accent)]">✓</span> {f}
            </li>
          ))}
        </ul>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/salon" className="btn-primary focus-ring">
            {copy.demoSalon}
          </Link>
          <Link href="/auth/login" className="btn-secondary focus-ring">
            {copy.staffLogin}
          </Link>
        </div>
      </section>
      <p className="text-center text-xs text-muted-foreground">{copy.qaNote}</p>
    </main>
  );
}