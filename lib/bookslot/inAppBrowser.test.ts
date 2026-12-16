import { describe, expect, it } from "vitest";
import { isInAppBrowser } from "./inAppBrowser";

describe("isInAppBrowser", () => {
  it("detects Instagram and Facebook in-app UAs", () => {
    expect(isInAppBrowser("Mozilla/5.0 Instagram 300.0.0")).toBe(true);
    expect(isInAppBrowser("FBAN/FBIOS")).toBe(true);
    expect(isInAppBrowser("Mozilla FBAV/1.0")).toBe(true);
  });

  it("detects Android WebView", () => {
    expect(isInAppBrowser("Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36")).toBe(true);
  });

  it("detects Telegram in-app UAs", () => {
    expect(isInAppBrowser("Mozilla/5.0 (iPhone) Telegram/10.0")).toBe(true);
    expect(isInAppBrowser("Mozilla/5.0 TelegramBot")).toBe(true);
  });

  it("lets Safari and Chrome through", () => {
    expect(isInAppBrowser("Mozilla/5.0 (iPhone; CPU iPhone OS 18_0) AppleWebKit/605.1.15 Version/18.0 Safari/604.1")).toBe(
      false,
    );
    expect(isInAppBrowser("Mozilla/5.0 Chrome/120.0.0.0 Safari/537.36")).toBe(false);
    expect(isInAppBrowser("")).toBe(false);
    expect(isInAppBrowser(null)).toBe(false);
  });
});
