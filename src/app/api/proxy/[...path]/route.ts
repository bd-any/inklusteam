import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const BACKEND_ORIGIN =
  process.env.NEXT_PUBLIC_BACKEND_ORIGIN || "http://localhost:7000";
const BACKEND_API_URL =
  process.env.BACKEND_API_URL || `${BACKEND_ORIGIN.replace(/\/+$/, "")}/api`;

function buildTargetUrl(request: NextRequest, path: string[]) {
  const target = new URL(`${BACKEND_API_URL}/${path.join("/")}`);
  request.nextUrl.searchParams.forEach((value, key) => {
    target.searchParams.append(key, value);
  });
  return target;
}

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const targetUrl = buildTargetUrl(request, path);
  const headers = new Headers();

  const contentType = request.headers.get("content-type");
  const authorization = request.headers.get("authorization");
  const accept = request.headers.get("accept");
  const forwardedFor =
    request.headers.get("x-forwarded-for") ??
    request.headers.get("x-real-ip");
  const forwardedHost =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const forwardedProto =
    request.headers.get("x-forwarded-proto") ??
    request.nextUrl.protocol.replace(":", "");
  const userAgent = request.headers.get("user-agent");

  if (contentType) {
    headers.set("content-type", contentType);
  }

  if (authorization) {
    headers.set("authorization", authorization);
  }

  if (accept) {
    headers.set("accept", accept);
  }

  if (forwardedFor) {
    headers.set("x-forwarded-for", forwardedFor);
  }

  if (forwardedHost) {
    headers.set("x-forwarded-host", forwardedHost);
  }

  if (forwardedProto) {
    headers.set("x-forwarded-proto", forwardedProto);
  }

  if (userAgent) {
    headers.set("user-agent", userAgent);
  }

  const init: RequestInit = {
    method: request.method,
    headers,
    cache: "no-store",
    ...(path[0] === "ai" ? { signal: request.signal } : {}),
  };

  if (!["GET", "HEAD"].includes(request.method)) {
    init.body = request.body;
    (init as RequestInit & { duplex: "half" }).duplex = "half";
  }

  const response = await fetch(targetUrl, init);
  const nextHeaders = new Headers();

  [
    "content-type",
    "content-disposition",
    "content-length",
    "retry-after",
    "x-ratelimit-limit",
    "x-ratelimit-remaining",
    "x-ratelimit-reset",
    "ratelimit-limit",
    "ratelimit-remaining",
    "ratelimit-reset",
  ].forEach((headerName) => {
    const headerValue = response.headers.get(headerName);
    if (headerValue) {
      nextHeaders.set(headerName, headerValue);
    }
  });

  return new NextResponse(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: nextHeaders,
  });
}

export { proxy as GET, proxy as POST, proxy as PATCH, proxy as PUT, proxy as DELETE };
