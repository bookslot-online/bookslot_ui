import { proxySpringApiRequest } from "@/lib/bookslot/apiProxyRequest";

type RouteParams = { params: Promise<{ path: string[] }> };

async function handle(req: Request, { params }: RouteParams): Promise<Response> {
  const { path } = await params;
  return proxySpringApiRequest(req, path ?? []);
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const OPTIONS = handle;