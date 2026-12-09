import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchJSON } = vi.hoisted(() => ({ fetchJSON: vi.fn() }));

vi.mock("@/lib/api", () => ({ fetchJSON }));

import { submitPrivacyDeletionRequest } from "./privacyDeletionApi";

describe("privacyDeletionApi", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue({ id: "del_1", createdAt: "2026-12-09T12:00:00Z" });
  });

  it("POSTs a guest deletion request to the public endpoint", async () => {
    await submitPrivacyDeletionRequest({
      hostLabel: "velvetnails",
      phone: "+380501112233",
      name: "Anna",
      message: "Please delete",
    });

    expect(fetchJSON).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/v1\/bookslot\/public\/privacy-deletion-requests$/),
      {
        method: "POST",
        body: JSON.stringify({
          hostLabel: "velvetnails",
          phone: "+380501112233",
          name: "Anna",
          message: "Please delete",
        }),
      },
    );
  });
});
