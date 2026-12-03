"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";

export default function CustomerNavbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLogoutError("");
    try {
      await logout();
      router.replace("/");
      setMobileOpen(false);
    } catch (error) {
      setLogoutError(error instanceof Error ? error.message : "Unable to log out");
    }
  }

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    router.push(`/products${params.size ? `?${params.toString()}` : ""}`);
    setMobileOpen(false);
  }

  const navClass = (href: string) =>
    `rounded-lg px-3 py-2 text-sm font-medium ${pathname === href ? "text-blue-800" : "text-slate-700 hover:text-blue-800"}`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2 text-lg font-extrabold tracking-tight text-slate-950">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-blue-700 text-white">E</span>
          E-Shop
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          <Link className={navClass("/")} href="/">Home</Link>
          <Link className={navClass("/products")} href="/products">Shop</Link>
          <Link className={navClass("/products#categories")} href="/products#categories">Categories</Link>
        </nav>

        <form onSubmit={search} className="ml-auto hidden max-w-md flex-1 md:flex">
          <label htmlFor="store-search" className="sr-only">Search products</label>
          <input id="store-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products..." className="min-w-0 flex-1 rounded-l-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none" />
          <button className="rounded-r-lg bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800">Search</button>
        </form>

        <div className="ml-auto flex shrink-0 items-center gap-2 md:ml-0">
          {(!isAuthenticated || user?.role === "customer") && (
            <Link href="/cart" aria-label={isAuthenticated ? `Shopping cart, ${itemCount} items` : "Shopping cart, sign in required"} className="relative rounded-lg px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100">
              Cart
              <span className="ml-1 inline-grid min-h-5 min-w-5 place-items-center rounded-full bg-blue-700 px-1 text-xs text-white">{isAuthenticated ? itemCount : "→"}</span>
            </Link>
          )}
          {isAuthenticated ? (
            <>
              {user?.role === "customer" && <Link href="/my-orders" className="hidden rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:text-blue-800 sm:inline">My Orders</Link>}
              {user?.role === "admin" && <Link href="/admin" className="hidden rounded-lg px-3 py-2 text-sm font-semibold text-blue-800 sm:inline">Admin Dashboard</Link>}
              <button onClick={() => void handleLogout()} className="hidden rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-100 sm:block">Logout</button>
            </>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/login" className="px-3 py-2 text-sm font-semibold text-slate-700">Login</Link>
              <Link href="/register" className="rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-800">Register</Link>
            </div>
          )}
          <button onClick={() => setMobileOpen((open) => !open)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 sm:hidden" aria-expanded={mobileOpen} aria-label="Toggle navigation">
            {mobileOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      {logoutError && <p role="alert" className="mx-auto max-w-7xl px-4 pb-2 text-sm text-red-700 sm:px-6 lg:px-8">{logoutError}</p>}

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 sm:hidden">
          <form onSubmit={search} className="mb-3 flex">
            <label htmlFor="mobile-store-search" className="sr-only">Search products</label>
            <input id="mobile-store-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search products..." className="min-w-0 flex-1 rounded-l-lg border border-slate-300 px-3 py-2 text-sm" />
            <button className="rounded-r-lg bg-slate-900 px-3 text-sm font-semibold text-white">Search</button>
          </form>
          <nav className="grid gap-1">
            <Link onClick={() => setMobileOpen(false)} className={navClass("/")} href="/">Home</Link>
            <Link onClick={() => setMobileOpen(false)} className={navClass("/products")} href="/products">Shop products</Link>
            <Link onClick={() => setMobileOpen(false)} className={navClass("/products#categories")} href="/products#categories">Categories</Link>
            {isAuthenticated && user?.role === "customer" && <Link onClick={() => setMobileOpen(false)} className={navClass("/my-orders")} href="/my-orders">My Orders</Link>}
            {isAuthenticated && user?.role === "admin" && <Link onClick={() => setMobileOpen(false)} className={navClass("/admin")} href="/admin">Admin Dashboard</Link>}
            {isAuthenticated ? <button onClick={() => void handleLogout()} className="px-3 py-2 text-left text-sm font-medium text-slate-700">Logout</button> : <div className="flex gap-2 px-3 py-2"><Link href="/login" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-slate-700">Login</Link><Link href="/register" onClick={() => setMobileOpen(false)} className="text-sm font-semibold text-blue-800">Register</Link></div>}
          </nav>
        </div>
      )}
    </header>
  );
}
