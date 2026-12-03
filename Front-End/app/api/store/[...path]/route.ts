import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

function isAllowed(method: string, path: string[]) {
  const idPath = (resource: string) => path.length === 2 && path[0] === resource && /^\d+$/.test(path[1]);

  if (method === "GET") {
    return path.length === 1 && ["cart", "cart-items", "orders"].includes(path[0]) ||
      idPath("orders");
  }
  if (method === "POST") {
    return path.length === 1 && ["cart", "cart-items", "orders"].includes(path[0]);
  }
  if (method === "PUT" || method === "DELETE") {
    return idPath("cart-items");
  }
  return false;
}

function validateOrigin(request: NextRequest) {
  if (["GET", "HEAD"].includes(request.method)) return true;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === request.nextUrl.host;
  } catch {
    return false;
  }
}

async function proxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  if (!isAllowed(request.method, path)) {
    return NextResponse.json({ message: "Store route not found" }, { status: 404 });
  }
  if (!validateOrigin(request)) {
    return NextResponse.json({ message: "Invalid request origin" }, { status: 403 });
  }

  const token = (await cookies()).get("auth_token")?.value;
  if (!token) {
    return NextResponse.json({ message: "Unauthenticated" }, { status: 401 });
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${token}`,
  };
  let body: ArrayBuffer | undefined;
  if (!["GET", "HEAD"].includes(request.method)) {
    body = await request.arrayBuffer();
    const contentType = request.headers.get("content-type");
    if (contentType) headers["Content-Type"] = contentType;
  }

  try {
    const response = await fetch(
      `${process.env.LARAVEL_API_URL}/${path.join("/")}${request.nextUrl.search}`,
      { method: request.method, headers, body, cache: "no-store" },
    );
    const responseBody = await response.text();
    return new NextResponse(responseBody || null, {
      status: response.status,
      headers: { "Content-Type": response.headers.get("content-type") || "application/json" },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the store service" },
      { status: 502 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const DELETE = proxy;
