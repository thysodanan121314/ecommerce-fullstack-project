
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    // 1. Receive login information from browser
    const body = await request.json();

    const { email, password } = body;

    // 2. Basic input validation
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Email and password are required",
        },
        { status: 422 }
      );
    }

    // 3. Send login request to Laravel
    const response = await fetch(
      `${process.env.LARAVEL_API_URL}/login`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
        cache: "no-store",
      }
    );

    const result = await response.json();

    // 4. Handle Laravel errors
    if (!response.ok) {
      return NextResponse.json(
        {
          success: false,
          message: result.message || "Login failed",
          errors: result.errors,
        },
        { status: response.status }
      );
    }

    // 5. Validate Laravel response
    if (
      typeof result.token !== "string" ||
      !result.token ||
      !result.user
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid authentication response",
        },
        { status: 502 }
      );
    }

    // 6. Prepare response without exposing token
    const nextResponse = NextResponse.json({
      success: true,
      message: result.message,
      user: result.user,
    });

    // 7. Store token in HttpOnly Cookie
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
      {
        success: false,
        message: "Unable to connect to authentication server",
      },
      { status: 500 }
    );
  }
}
