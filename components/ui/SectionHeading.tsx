export function SectionHeading({
  eyebrow,
  title,
  description,
  className = "",
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}) {
  return (
    <header className={`space-y-2 ${className}`}>
      {eyebrow ? <p className="section-label">{eyebrow}</p> : null}
      <h2 className="section-title">{title}</h2>
      {description ? <p className="max-w-2xl text-base text-muted-foreground">{description}</p> : null}
    </header>
  );
}