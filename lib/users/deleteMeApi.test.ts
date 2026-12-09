import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchJSON } = vi.hoisted(() => ({ fetchJSON: vi.fn() }));

vi.mock("@/lib/api", () => ({ fetchJSON }));

import { deleteMe } from "./deleteMeApi";

describe("deleteMeApi", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue(undefined);
  });

  it("DELETEs /api/v1/users/me with the same auth skip as meApi", async () => {
    await deleteMe();

    expect(fetchJSON).toHaveBeenCalledTimes(1);
    expect(fetchJSON).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/v1\/users\/me$/),
      { method: "DELETE" },
      true,
    );
  });
});
