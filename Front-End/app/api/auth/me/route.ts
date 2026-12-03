
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function GET() {
  try {
    // 1. Read the authentication cookie
    const cookieStore = await cookies();
    const token = cookieStore.get("auth_token")?.value;

    // 2. Check whether the cookie exists
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthenticated",
        },
        { status: 401 }
      );
    }

    // 3. Ask Laravel to verify the token
    const response = await fetch(
      `${process.env.LARAVEL_API_URL}/me`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      }
    );

    const result = await response.json();

    // 4. Handle invalid or expired token
    if (!response.ok) {
      if (response.status === 401) {
        const nextResponse = NextResponse.json(
          {
            success: false,
            message: "Unauthenticated",
          },
          { status: 401 }
        );

        nextResponse.cookies.delete("auth_token");

        return nextResponse;
      }

      return NextResponse.json(
        {
          success: false,
          message: result.message || "Unable to retrieve user",
        },
        { status: response.status }
      );
    }

    // 5. Return user information without token
    return NextResponse.json({
      success: true,
      user: result.user ?? result,
    });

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
