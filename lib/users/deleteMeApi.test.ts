import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchJSON } = vi.hoisted(() => ({ fetchJSON: vi.fn() }));

vi.mock("@/lib/api", () => ({ fetchJSON }));

import { deleteMe } from "./deleteMeApi";

describe("deleteMeApi", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue(undefined);
  });

  it("DELETEs /api/v1/users/me and lets 401 redirect to login", async () => {
    await deleteMe();

    expect(fetchJSON).toHaveBeenCalledTimes(1);
    expect(fetchJSON).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/v1\/users\/me$/),
      { method: "DELETE" },
    );
    expect(fetchJSON.mock.calls[0]).toHaveLength(2);
  });
});
