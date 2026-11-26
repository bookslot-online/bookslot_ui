import { salonSocialLinks, type SalonSocialHandles } from "@/lib/bookslot/socialLinks";
import { SalonSocialIcon } from "./SalonSocialIcons";

export function SalonSocialLinks(handles: SalonSocialHandles) {
  const items = salonSocialLinks(handles);
  if (!items.length) return null;

  return (
    <nav className="mt-4 flex flex-wrap items-center gap-2" aria-label="Social">
      {items.map((item) => (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noreferrer"
          className="inline-flex size-10 items-center justify-center rounded-full border border-[var(--surface-border)] bg-[color-mix(in_srgb,var(--surface)_80%,transparent)] text-foreground transition hover:border-[var(--accent)] hover:text-[var(--accent)]"
          aria-label={`${item.label}${item.value ? ` ${item.value}` : ""}`}
        >
          <SalonSocialIcon id={item.id} size={18} />
        </a>
      ))}
    </nav>
  );
}
