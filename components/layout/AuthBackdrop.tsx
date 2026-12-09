import type { ReactNode } from "react";
import { PlatformHeader } from "@/components/platform/PlatformHeader";
import { LegalFooterLinks } from "@/components/legal/LegalFooterLinks";

export function AuthBackdrop({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-screen flex-col">
      <div className="auth-mesh pointer-events-none absolute inset-0" aria-hidden />
      <div className="relative z-[1] flex min-h-screen flex-col">
        <PlatformHeader />
        {children}
        <footer className="mt-auto px-4 py-8">
          <LegalFooterLinks compact />
        </footer>
      </div>
    </div>
  );
}
