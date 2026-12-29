import { describe, expect, it } from "vitest";
import { APP_LOCALES } from "./locales";
import { uiStrings } from "./ui-strings";

const BOOKING_ERROR_KEYS = [
  "errGeneric",
  "errRateLimited",
  "errSlotConflict",
  "errBeyondLead",
  "errPast",
  "errOutsideHours",
  "errDurationInvalid",
  "errOptionRequired",
] as const;

describe("uiStrings", () => {
  it("includes {time} in errRateLimited for en, uk, and ru", () => {
    for (const locale of ["en", "uk", "ru"] as const) {
      expect(uiStrings(locale).errRateLimited).toContain("{time}");
    }
  });

  it("provides booking error copy for every locale", () => {
    for (const locale of APP_LOCALES) {
      const copy = uiStrings(locale);
      for (const key of BOOKING_ERROR_KEYS) {
        expect(copy[key]?.length, `${locale}.${key}`).toBeGreaterThan(0);
      }
      expect(copy.phoneInvalid?.length, `${locale}.phoneInvalid`).toBeGreaterThan(0);
    }
  });

  it("has distinct EN and UK beyond-lead messages", () => {
    expect(uiStrings("en").errBeyondLead).toContain("booking window");
    expect(uiStrings("uk").errBeyondLead).toMatch(/запис/u);
  });

  it("localizes the native required-field message", () => {
    expect(uiStrings("uk").fieldRequired).toMatch(/заповн/iu);
    expect(uiStrings("uk").fieldRequired).not.toMatch(/fill out/i);
    expect(uiStrings("en").fieldRequired.toLowerCase()).toMatch(/fill out this field/);
    for (const locale of APP_LOCALES) {
      expect(uiStrings(locale).fieldRequired.length, `${locale}.fieldRequired`).toBeGreaterThan(0);
    }
  });

  it("marks Instagram as optional on the booking contact step", () => {
    expect(uiStrings("uk").instagram).toMatch(/Instagram/i);
    expect(uiStrings("uk").instagramOptional).toMatch(/необов/iu);
    expect(uiStrings("en").instagramOptional.toLowerCase()).toMatch(/optional/);
    for (const locale of APP_LOCALES) {
      expect(uiStrings(locale).instagram.length, `${locale}.instagram`).toBeGreaterThan(0);
      expect(uiStrings(locale).instagramOptional.length, `${locale}.instagramOptional`).toBeGreaterThan(0);
      expect(uiStrings(locale).instagramPlaceholder, `${locale}.instagramPlaceholder`).toBe("@username");
      expect(uiStrings(locale).instagramHint.length, `${locale}.instagramHint`).toBeGreaterThan(0);
    }
  });

  it("includes guest booking consent copy in every locale", () => {
    expect(uiStrings("en").bookingConsent).toBe(
      "I agree that this salon and Bookslot may use my name, phone, and Instagram if I add it to make this appointment.",
    );
    for (const locale of APP_LOCALES) {
      expect(uiStrings(locale).bookingConsent.length, `${locale}.bookingConsent`).toBeGreaterThan(0);
    }
    expect(uiStrings("pt-BR").bookingConsent).not.toBe(uiStrings("es").bookingConsent);
  });

  it("includes booking-question step copy in every locale", () => {
    const keys = [
      "stepBookingQuestions",
      "bookingQuestionsRequired",
      "bookingQuestionsOptional",
      "errBookingAnswerRequired",
    ] as const;
    for (const locale of APP_LOCALES) {
      const copy = uiStrings(locale);
      for (const key of keys) {
        expect(copy[key]?.length, `${locale}.${key}`).toBeGreaterThan(0);
      }
    }
    expect(uiStrings("uk").stepBookingQuestions).toMatch(/детал/iu);
    expect(uiStrings("en").stepBookingQuestions.toLowerCase()).toContain("details");
    const latin = ["en", "de", "fr", "es", "pt-BR", "cs", "pl"] as const;
    const cyrillic = /[\u0400-\u04FF]/;
    for (const locale of latin) {
      const copy = uiStrings(locale);
      for (const key of keys) {
        expect(copy[key], `${locale}.${key}`).not.toMatch(cyrillic);
      }
    }
  });

  it("explains that a booking lands in the studio calendar", () => {
    expect(uiStrings("uk").bookingAppearsInCalendar).toMatch(/студі/iu);
    expect(uiStrings("uk").bookingAppearsInCalendar).not.toMatch(/салон/u);
    expect(uiStrings("en").bookingAppearsInCalendar.toLowerCase()).toMatch(/studio/);
    expect(uiStrings("en").bookingAppearsInCalendar.toLowerCase()).toMatch(/calendar/);
    expect(uiStrings("uk").thanks).not.toMatch(/прийнято/u);
    expect(uiStrings("uk").bookingAppearsInCalendar).not.toMatch(/напиш/u);
    expect(uiStrings("uk").bookingRefLabel.length).toBeGreaterThan(0);
  });
});