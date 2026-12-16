import { headers } from "next/headers";
import { connection } from "next/server";
import { hostMarkPngResponse } from "@/lib/bookslot/hostMarkPng";
import { TAB_ICON_SIZE } from "@/lib/bookslot/salonLetterMarkImage";

export const size = { width: TAB_ICON_SIZE, height: TAB_ICON_SIZE };
export const contentType = "image/png";

export default async function Icon() {
  await connection();
  const hostLabel = (await headers()).get("x-bookslot-host-label");
  return hostMarkPngResponse(hostLabel, TAB_ICON_SIZE);
}
