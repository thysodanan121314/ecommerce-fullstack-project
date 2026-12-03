
"use client";

import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import StorefrontLayout from "@/components/StorefrontLayout";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthProvider>
      <CartProvider>
        <StorefrontLayout>{children}</StorefrontLayout>
      </CartProvider>
    </AuthProvider>
  );
}
