import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchJSON } = vi.hoisted(() => ({ fetchJSON: vi.fn() }));

vi.mock("@/lib/api", () => ({ fetchJSON }));

import { submitContentReport } from "./contentReportApi";

describe("contentReportApi", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue({ id: "rep_1", createdAt: "2026-12-09T12:00:00Z" });
  });

  it("POSTs a content report to the public endpoint", async () => {
    await submitContentReport({
      hostLabel: "velvetnails",
      url: "https://velvetnails.bookslot.online/",
      kind: "copyright",
      email: "guest@example.com",
      details: "This photo is mine",
    });

    expect(fetchJSON).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/v1\/bookslot\/public\/content-reports$/),
      {
        method: "POST",
        body: JSON.stringify({
          hostLabel: "velvetnails",
          url: "https://velvetnails.bookslot.online/",
          kind: "copyright",
          email: "guest@example.com",
          details: "This photo is mine",
        }),
      },
    );
  });
});
