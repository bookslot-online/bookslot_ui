"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, Sparkles, X } from "lucide-react";
import { useEffect, useState } from "react";
import { adminNav } from "@/lib/i18n/adminNav";
import { useAppLocale } from "@/components/providers/LocaleProvider";
import { useBookslotTranslation } from "@/lib/i18n/useBookslotTranslation";
import { currentAdminWorkspaceId } from "@/lib/auth/jwtWorkspace";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { locale } = useAppLocale();
  const t = useBookslotTranslation();
  const navItems = adminNav(locale);
  const groups = [...new Set(navItems.map((i) => i.group))];

  useEffect(() => {
    if (!currentAdminWorkspaceId()) {
      router.replace("/onboarding");
    }
  }, [router]);

  const nav = (
    <nav className="flex flex-col gap-6 p-5">
      <div className="mb-2 hidden items-center gap-2 px-1 md:flex">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[color-mix(in_srgb,var(--accent)_18%,transparent)] text-[var(--accent)]">
          <Sparkles size={18} />
        </span>
        <div>
          <p className="text-sm font-semibold tracking-tight">bookslot</p>
          <p className="text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground">{t.common.adminTitle}</p>
        </div>
      </div>
      {groups.map((group) => (
        <div key={group}>
          <p className="section-label mb-2 px-1">{group}</p>
          <ul className="space-y-0.5">
            {navItems.filter((i) => i.group === group).map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    data-active={active ? "true" : "false"}
                    className="admin-nav-link focus-ring"
                    onClick={() => setOpen(false)}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="glass-panel hidden w-64 shrink-0 border-r md:block">{nav}</aside>

      <div className="flex min-h-screen flex-1 flex-col">
        <header className="glass-panel flex items-center justify-between border-b px-4 py-3 md:hidden">
          <span className="font-semibold tracking-tight">{t.common.adminTitle}</span>
          <button
            type="button"
            aria-label="Menu"
            className="btn-ghost focus-ring p-2"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>
        {open && <aside className="glass-panel border-b md:hidden">{nav}</aside>}
        <main className="flex-1 bg-[color-mix(in_srgb,var(--background)_94%,var(--accent))] p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}