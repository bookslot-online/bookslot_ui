import { describe, expect, it } from "vitest";
import { storefrontHeroCopy } from "./storefrontHeroCopy";

const workspace = {
  titlesByLocale: { cs: "Kadeřnictví Praha" },
  cityByLocale: { cs: "Hlavní město Praha" },
  city: "Praha",
  taglineByLocale: { cs: "Klíd" },
  heroKickerByLocale: { cs: "Prémiové studio" },
  heroHintByLocale: { cs: "Vyberte službu, čas a potvrďte – trvá to zhruba minutu." },
  heroKickerEnabled: true,
  heroTaglineEnabled: true,
  heroHintEnabled: true,
};

describe("storefrontHeroCopy", () => {
  it("uses built-in hint and hides slogan when the visitor locale has no owner copy", () => {
    const copy = storefrontHeroCopy(workspace, "uk", { flowHint: "Оберіть послугу", heroKicker: "Преміум-студія" });
    expect(copy.title).toBe("Kadeřnictví Praha");
    expect(copy.city).toBe("Praha");
    expect(copy.tagline).toBe("");
    expect(copy.heroKicker).toBe("");
    expect(copy.flowHint).toBe("Оберіть послугу");
  });

  it("uses this locale's owner strings when present", () => {
    const copy = storefrontHeroCopy(
      {
        ...workspace,
        titlesByLocale: { uk: "Перукарня Прага", cs: "Kadeřnictví Praha" },
        cityByLocale: { uk: "Прага", cs: "Hlavní město Praha" },
        taglineByLocale: { uk: "Спокій" },
        heroKickerByLocale: { uk: "Преміум-студія" },
        heroHintByLocale: { uk: "Оберіть послугу, час і підтвердіть." },
      },
      "uk",
      { flowHint: "fallback", heroKicker: "fallback" },
    );
    expect(copy.title).toBe("Перукарня Прага");
    expect(copy.city).toBe("Прага");
    expect(copy.tagline).toBe("Спокій");
    expect(copy.heroKicker).toBe("Преміум-студія");
    expect(copy.flowHint).toBe("Оберіть послугу, час і підтвердіть.");
  });

  it("shows the built-in hint on a newly created workspace with no owner copy", () => {
    const copy = storefrontHeroCopy(
      { heroHintEnabled: true, heroHintByLocale: {} },
      "uk",
      { flowHint: "Оберіть послугу, час і підтвердіть — хвилина часу.", heroKicker: "" },
    );
    expect(copy.flowHint).toBe("Оберіть послугу, час і підтвердіть — хвилина часу.");
  });

  it("shows the built-in hint when this locale's override is a blank translation slot", () => {
    const copy = storefrontHeroCopy(
      { ...workspace, heroHintByLocale: { uk: "", cs: workspace.heroHintByLocale.cs } },
      "uk",
      { flowHint: "Оберіть послугу, час і підтвердіть — хвилина часу.", heroKicker: "Преміум-студія" },
    );
    expect(copy.flowHint).toBe("Оберіть послугу, час і підтвердіть — хвилина часу.");
  });
});
