import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { AdminLoadingFallback } from "@/components/admin/AdminLoadingFallback";
import { BrandTabIcon } from "@/components/platform/PlatformHeader";
import { platformAppleIconHref, platformIcoHref, platformIconHref } from "@/lib/bookslot/salonTab";

export const instant = false;

export const metadata: Metadata = {
  title: "Bookslot",
  icons: {
    icon: [
      { url: platformIconHref(), type: "image/png", sizes: "64x64" },
      { url: platformIcoHref(), type: "image/x-icon", sizes: "32x32" },
    ],
    apple: [{ url: platformAppleIconHref(), type: "image/png", sizes: "180x180" }],
  },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BrandTabIcon />
      <AdminShell>
        <Suspense fallback={<AdminLoadingFallback />}>{children}</Suspense>
      </AdminShell>
    </>
  );
}