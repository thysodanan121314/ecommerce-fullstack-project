"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import ProtectedCustomer from "@/components/ProtectedCustomer";
import { apiRequest } from "@/services/api";
import type { ApiResponse, Order } from "@/types/store";
import OrderStatusTrack from "@/components/OrderStatusTrack";

function OrderDetails() {
  const { id } = useParams<{ id: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      apiRequest<ApiResponse<Order>>(`/api/store/orders/${encodeURIComponent(id)}`)
        .then((result) => setOrder(result.data))
        .catch((err: unknown) => setError(err instanceof Error ? err.message : "Unable to load this order"))
        .finally(() => setLoading(false));
    });
  }, [id]);

  return (
    <main className="mx-auto min-h-[60vh] max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/my-orders" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-800 hover:text-blue-950">← Back to my orders</Link>
      {loading ? <p className="mt-8 text-slate-700">Loading order details...</p> : error || !order ? <p role="alert" className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">{error || "Order not found."}</p> : (
        <>
          <section className="mt-5 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-6 text-white sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-300">Order tracking</p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><h1 className="text-3xl font-extrabold">#{order.order_number}</h1><p className="mt-2 text-sm text-slate-300">Placed {new Date(order.created_at).toLocaleString()}</p></div><span className="w-fit rounded-full bg-white/10 px-3 py-1.5 text-sm font-bold capitalize">{order.status}</span></div>
            <div className="mt-8 rounded-2xl bg-white p-5"><OrderStatusTrack status={order.status} /></div>
          </section>
          <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_320px]">
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <h2 className="border-b border-slate-200 px-5 py-4 font-bold text-slate-950">Items in this order</h2>
              <div className="divide-y divide-slate-100">{order.items?.map((item) => <div key={item.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-slate-950">{item.product_name}</p><p className="mt-1 text-sm text-slate-600">${Number(item.price).toFixed(2)} × {item.quantity}</p></div><p className="font-bold text-slate-950">${Number(item.subtotal).toFixed(2)}</p></div>)}</div>
              <div className="flex justify-between border-t border-slate-200 bg-slate-50 px-5 py-4 text-lg font-extrabold text-slate-950"><span>Total paid</span><span>${Number(order.total_amount).toFixed(2)}</span></div>
            </section>
            <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 font-bold text-blue-800" aria-hidden="true">⌖</span>
              <h2 className="mt-4 font-bold text-slate-950">Delivery address</h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">{order.shipping_address}</p>
              <div className="mt-5 border-t border-slate-200 pt-4"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Order status</p><p className="mt-1 font-semibold capitalize text-slate-950">{order.status}</p></div>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}

export default function OrderDetailPage() {
  return <Suspense fallback={<main className="mx-auto max-w-4xl px-4 py-10 text-slate-700">Loading order details...</main>}><ProtectedCustomer><OrderDetails /></ProtectedCustomer></Suspense>;
}
