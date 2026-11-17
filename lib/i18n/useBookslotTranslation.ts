"use client";

import { useAppLocale } from "@/components/providers/LocaleProvider";
import { bookslotTranslations } from "./bookslotTranslations";

export function useBookslotTranslation() {
  const { locale } = useAppLocale();
  return bookslotTranslations(locale);
}