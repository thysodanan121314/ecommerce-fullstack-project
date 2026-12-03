"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import ProtectedCustomer from "@/components/ProtectedCustomer";
import { useCart } from "@/context/CartContext";
import { apiRequest } from "@/services/api";
import type { ApiResponse, Order } from "@/types/store";

function CheckoutContents() {
  const { items, subtotal, isLoading, clear, refresh } = useCart();
  const [shippingAddress, setShippingAddress] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [placedOrder, setPlacedOrder] = useState<Order | null>(null);

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setNotice("");
    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await apiRequest<ApiResponse<Order>>("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shipping_address: shippingAddress.trim(),
          items: items.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
          })),
        }),
      });
      setPlacedOrder(result.data);

      try {
        await clear();
      } catch {
        setNotice("Your order was placed, but we could not clear every cart item. Please review your cart.");
        await refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to place your order");
    } finally {
      setSubmitting(false);
    }
  }

  if (isLoading) return <p className="mt-8 text-slate-700">Loading your cart...</p>;

  if (placedOrder) {
    return (
      <section className="mt-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
        <p className="text-sm font-bold uppercase tracking-wider text-emerald-800">Order placed</p>
        <h2 className="mt-2 text-2xl font-extrabold text-slate-950">Thank you for your order.</h2>
        <p className="mt-3 text-slate-700">Order <strong>#{placedOrder.order_number}</strong> has been created. Total: <strong>${Number(placedOrder.total_amount).toFixed(2)}</strong>.</p>
        {notice && <p role="status" className="mt-3 text-sm font-medium text-amber-900">{notice}</p>}
        <Link href={`/my-orders/${placedOrder.id}`} className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-blue-700 px-5 font-semibold text-white">View order details</Link>
      </section>
    );
  }

  if (!items.length) {
    return (
      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-blue-50 text-2xl font-bold text-blue-800" aria-hidden="true">✓</span>
        <h2 className="mt-4 text-xl font-bold text-slate-950">Nothing to check out yet</h2>
        <p className="mt-2 text-slate-600">Add a product to your cart before placing an order.</p>
        <Link href="/products" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-5 font-semibold text-white hover:bg-blue-800">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
      <div className="space-y-5">
        <div className="grid grid-cols-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          {[["01", "Cart", false], ["02", "Delivery", true], ["03", "Confirmation", false]].map(([number, label, active]) => <div key={String(number)} className="flex items-center justify-center gap-2 text-center"><span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${active ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-600"}`}>{number}</span><span className={`hidden text-sm font-semibold sm:block ${active ? "text-slate-950" : "text-slate-500"}`}>{label}</span></div>)}
        </div>

        <form onSubmit={(event) => void placeOrder(event)} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-50 font-bold text-blue-800">1</span>
            <div><h2 className="text-xl font-bold text-slate-950">Delivery details</h2><p className="mt-1 text-sm text-slate-600">Where should your order be sent?</p></div>
          </div>
          <label htmlFor="shipping-address" className="mb-2 mt-6 block text-sm font-semibold text-slate-900">Shipping address</label>
          <textarea id="shipping-address" required minLength={5} rows={5} value={shippingAddress} onChange={(event) => setShippingAddress(event.target.value)} placeholder="Enter the address where your order should be delivered" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-slate-950 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100" />
          {error && <p role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          <button disabled={submitting} className="mt-6 min-h-12 w-full rounded-xl bg-blue-700 px-5 font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300">{submitting ? "Placing order..." : "Place order"}</button>
          <p className="mt-3 text-center text-xs leading-5 text-slate-600">No payment is collected here. The server verifies current prices and stock when placing your order.</p>
        </form>
      </div>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-24">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold text-slate-950">Order summary</h2><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">{items.length} items</span></div>
        <div className="mt-4 divide-y divide-slate-100">
          {items.map((item) => {
            const image = item.product.images?.find((entry) => entry.is_primary) || item.product.images?.[0];
            const imageSrc = image ? `/api/product-media/${image.image_path.split("/").map(encodeURIComponent).join("/")}` : null;
            return <div key={item.id} className="flex items-center gap-3 py-3 text-sm">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                {imageSrc ? <Image src={imageSrc} alt={item.product.name} fill unoptimized sizes="56px" className="object-cover" /> : <span className="grid h-full place-items-center text-[10px] text-slate-500">No image</span>}
              </div>
              <div className="min-w-0 flex-1"><p className="line-clamp-2 font-semibold text-slate-900">{item.product.name}</p><p className="mt-1 text-xs text-slate-600">Qty {item.quantity}</p></div>
              <span className="shrink-0 font-semibold text-slate-950">${(Number(item.product.price) * item.quantity).toFixed(2)}</span>
            </div>;
          })}
        </div>
        <div className="mt-3 flex justify-between border-t border-slate-200 pt-4 font-bold text-slate-950"><span>Estimated total</span><span>${subtotal.toFixed(2)}</span></div>
        <p className="mt-3 text-xs leading-5 text-slate-600">Final amount is calculated by Laravel from current product prices.</p>
        <Link href="/cart" className="mt-4 block text-center text-sm font-semibold text-blue-800 hover:text-blue-950">Edit cart</Link>
      </aside>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <ProtectedCustomer>
      <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link href="/cart" className="text-sm font-semibold text-blue-800">← Back to cart</Link>
        <h1 className="mt-4 text-3xl font-extrabold text-slate-950">Checkout</h1>
        <p className="mt-2 text-slate-600">Review your items and confirm where you would like them delivered.</p>
        <CheckoutContents />
      </main>
    </ProtectedCustomer>
  );
}
