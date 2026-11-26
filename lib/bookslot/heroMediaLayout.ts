import { isHeroVideo } from "./assetUrl";

export function heroMediaLayers(src: string, active: boolean): {
  bloom: boolean;
  sharpFit: "contain";
  kenBurns: boolean;
} {
  const video = isHeroVideo(src);
  return {
    bloom: !video,
    sharpFit: "contain",
    kenBurns: !video && active,
  };
}
