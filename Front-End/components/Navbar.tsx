
"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <nav className="flex items-center justify-between border-b p-4">
      <Link href="/">My Shop</Link>

      {isAuthenticated ? (
        <div className="flex items-center gap-4">
          <span>Hello, {user?.name}</span>

          {user?.role === "admin" && (
            <Link href="/admin">
              Dashboard
            </Link>
          )}

          <button onClick={logout}>
            Logout
          </button>
        </div>
      ) : (
        <Link href="/login">Login</Link>
      )}
    </nav>
  );
}
