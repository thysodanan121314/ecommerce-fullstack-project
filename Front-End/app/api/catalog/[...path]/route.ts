import { NextRequest, NextResponse } from "next/server";

async function getCatalog(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const allowed =
    path.length === 1 &&
    ["products", "categories"].includes(path[0]) ||
    path.length === 2 &&
    ["products", "categories"].includes(path[0]) &&
    /^\d+$/.test(path[1]);

  if (!allowed) {
    return NextResponse.json({ message: "Catalog route not found" }, { status: 404 });
  }

  try {
    const response = await fetch(
      `${process.env.LARAVEL_API_URL}/${path.join("/")}${request.nextUrl.search}`,
      { headers: { Accept: "application/json" }, cache: "no-store" },
    );
    const body = await response.text();
    return new NextResponse(body || null, {
      status: response.status,
      headers: { "Content-Type": response.headers.get("content-type") || "application/json" },
    });
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to the catalog service" },
      { status: 502 },
    );
  }
}

export const GET = getCatalog;
