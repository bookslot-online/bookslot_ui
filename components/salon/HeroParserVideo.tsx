import { resolveBookslotSrc } from "@/lib/bookslot/assetUrl";
import { heroAutoplaySrcDoc } from "@/lib/bookslot/heroAutoplaySrcDoc";
import type { HeroFit } from "@/lib/bookslot/heroSlideLayout";

/** Server-only: parser-inserted muted autoplay. Do not import from client modules. */
export function HeroParserVideo({
  src,
  loop,
  fit = "contain",
  objectPosition,
}: {
  src: string;
  loop?: boolean;
  fit?: HeroFit;
  objectPosition?: string;
}) {
  const srcUrl = resolveBookslotSrc(src);
  const html = heroAutoplaySrcDoc({
    src: srcUrl,
    objectFit: fit === "cover" ? "cover" : "contain",
    objectPosition,
    loop,
  });
  return (
    <div
      className="absolute inset-0 size-full"
      data-hero-parser-video=""
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
