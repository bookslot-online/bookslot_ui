import { describe, expect, it } from "vitest";
import {
  DEFAULT_SERVICE_CURRENCY,
  defaultCurrencyForLocale,
  normalizeCurrency,
  overrideOrNull,
  resolveDisplayCurrency,
} from "./currency";

describe("normalizeCurrency", () => {
  it("uppercases ISO codes and falls back to CZK", () => {
    expect(normalizeCurrency("eur")).toBe("EUR");
    expect(normalizeCurrency(" UAH ")).toBe("UAH");
    expect(normalizeCurrency("")).toBe(DEFAULT_SERVICE_CURRENCY);
    expect(normalizeCurrency("nope")).toBe(DEFAULT_SERVICE_CURRENCY);
  });
});

describe("resolveDisplayCurrency", () => {
  it("uses the service override when present", () => {
    expect(resolveDisplayCurrency("CZK", "eur")).toBe("EUR");
    expect(resolveDisplayCurrency("UAH", null)).toBe("UAH");
    expect(resolveDisplayCurrency(null, null)).toBe("CZK");
  });

  it("keeps the workspace default when treatment currency is missing", () => {
    expect(resolveDisplayCurrency("UAH", undefined)).toBe("UAH");
    expect(resolveDisplayCurrency("UAH", "")).toBe("UAH");
  });
});

describe("overrideOrNull", () => {
  it("stores null when the selected currency matches the workspace default", () => {
    expect(overrideOrNull("CZK", "czk")).toBeNull();
    expect(overrideOrNull("PLN", "CZK")).toBe("PLN");
  });
});

describe("defaultCurrencyForLocale", () => {
  it("maps uk and ru to UAH, cs to CZK, en and others to EUR", () => {
    expect(defaultCurrencyForLocale("uk")).toBe("UAH");
    expect(defaultCurrencyForLocale("ru")).toBe("UAH");
    expect(defaultCurrencyForLocale("cs")).toBe("CZK");
    expect(defaultCurrencyForLocale("en")).toBe("EUR");
    expect(defaultCurrencyForLocale("de")).toBe("EUR");
    expect(defaultCurrencyForLocale("fr")).toBe("EUR");
  });
});
