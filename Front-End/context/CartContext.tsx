"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/services/api";
import type { ApiResponse, CartItem } from "@/types/store";

interface CartContextValue {
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  isLoading: boolean;
  error: string;
  refresh: () => Promise<void>;
  addItem: (productId: number, quantity?: number) => Promise<void>;
  updateItem: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clear: () => Promise<void>;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    if (!isAuthenticated || user?.role !== "customer") {
      setItems([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError("");
    try {
      const result = await apiRequest<ApiResponse<CartItem[]>>("/api/store/cart-items");
      setItems(result.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load your cart");
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated, user?.role]);

  useEffect(() => {
    if (authLoading) return;
    queueMicrotask(() => { void refresh(); });
  }, [authLoading, refresh]);

  const addItem = useCallback(async (productId: number, quantity = 1) => {
    setError("");
    await apiRequest("/api/store/cart-items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ product_id: productId, quantity }),
    });
    await refresh();
  }, [refresh]);

  const updateItem = useCallback(async (itemId: number, quantity: number) => {
    setError("");
    await apiRequest(`/api/store/cart-items/${itemId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    });
    await refresh();
  }, [refresh]);

  const removeItem = useCallback(async (itemId: number) => {
    setError("");
    await apiRequest(`/api/store/cart-items/${itemId}`, { method: "DELETE" });
    await refresh();
  }, [refresh]);

  const clear = useCallback(async () => {
    await Promise.all(items.map((item) =>
      apiRequest(`/api/store/cart-items/${item.id}`, { method: "DELETE" }),
    ));
    setItems([]);
  }, [items]);

  const value: CartContextValue = {
    items,
    itemCount: items.reduce((total, item) => total + item.quantity, 0),
    subtotal: items.reduce((total, item) => total + Number(item.product.price) * item.quantity, 0),
    isLoading,
    error,
    refresh,
    addItem,
    updateItem,
    removeItem,
    clear,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider");
  return context;
}