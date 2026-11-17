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
        <div className="niche-marquee-track">
          {loop.map((name, index) => {
            const Icon = NICHE_ICONS[index % NICHE_ICONS.length] ?? Hand;
            const clone = index >= niches.length;
            return (
              <div
                key={`${name}-${index}`}
                data-marquee-clone={clone ? "true" : undefined}
                className="niche-marquee-card box-border flex h-[6.75rem] w-[9.25rem] shrink-0 flex-col gap-3 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)] p-4 text-[0.8125rem] font-semibold leading-snug"
                aria-hidden={clone || undefined}
              >
                <Icon className="size-5 text-[var(--accent)]" aria-hidden />
                <span>{name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
