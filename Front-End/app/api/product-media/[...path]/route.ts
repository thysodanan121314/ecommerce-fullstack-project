import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  if (!path.length || path.some((segment) => !segment || segment === "." || segment === ".." || segment.includes("\\") || segment.includes("/"))) {
    return NextResponse.json({ message: "Invalid image path" }, { status: 400 });
  }

  try {
    const apiUrl = new URL(process.env.LARAVEL_API_URL || "");
    const imagePath = path.map(encodeURIComponent).join("/");
    const response = await fetch(`${apiUrl.origin}/storage/${imagePath}`, {
      cache: "no-store",
    });

    if (!response.ok || !response.body) {
      return NextResponse.json({ message: "Product image not found" }, { status: response.status || 404 });
    }

    return new NextResponse(response.body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") || "application/octet-stream",
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ message: "Unable to load product image" }, { status: 500 });
  }
}
