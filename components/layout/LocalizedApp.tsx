import type { ReactNode } from "react";
import { readRequestAppLocale } from "@/components/layout/RootLocaleProviders";
import { Providers } from "@/components/providers";

/** Cookie / JWT / Accept-Language on the server so SSR copy matches hydration. */
export async function LocalizedApp({ children }: { children: ReactNode }) {
  const initialLocale = await readRequestAppLocale();
  return <Providers initialLocale={initialLocale}>{children}</Providers>;
}
