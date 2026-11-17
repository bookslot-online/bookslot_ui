"use client";

import type { UiCopy } from "@/lib/i18n/ui-strings";

export function SalonAbout({ title, about, copy }: { title: string; about: string; copy: UiCopy }) {
  if (!about.trim()) return null;
  return (
    <section id="about" className="salon-section" aria-labelledby="about-heading">
      <div className="salon-container salon-container--narrow">
        <span className="salon-section-rule" aria-hidden />
        <h2 id="about-heading" className="salon-section-title">
          {copy.about}
        </h2>
        <div className="salon-about-panel pl-6">
          <p className="salon-about-quote">{about}</p>
          <p className="mt-6 text-sm font-medium tracking-wide text-[var(--accent)]">{title}</p>
        </div>
      </div>
    </section>
  );
}