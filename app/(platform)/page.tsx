import { headers } from "next/headers";
import { PlatformLanding } from "@/components/platform/PlatformLanding";
import { demoSalonAbsoluteUrl } from "@/lib/bookslot/demoSalonUrl";

export const instant = false;

function requestOrigin(headerList: Headers): string {
  const forwardedHost = headerList.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || headerList.get("host") || "localhost:3000";
  const forwardedProto = headerList.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const proto =
    forwardedProto || (host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https");
  return `${proto}://${host}`;
}

export default async function PlatformHomePage() {
  const headerList = await headers();
  const demoUrl = demoSalonAbsoluteUrl(process.env.NODE_ENV ?? "development", requestOrigin(headerList));

  return <PlatformLanding demoUrl={demoUrl} />;
}
