import { NextRequest, NextResponse } from "next/server";

const HEX = /^#[0-9a-fA-F]{6}$/;

function hexParam(value: string | null): string | null {
  if (!value) return null;
  const normalized = value.startsWith("#") ? value : `#${value}`;
  return HEX.test(normalized) ? normalized.toLowerCase() : null;
}

export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const al = hexParam(q.get("al"));
  const ad = hexParam(q.get("ad"));
  const fl = hexParam(q.get("fl"));
  const fd = hexParam(q.get("fd"));
  const ht = hexParam(q.get("ht"));
  const plaque = q.get("hp") === "dark" ? "#1a1410" : "#fffdf9";
  const hero =
    ht == null
      ? ""
      : `.salon-hero{--hero-text:${ht};--hero-plaque:${plaque};--hero-text-muted:color-mix(in srgb, ${ht} 86%, transparent);--hero-text-faint:color-mix(in srgb, ${ht} 68%, transparent);--hero-kicker:color-mix(in srgb, var(--accent) 42%, ${ht});--hero-title-shadow:${
          plaque === "#1a1410" ? "0 12px 40px color-mix(in srgb, #14110f 45%, transparent)" : "none"
        }}`;
  const hasBrand = Boolean(al && ad && fl && fd);
  if (!hasBrand && !hero) {
    return new NextResponse("/* invalid brand theme */\n", {
      status: 400,
      headers: { "Content-Type": "text/css; charset=utf-8" },
    });
  }
  const scope = q.get("scope") === "preview" ? ".salon-brand-preview" : ":root, .salon-brand-themed";
  const brand = hasBrand
    ? `${scope}{--salon-accent-light:${al};--salon-accent-dark:${ad};--salon-accent-fg-light:${fl};--salon-accent-fg-dark:${fd}}`
    : "";
  const css = `${brand}${hero}\n`;
  return new NextResponse(css, {
    headers: {
      "Content-Type": "text/css; charset=utf-8",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
