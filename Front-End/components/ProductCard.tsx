"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import type { Product } from "@/types/store";

function productImage(product: Product) {
  const image = product.images?.find((item) => item.is_primary) || product.images?.[0];
  return image ? `/api/product-media/${image.image_path.split("/").map(encodeURIComponent).join("/")}` : null;
}

export default function ProductCard({ product, priority = false }: { product: Product; priority?: boolean }) {
  const { user, isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [adding, setAdding] = useState(false);
  const source = productImage(product);
  const available = product.is_active && product.stock > 0;

  async function add() {
    setMessage("");
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (user?.role !== "customer") {
      setMessage("Shopping cart is available to customer accounts.");
      return;
    }
    setAdding(true);
    try {
      await addItem(product.id);
      setMessage("Added to cart");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add this product");
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
      <Link href={`/products/${product.id}`} className="relative block aspect-[4/3] overflow-hidden bg-slate-100">
        {source ? <Image src={source} alt={product.name} fill priority={priority} unoptimized sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 25vw" className="object-cover transition duration-300 group-hover:scale-105" /> : <div className="grid h-full place-items-center text-sm font-medium text-slate-500">Image coming soon</div>}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        {product.category?.name && <p className="text-xs font-semibold uppercase tracking-wide text-blue-800">{product.category.name}</p>}
        <Link href={`/products/${product.id}`} className="mt-1 line-clamp-2 text-base font-semibold text-slate-950 hover:text-blue-800">{product.name}</Link>
        <p className="mt-2 text-lg font-bold text-slate-950">${Number(product.price).toFixed(2)}</p>
        <p className={`mt-1 text-xs font-medium ${available ? "text-emerald-800" : "text-red-700"}`}>{available ? `${product.stock} in stock` : "Currently unavailable"}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          <Link href={`/products/${product.id}`} className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-center text-sm font-semibold text-slate-800 hover:bg-slate-50">View details</Link>
          <button onClick={() => void add()} disabled={!available || adding} className="flex-1 rounded-lg bg-blue-700 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300">{adding ? "Adding..." : "Add to cart"}</button>
        </div>
        {message && <p role="status" className="mt-2 text-xs font-medium text-slate-700">{message}</p>}
      </div>
    </article>
  );
}