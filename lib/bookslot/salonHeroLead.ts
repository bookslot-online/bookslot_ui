import { isHeroVideo } from "@/lib/bookslot/assetUrl";
import { uniqueAssetPaths } from "@/lib/bookslot/uniqueAssetPaths";
import { heroMediaLayers } from "@/lib/bookslot/heroMediaLayout";
import {
  alignHeroSlideLayouts,
  defaultHeroSlideLayout,
  heroFocusStyle,
  type HeroFit,
} from "@/lib/bookslot/heroSlideLayout";
import type { WorkspacePublicDto } from "@/lib/bookslot/types";

export function salonHeroSlides(workspace: Pick<WorkspacePublicDto, "heroAssetPath" | "heroAssetPaths">): string[] {
  const listed = uniqueAssetPaths(workspace.heroAssetPaths ?? []);
  if (listed.length) return listed;
  return workspace.heroAssetPath ? uniqueAssetPaths([workspace.heroAssetPath]) : [];
}

export function salonHeroLeadVideoProps(workspace: WorkspacePublicDto): {
  src: string;
  loop: boolean;
  fit: HeroFit;
  objectPosition?: string;
} | null {
  const slides = salonHeroSlides(workspace);
  const first = slides[0];
  if (!first || !isHeroVideo(first)) return null;
  const layouts = alignHeroSlideLayouts(slides.length, workspace.heroSlideLayouts);
  const layout = layouts[0] ?? defaultHeroSlideLayout();
  const layers = heroMediaLayers(first, true, layout.fit);
  const position = layers.sharpFit === "cover" ? heroFocusStyle(layout.focusX, layout.focusY) : undefined;
  return {
    src: first,
    loop: slides.length < 2,
    fit: layers.sharpFit,
    objectPosition: position?.objectPosition,
  };
}
