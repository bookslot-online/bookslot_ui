import { headers } from "next/headers";
import { connection } from "next/server";
import { hostMarkPngResponse } from "@/lib/bookslot/hostMarkPng";
import { TAB_ICON_SIZE } from "@/lib/bookslot/salonLetterMarkImage";

/** Browsers still request `/favicon.ico`; serve the circular PNG so corners stay transparent. */
export async function GET() {
  await connection();
  const hostLabel = (await headers()).get("x-bookslot-host-label");
  return hostMarkPngResponse(hostLabel, TAB_ICON_SIZE);
}
