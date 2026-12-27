import { Facebook, Instagram, Youtube } from "lucide-react";
import type { SalonSocialId } from "@/lib/bookslot/socialLinks";

function Glyph({ path, size }: { path: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d={path} />
    </svg>
  );
}

export function SalonSocialIcon({ id, size = 16 }: { id: SalonSocialId; size?: number }) {
  switch (id) {
    case "instagram":
      return <Instagram size={size} strokeWidth={1.75} aria-hidden />;
    case "threads":
      return (
        <Glyph
          size={size}
          path="M16.5 3.2c2.4 1.3 3.8 3.6 4.2 6.7l-2 .5c-.3-2.4-1.3-4-3-4.9-1.5-.8-3.4-.8-5.1 0-2.3 1.2-3.6 3.6-3.6 6.5s1.3 5.3 3.6 6.5c1.7.8 3.6.8 5.1 0 1.7-.9 2.7-2.5 3-4.9l2 .5c-.4 3.1-1.8 5.4-4.2 6.7-2.2 1.2-4.8 1.2-7.1 0C6.4 19.2 4.5 15.8 4.5 12s1.9-7.2 5-8.8c2.2-1.2 4.8-1.2 7 0Z"
        />
      );
    case "facebook":
      return <Facebook size={size} strokeWidth={1.75} aria-hidden />;
    case "youtube":
      return <Youtube size={size} strokeWidth={1.75} aria-hidden />;
    case "tiktok":
      return (
        <Glyph
          size={size}
          path="M14.5 3c.4 2.6 1.9 4.4 4.5 4.7v3.1c-1.5 0-2.9-.5-4.1-1.3v6.8c0 3.5-2.8 6.4-6.4 6.7A6.7 6.7 0 0 1 3.2 14c.4-3.4 3.4-5.9 6.8-5.6v3.2c-.4-.1-.8-.1-1.2 0a3.4 3.4 0 1 0 3.5 3.4V3h2.2Z"
        />
      );
    case "pinterest":
      return (
        <Glyph
          size={size}
          path="M12 3a9 9 0 0 0-3.3 17.4c-.1-.7-.2-1.8 0-2.6l1.2-5.1s-.3-.6-.3-1.5c0-1.4.8-2.5 1.8-2.5.9 0 1.3.6 1.3 1.4 0 .9-.6 2.2-.9 3.4-.2 1 .5 1.8 1.5 1.8 1.8 0 3.2-1.9 3.2-4.6 0-2.4-1.7-4.1-4.2-4.1-2.9 0-4.6 2.1-4.6 4.4 0 .9.3 1.8.8 2.3.1.1.1.2.1.3l-.3 1.1c0 .2-.2.2-.4.1-1.4-.6-2.3-2.6-2.3-4.2 0-3.4 2.5-6.5 7.1-6.5 3.7 0 6.6 2.7 6.6 6.2 0 3.7-2.3 6.7-5.6 6.7-1.1 0-2.1-.6-2.5-1.2l-.7 2.6c-.2.9-.9 2-1.3 2.7A9 9 0 1 0 12 3Z"
        />
      );
    case "telegram":
      return (
        <Glyph
          size={size}
          path="M20.7 4.3 17.4 20c-.2.9-1 1.2-1.8.7l-4.4-3.2-2.1 2.1c-.2.2-.5.4-.8.4l.3-4.6 8.4-7.6c.4-.3 0-.5-.5-.2l-10.4 6.5-4.5-1.4c-1-.3-1-.9.2-1.4L19.3 3.5c.8-.3 1.6.2 1.4.8Z"
        />
      );
    case "x":
      return (
        <Glyph
          size={size}
          path="M17.6 3.5h2.7l-5.9 6.7 7 9.3h-5.5l-4.3-5.6-4.9 5.6H4l6.3-7.2L3.6 3.5h5.6l3.9 5.1 4.5-5.1Zm-1 14.1h1.5L7.5 5.1H5.9l10.7 12.5Z"
        />
      );
    case "whatsapp":
      return (
        <Glyph
          size={size}
          path="M12 3.1A8.8 8.8 0 0 0 4.7 16.4L3.6 20.5l4.2-1.1A8.8 8.8 0 1 0 12 3.1Zm5 12.2c-.2.6-1.2 1.1-1.6 1.1-.4 0-.9.2-3-.8-2.5-1.2-4.1-3.9-4.2-4.1-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2 0 .4-.1.5l-.3.4c-.2.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.2 1.3 2.5 1.5.3.1.5.1.7-.1l.9-1.2c.2-.2.4-.2.6-.1l2 .9c.3.1.4.2.5.3 0 .4-.1 1.1-.6 1.6Z"
        />
      );
    default:
      return null;
  }
}
