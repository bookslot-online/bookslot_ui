import { describe, expect, it } from "vitest";
import { USERS_ME_PATH } from "./meApi";

describe("meApi", () => {
  it("targets the sushiboss current-user path", () => {
    expect(USERS_ME_PATH).toBe("/api/v1/users/me");
  });
});
