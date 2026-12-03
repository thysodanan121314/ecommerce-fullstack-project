"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

const links = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/customers", label: "Customers" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <div className="min-h-screen bg-slate-50 lg:flex">
        <aside className="bg-slate-950 px-4 py-5 text-white lg:fixed lg:inset-y-0 lg:w-64">
          <Link href="/admin" className="flex items-center gap-3 px-3 text-xl font-bold">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600">E</span>
            E-Shop
          </Link>
          <nav className="mt-8 flex gap-2 overflow-x-auto lg:block lg:space-y-1">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`block whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium ${active ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-800"}`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <button
            onClick={async () => { await logout(); router.replace("/login"); }}
            className="mt-6 hidden w-full rounded-lg px-3 py-2.5 text-left text-sm text-slate-300 hover:bg-slate-800 lg:block"
          >
            Logout
          </button>
        </aside>

        <div className="min-w-0 flex-1 lg:ml-64">
          <header className="flex h-16 items-center justify-between border-b border-slate-200 bg-white px-5 lg:px-8">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-400">E-Shop Admin</p>
              <h1 className="text-sm font-semibold text-slate-900">{links.find((link) => link.href === pathname)?.label || "Admin"}</h1>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden text-right sm:block">
                <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
                <p className="text-xs text-slate-500">Administrator</p>
              </div>
              <div className="grid h-9 w-9 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                {user?.name?.[0]?.toUpperCase() || "A"}
              </div>
              <button onClick={async () => { await logout(); router.replace("/login"); }} className="text-sm font-medium text-slate-600 hover:text-slate-900 lg:hidden">
                Logout
              </button>
            </div>
          </header>
          <main className="p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
