import { describe, expect, it } from "vitest";
import { isPlausiblePhone } from "./isPlausiblePhone";

describe("isPlausiblePhone", () => {
  it("accepts E.164-ish numbers", () => {
    expect(isPlausiblePhone("+380671112233")).toBe(true);
    expect(isPlausiblePhone("380 67 111 22 33")).toBe(true);
  });

  it("rejects empty or too-short values", () => {
    expect(isPlausiblePhone("")).toBe(false);
    expect(isPlausiblePhone("123")).toBe(false);
    expect(isPlausiblePhone("not-a-phone")).toBe(false);
  });
});
