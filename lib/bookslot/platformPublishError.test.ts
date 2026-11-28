import { describe, expect, it } from "vitest";
import { ApiRequestError } from "@/lib/api";
import { platformPublishErrorMessage } from "./platformPublishError";

describe("platformPublishErrorMessage", () => {
  it("maps treatments_required to services hint", () => {
    const err = new ApiRequestError("treatments_required", 400);
    expect(platformPublishErrorMessage(err, "fail", "need services")).toBe("need services");
  });

  it("falls back on unknown errors", () => {
    expect(platformPublishErrorMessage(new Error("x"), "fail", "need services")).toBe("fail");
  });
});