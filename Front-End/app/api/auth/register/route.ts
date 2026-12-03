import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, password, password_confirmation } = body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof password_confirmation !== "string" ||
      !name.trim() ||
      !email.trim() ||
      password !== password_confirmation
    ) {
      return NextResponse.json(
        { success: false, message: "Valid registration details are required" },
        { status: 422 },
      );
    }

    const response = await fetch(`${process.env.LARAVEL_API_URL}/register`, {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, password_confirmation }),
      cache: "no-store",
    });
    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { success: false, message: result.message || "Registration failed", errors: result.errors },
        { status: response.status },
      );
    }

    if (typeof result.token !== "string" || !result.user) {
      return NextResponse.json(
        { success: false, message: "Invalid registration response" },
        { status: 502 },
      );
    }

    const nextResponse = NextResponse.json({
      success: true,
      message: result.message,
      user: result.user,
    });
    nextResponse.cookies.set("auth_token", result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return nextResponse;
  } catch {
    return NextResponse.json(
      { success: false, message: "Unable to connect to authentication server" },
      { status: 500 },
    );
  }
}
