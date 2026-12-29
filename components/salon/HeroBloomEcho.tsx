"use client";

import { useLayoutEffect, useRef } from "react";
import { bindHeroBloomEcho } from "@/lib/bookslot/heroBloomEcho";

const SOURCE_FIND_FRAMES = 30;

/**
 * Live blurred fill for a contained hero clip.
 * Copies frames from the sibling sharp <video> so the lead autoplay slot stays free.
 */
export function HeroBloomEcho({ active }: { active: boolean }) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useLayoutEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas || !active) return;

    let cancelled = false;
    let frames = 0;
    let stop: () => void = () => undefined;

    const attach = () => {
      if (cancelled) return;
      const slide = host.closest("[data-hero-slide]");
      const source = slide?.querySelector<HTMLVideoElement>(".salon-hero-sharp video");
      if (!source) {
        if (frames++ < SOURCE_FIND_FRAMES) requestAnimationFrame(attach);
        return;
      }
      stop = bindHeroBloomEcho(canvas, source);
    };

    attach();

    return () => {
      cancelled = true;
      stop();
    };
  }, [active]);

  return (
    <div ref={hostRef} className="absolute inset-0 size-full">
      <canvas ref={canvasRef} className="size-full" aria-hidden />
    </div>
  );
}
