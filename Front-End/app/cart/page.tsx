"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import ProtectedCustomer from "@/components/ProtectedCustomer";
import { useCart } from "@/context/CartContext";

function imageUrl(path: string) {
  return `/api/product-media/${path.split("/").map(encodeURIComponent).join("/")}`;
}

function CartContents() {
  const { items, subtotal, isLoading, error, updateItem, removeItem, refresh } = useCart();
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  async function update(itemId: number, quantity: number) {
    setActionError("");
    setBusyId(itemId);
    try {
      await updateItem(itemId, quantity);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to update this item");
      await refresh();
    } finally {
      setBusyId(null);
    }
  }

  async function remove(itemId: number) {
    setActionError("");
    setBusyId(itemId);
    try {
      await removeItem(itemId);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Unable to remove this item");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-extrabold text-slate-950">Shopping cart</h1>
      <p className="mt-2 text-slate-600">Review your selections before checkout.</p>
      {(error || actionError) && <p role="alert" className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">{actionError || error}</p>}
      {isLoading ? <p className="mt-8 text-slate-700">Loading your cart...</p> : items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 py-16 text-center"><h2 className="text-xl font-bold text-slate-950">Your cart is empty</h2><p className="mt-2 text-slate-600">Explore the shop and add products you like.</p><Link href="/products" className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-blue-700 px-5 font-semibold text-white">Continue shopping</Link></div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_340px]">
          <section className="space-y-4">
            {items.map((item) => {
              const product = item.product;
              const primary = product.images?.find((image) => image.is_primary) || product.images?.[0];
              return (
                <article key={item.id} className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center">
                  <Link href={`/products/${product.id}`} className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-24">
                    {primary ? <Image src={imageUrl(primary.image_path)} alt={product.name} fill unoptimized sizes="96px" className="object-cover" /> : <span className="grid h-full place-items-center text-xs text-slate-500">No image</span>}
                  </Link>
                  <div className="min-w-0 flex-1"><Link href={`/products/${product.id}`} className="font-bold text-slate-950 hover:text-blue-800">{product.name}</Link><p className="mt-1 text-sm text-slate-700">${Number(product.price).toFixed(2)} each</p><p className="mt-1 text-xs text-slate-600">{product.stock > 0 ? `${product.stock} available` : "Out of stock"}</p></div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="flex items-center rounded-lg border border-slate-300">
                      <button aria-label={`Decrease ${product.name} quantity`} disabled={item.quantity <= 1 || busyId === item.id} onClick={() => void update(item.id, item.quantity - 1)} className="h-10 w-10 text-lg text-slate-800 disabled:text-slate-300">−</button>
                      <span className="min-w-10 border-x border-slate-300 px-2 py-2 text-center text-sm font-semibold text-slate-950">{item.quantity}</span>
                      <button aria-label={`Increase ${product.name} quantity`} disabled={item.quantity >= product.stock || busyId === item.id} onClick={() => void update(item.id, item.quantity + 1)} className="h-10 w-10 text-lg text-slate-800 disabled:text-slate-300">+</button>
                    </div>
                    <p className="w-24 text-right font-bold text-slate-950">${(Number(product.price) * item.quantity).toFixed(2)}</p>
                    <button onClick={() => void remove(item.id)} disabled={busyId === item.id} className="text-sm font-semibold text-red-700 hover:text-red-900 disabled:opacity-50">Remove</button>
                  </div>
                </article>
              );
            })}
          </section>
          <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-slate-950">Order summary</h2>
            <div className="mt-5 flex justify-between text-sm text-slate-700"><span>Subtotal estimate</span><span className="font-semibold">${subtotal.toFixed(2)}</span></div>
            <p className="mt-3 text-xs leading-5 text-slate-600">The final total is calculated by the store when you place the order.</p>
            <Link href="/checkout" className="mt-6 flex min-h-12 items-center justify-center rounded-xl bg-blue-700 px-4 font-bold text-white hover:bg-blue-800">Proceed to checkout</Link>
            <Link href="/products" className="mt-3 block text-center text-sm font-semibold text-blue-800">Continue shopping</Link>
          </aside>
        </div>
      )}
    </main>
  );
}

export default function CartPage() {
  return <ProtectedCustomer><CartContents /></ProtectedCustomer>;
}
