import { resolveSpringApiUpstreamOrigin } from "@/lib/bookslot/apiUpstream";
import { BOOKSLOT_SERVER_FETCH_USER_AGENT } from "@/lib/bookslot/serverFetchUserAgent";

const HOP_BY_HOP = new Set(["connection", "content-length", "host", "transfer-encoding", "upgrade"]);

function forwardRequestHeaders(req: Request): Headers {
  const headers = new Headers();
  req.headers.forEach((value, key) => {
    if (HOP_BY_HOP.has(key.toLowerCase())) return;
    headers.set(key, value);
  });
  const userAgent = req.headers.get("user-agent")?.trim() || BOOKSLOT_SERVER_FETCH_USER_AGENT;
  headers.set("user-agent", userAgent);
  return headers;
}

export async function proxySpringApiRequest(
  req: Request,
  pathSegments: string[],
): Promise<Response> {
  const upstream = resolveSpringApiUpstreamOrigin();
  const incoming = new URL(req.url);
  const target = new URL(`/api/${pathSegments.join("/")}${incoming.search}`, upstream);

  const init: RequestInit & { duplex?: "half" } = {
    method: req.method,
    headers: forwardRequestHeaders(req),
    redirect: "manual",
  };
  if (req.method !== "GET" && req.method !== "HEAD") {
    init.body = req.body;
    init.duplex = "half";
  }

  const upstreamResponse = await fetch(target, init);
  const responseHeaders = new Headers(upstreamResponse.headers);
  responseHeaders.delete("content-encoding");
  responseHeaders.delete("content-length");

  return new Response(upstreamResponse.body, {
    status: upstreamResponse.status,
    statusText: upstreamResponse.statusText,
    headers: responseHeaders,
  });
}