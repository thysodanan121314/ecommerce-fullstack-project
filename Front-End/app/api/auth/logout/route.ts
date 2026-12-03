
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  // Prepare response that clears the cookie
  const nextResponse = NextResponse.json({
    success: true,
    message: "Logged out successfully",
  });

  // Clear local authentication cookie
  nextResponse.cookies.set("auth_token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  // If no token exists, the browser is already logged out
  if (!token) {
    return nextResponse;
  }

  try {
    // Ask Laravel to revoke the current token
    const response = await fetch(
      `${process.env.LARAVEL_API_URL}/logout`,
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      // Local cookie is cleared, but Laravel revocation failed
      nextResponse.headers.set("x-auth-revoke-warning", "Server token revocation failed");
      return nextResponse;
    }

    return nextResponse;

  } catch {
    // Cookie is still cleared even if Laravel is unavailable
    nextResponse.headers.set("x-auth-revoke-warning", "Server connection failed");
    return nextResponse;
  }
}
