"use client";

import type { ReactNode } from "react";
import { Suspense } from "react";
import { usePathname } from "next/navigation";
import CustomerNavbar from "@/components/CustomerNavbar";
import CustomerFooter from "@/components/CustomerFooter";

export default function StorefrontLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<>{children}</>}>
      <StorefrontContent>{children}</StorefrontContent>
    </Suspense>
  );
}

function StorefrontContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return <>{children}</>;

  return (
    <>
      <CustomerNavbar />
      {children}
      <CustomerFooter />
    </>
  );
}
