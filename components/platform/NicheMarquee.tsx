import { PLATFORM_PROFESSIONS } from "@/lib/i18n/platform-professions";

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
            const profession = PLATFORM_PROFESSIONS[index % PLATFORM_PROFESSIONS.length];
            const Icon = profession?.icon;
            const clone = index >= niches.length;
            return (
              <div
                key={`${name}-${index}`}
                data-marquee-clone={clone ? "true" : undefined}
                className="niche-marquee-card"
                aria-hidden={clone || undefined}
              >
                {Icon ? <Icon className="size-5 shrink-0 text-[var(--accent)]" aria-hidden /> : null}
                <span>{name}</span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
