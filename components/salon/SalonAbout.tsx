"use client";

import { aboutToDisplayHtml, isAboutEmpty } from "@/lib/bookslot/richText";
import type { UiCopy } from "@/lib/i18n/ui-strings";

export function SalonAbout({ title, about, copy }: { title: string; about: string; copy: UiCopy }) {
  const html = aboutToDisplayHtml(about);
  if (isAboutEmpty(html)) return null;
  return (
    <section id="about" className="salon-section" aria-labelledby="about-heading">
      <div className="salon-container">
        <p className="section-label">{copy.about}</p>
        <h2 id="about-heading" className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">
          {title}
        </h2>
        <div className="salon-about-panel mt-8">
          <div className="salon-about-body" dangerouslySetInnerHTML={{ __html: html }} />
        </div>
      </div>
    </section>
  );
}
