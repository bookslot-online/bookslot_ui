import { BookslotImage } from "@/components/public/BookslotImage";
import { salonMarkLetter } from "@/lib/bookslot/salonTab";

export function SalonBrandMark({
  title,
  logoUrl,
  sizeClass = "size-9",
  sizes = "36px",
  priority,
}: {
  title: string;
  logoUrl?: string | null;
  sizeClass?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (logoUrl) {
    return (
      <span className={`salon-logo-ring relative ${sizeClass} overflow-hidden rounded-full`} aria-hidden>
        <BookslotImage src={logoUrl} alt="" sizes={sizes} fit="contain" priority={priority} />
      </span>
    );
  }

  return (
    <span
      className={`salon-logo-ring salon-initial-mark grid ${sizeClass} place-items-center rounded-full bg-[var(--accent)] text-sm font-semibold text-[var(--accent-foreground)]`}
      aria-hidden
    >
      {salonMarkLetter(title)}
    </span>
  );
}
