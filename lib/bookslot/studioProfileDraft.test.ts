import { describe, expect, it } from "vitest";
import { studioProfileDraftSnapshot, type StudioProfileDraft } from "./studioProfileDraft";

const base: StudioProfileDraft = {
  title: "Velvet",
  titlesByLocale: { uk: "Velvet" },
  cityByLocale: {},
  taglineByLocale: {},
  heroKickerByLocale: {},
  heroHintByLocale: {},
  aboutByLocale: {},
  manualLocalesByField: {},
  about: "Hi",
  tagline: "",
  heroKicker: "",
  heroHint: "",
  heroKickerEnabled: false,
  heroHintEnabled: true,
  heroTaglineEnabled: true,
  heroTextMode: "glass",
  heroTextSize: "m",
  phone: "",
  addressLine: "",
  city: "",
  mapsPlaceId: "",
  instagram: "",
  threads: "",
  facebook: "",
  tiktok: "",
  youtube: "",
  pinterest: "",
  telegram: "",
  xHandle: "",
  whatsapp: "",
  currency: "CZK",
  brandColors: { accentColorHex: "#c9a27a" },
};

describe("studioProfileDraftSnapshot", () => {
  it("stays stable for the same draft", () => {
    expect(studioProfileDraftSnapshot(base)).toBe(studioProfileDraftSnapshot({ ...base }));
  });

  it("changes when a saved field changes", () => {
    expect(studioProfileDraftSnapshot({ ...base, title: "Other" })).not.toBe(
      studioProfileDraftSnapshot(base),
    );
  });

  it("changes when slogan visibility changes", () => {
    expect(studioProfileDraftSnapshot({ ...base, heroTaglineEnabled: false })).not.toBe(
      studioProfileDraftSnapshot(base),
    );
  });

  it("changes when an English translation is edited", () => {
    expect(
      studioProfileDraftSnapshot({
        ...base,
        titlesByLocale: { uk: "Velvet", en: "Hairdresser" },
      }),
    ).not.toBe(studioProfileDraftSnapshot(base));
  });
});
