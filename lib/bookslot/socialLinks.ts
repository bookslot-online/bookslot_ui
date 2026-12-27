export function normalizeSocialHandle(raw: string | null | undefined): string {
  const value = raw?.trim() ?? "";
  if (!value) return "";
  try {
    if (/^https?:\/\//i.test(value)) {
      const url = new URL(value);
      const last = url.pathname.split("/").filter(Boolean).pop() ?? "";
      return last.replace(/^@/, "");
    }
  } catch {
    /* fall through */
  }
  return value.replace(/^@/, "").replace(/\/+$/, "");
}

export function optionalInstagramHandle(raw: string | null | undefined): string | undefined {
  const handle = normalizeSocialHandle(raw);
  return handle || undefined;
}

function profileUrl(
  handle: string | null | undefined,
  build: (id: string) => string,
): string | null {
  const raw = handle?.trim() ?? "";
  if (!raw) return null;
  if (/^https?:\/\//i.test(raw)) return raw;
  const id = normalizeSocialHandle(raw);
  return id ? build(id) : null;
}

export function instagramUrl(handle: string | null | undefined): string | null {
  return profileUrl(handle, (id) => `https://www.instagram.com/${id}`);
}

export function threadsUrl(handle: string | null | undefined): string | null {
  return profileUrl(handle, (id) => `https://www.threads.net/@${id}`);
}

export function facebookUrl(handle: string | null | undefined): string | null {
  return profileUrl(handle, (id) => `https://www.facebook.com/${id}`);
}

export function tiktokUrl(handle: string | null | undefined): string | null {
  return profileUrl(handle, (id) => `https://www.tiktok.com/@${id}`);
}

export function youtubeUrl(handle: string | null | undefined): string | null {
  return profileUrl(handle, (id) => `https://www.youtube.com/@${id}`);
}

export function pinterestUrl(handle: string | null | undefined): string | null {
  return profileUrl(handle, (id) => `https://www.pinterest.com/${id}`);
}

export function telegramUrl(handle: string | null | undefined): string | null {
  return profileUrl(handle, (id) => `https://t.me/${id}`);
}

export function xUrl(handle: string | null | undefined): string | null {
  return profileUrl(handle, (id) => `https://x.com/${id}`);
}

export function whatsappUrl(phone: string | null | undefined): string | null {
  const digits = phone?.replace(/\D/g, "") ?? "";
  return digits ? `https://wa.me/${digits}` : null;
}

export type SalonSocialId =
  | "instagram"
  | "threads"
  | "facebook"
  | "tiktok"
  | "youtube"
  | "pinterest"
  | "telegram"
  | "x"
  | "whatsapp";

export type SalonSocialLink = {
  id: SalonSocialId;
  label: string;
  href: string;
  value: string | null;
};

export type SalonSocialHandles = {
  instagram?: string | null;
  threads?: string | null;
  facebook?: string | null;
  tiktok?: string | null;
  youtube?: string | null;
  pinterest?: string | null;
  telegram?: string | null;
  x?: string | null;
  whatsapp?: string | null;
};

function atHandle(raw: string | null | undefined): string | null {
  const id = normalizeSocialHandle(raw);
  return id ? `@${id}` : null;
}

export function salonSocialLinks(handles: SalonSocialHandles): SalonSocialLink[] {
  const rows: Array<{
    id: SalonSocialId;
    label: string;
    href: string | null;
    value: string | null;
  }> = [
    { id: "instagram", label: "Instagram", href: instagramUrl(handles.instagram), value: atHandle(handles.instagram) },
    { id: "threads", label: "Threads", href: threadsUrl(handles.threads), value: atHandle(handles.threads) },
    { id: "facebook", label: "Facebook", href: facebookUrl(handles.facebook), value: normalizeSocialHandle(handles.facebook) || null },
    { id: "tiktok", label: "TikTok", href: tiktokUrl(handles.tiktok), value: atHandle(handles.tiktok) },
    { id: "youtube", label: "YouTube", href: youtubeUrl(handles.youtube), value: atHandle(handles.youtube) },
    { id: "pinterest", label: "Pinterest", href: pinterestUrl(handles.pinterest), value: atHandle(handles.pinterest) },
    { id: "telegram", label: "Telegram", href: telegramUrl(handles.telegram), value: atHandle(handles.telegram) },
    { id: "x", label: "X", href: xUrl(handles.x), value: atHandle(handles.x) },
    { id: "whatsapp", label: "WhatsApp", href: whatsappUrl(handles.whatsapp), value: handles.whatsapp?.trim() || null },
  ];
  return rows.filter((row): row is SalonSocialLink => Boolean(row.href));
}
