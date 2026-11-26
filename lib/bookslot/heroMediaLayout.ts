import { isHeroVideo } from "./assetUrl";
import { normalizeHeroFit, type HeroFit } from "./heroSlideLayout";

export function heroMediaLayers(
  src: string,
  active: boolean,
  fit?: HeroFit | string | null,
): {
  bloom: boolean;
  sharpFit: HeroFit;
  kenBurns: boolean;
} {
  const video = isHeroVideo(src);
  const sharpFit = normalizeHeroFit(fit);
  return {
    bloom: !video && sharpFit === "contain",
    sharpFit,
    kenBurns: !video && sharpFit === "contain" && active,
  };
}
