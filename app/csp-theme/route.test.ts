import { describe, expect, it } from "vitest";
import { GET } from "./route";
import { NextRequest } from "next/server";

function req(query: string) {
  return GET(new NextRequest(`http://localhost/csp-theme?${query}`));
}

describe("GET /csp-theme", () => {
  it("emits brand CSS variables for a valid palette", async () => {
    const res = await req("al=c9a27a&ad=d9b48a&fl=1a1410&fd=fffdf9");
    expect(res.status).toBe(200);
    expect(res.headers.get("Content-Type")).toContain("text/css");
    const body = await res.text();
    expect(body).toContain("--salon-accent-light:#c9a27a");
    expect(body).not.toContain("<");
  });

  it("rejects non-hex values", async () => {
    const res = await req("al=red&ad=d9b48a&fl=1a1410&fd=fffdf9");
    expect(res.status).toBe(400);
  });
});
