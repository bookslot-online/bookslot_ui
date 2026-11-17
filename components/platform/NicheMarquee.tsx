"use client";

import {
  Camera,
  Clapperboard,
  Dumbbell,
  Eye,
  Flower2,
  GraduationCap,
  Hand,
  HeartPulse,
  Landmark,
  Music,
  Palette,
  Salad,
  Scissors,
  Sparkles,
  Sun,
  UserRound,
  Video,
  WandSparkles,
} from "lucide-react";

const NICHE_ICONS = [
  Hand,
  Sparkles,
  Eye,
  WandSparkles,
  Palette,
  Scissors,
  Scissors,
  Flower2,
  HeartPulse,
  Sun,
  Camera,
  Clapperboard,
  GraduationCap,
  UserRound,
  Dumbbell,
  HeartPulse,
  Salad,
  Music,
  Landmark,
  Video,
] as const;

export function NicheMarquee({
  title,
  niches,
}: {
  title: string;
  niches: readonly string[];
}) {
  const loop = [...niches, ...niches];

  return (
    <section className="py-16" aria-labelledby="niches-title">
      <div className="mx-auto max-w-[70rem] px-4 md:px-8">
        <h2 id="niches-title" className="section-title">
          {title}
        </h2>
      </div>
      <div className="niche-marquee mt-8">
        <ul className="niche-marquee-track">
          {loop.map((name, index) => {
            const Icon = NICHE_ICONS[index % NICHE_ICONS.length] ?? Hand;
            const clone = index >= niches.length;
            return (
              <li
                key={`${name}-${index}`}
                data-marquee-clone={clone ? "true" : undefined}
                className="glass-panel flex min-w-[9.5rem] shrink-0 flex-col gap-4 rounded-2xl p-4"
                aria-hidden={clone || undefined}
              >
                <Icon className="size-6 text-[var(--accent)]" aria-hidden />
                <span className="text-sm font-semibold">{name}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
