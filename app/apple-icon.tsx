import { headers } from "next/headers";
import { connection } from "next/server";
import { hostMarkPngResponse } from "@/lib/bookslot/hostMarkPng";
import { APPLE_ICON_SIZE } from "@/lib/bookslot/salonLetterMarkImage";

export const size = { width: APPLE_ICON_SIZE, height: APPLE_ICON_SIZE };
export const contentType = "image/png";

export default async function AppleIcon() {
  await connection();
  const hostLabel = (await headers()).get("x-bookslot-host-label");
  return hostMarkPngResponse(hostLabel, APPLE_ICON_SIZE);
}
