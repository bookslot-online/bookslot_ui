import { brandThemeHref, type SalonBrandColors } from "@/lib/theme/salonAccent";

export function BrandThemeLink({
  colors,
  scope = "root",
  heroText,
}: {
  colors?: string | SalonBrandColors | null;
  scope?: "root" | "preview";
  heroText?: string;
}) {
  if (!colors && !heroText) return null;
  return (
    <link
      rel="stylesheet"
      href={brandThemeHref(colors, { scope, heroText })}
    />
  );
}
