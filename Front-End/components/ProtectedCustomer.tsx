"use client";

import type { ReactNode } from "react";
import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function ProtectedCustomer({ children }: { children: ReactNode }) {
  return <ProtectedRoute allowedRoles={["customer"]}>{children}</ProtectedRoute>;
}
