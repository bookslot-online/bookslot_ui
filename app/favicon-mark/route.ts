import { headers } from "next/headers";
import { connection } from "next/server";
import { hostMarkIcoResponse } from "@/lib/bookslot/hostMarkPng";

/** Browsers still request `/favicon.ico`; BMP ICO so WebKit / DuckDuckGo can paint it. */
export async function GET() {
  await connection();
  const hostLabel = (await headers()).get("x-bookslot-host-label");
  return hostMarkIcoResponse(hostLabel);
}
