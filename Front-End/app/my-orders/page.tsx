"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProtectedCustomer from "@/components/ProtectedCustomer";
import { apiRequest } from "@/services/api";
import type { ApiResponse, Order } from "@/types/store";
import OrderStatusTrack from "@/components/OrderStatusTrack";

function OrderList() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  function loadOrders() {
    setLoading(true);
    setError("");
    apiRequest<ApiResponse<Order[]>>("/api/store/orders")
        .then((result) => setOrders(result.data || []))
        .catch((err: unknown) => setError(err instanceof Error ? err.message : "Unable to load your orders"))
        .finally(() => setLoading(false));
  }

  useEffect(() => {
    queueMicrotask(loadOrders);
  }, []);

  const filteredOrders = orders.filter((order) =>
    `${order.order_number} ${order.status}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 px-6 py-8 text-white sm:px-9 sm:py-10">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-blue-300">Your account</p>
        <div className="mt-3 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div><h1 className="text-3xl font-extrabold sm:text-4xl">Order history</h1><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">Check order progress, review what you bought, and return to your order details any time.</p></div>
          {!loading && !error && <div className="w-fit rounded-xl border border-white/10 bg-white/10 px-4 py-3"><p className="text-2xl font-extrabold">{orders.length}</p><p className="text-xs font-medium text-slate-300">Total orders</p></div>}
        </div>
      </section>

      <div className="mt-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><h2 className="text-xl font-bold text-slate-950">Your orders</h2><p className="mt-1 text-sm text-slate-600">Order updates are shown below.</p></div>
        {!loading && orders.length > 0 && <div className="w-full sm:max-w-xs"><label htmlFor="order-search" className="mb-1.5 block text-sm font-semibold text-slate-900">Find an order</label><input id="order-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Order number or status" className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-slate-950 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-100" /></div>}
      </div>

      {error && <div role="alert" className="mt-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 sm:flex-row sm:items-center sm:justify-between"><p>{error}</p><button onClick={loadOrders} className="font-bold underline">Try again</button></div>}
      {loading ? <div className="mt-6 space-y-4">{[1, 2].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl bg-slate-100" />)}</div> : !error && orders.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white py-16 text-center"><span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-blue-50 text-2xl text-blue-800" aria-hidden="true">⌑</span><h2 className="mt-4 text-xl font-bold text-slate-950">No orders yet</h2><p className="mt-2 text-slate-600">Your purchases will appear here after checkout.</p><Link href="/products" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-blue-700 px-5 font-semibold text-white hover:bg-blue-800">Browse products</Link></div>
      ) : !error && filteredOrders.length === 0 ? <p className="mt-6 rounded-xl bg-slate-50 p-6 text-slate-700">No orders match that search.</p> : !error ? (
        <div className="mt-6 space-y-5">{filteredOrders.map((order) => <article key={order.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Order number</p><p className="mt-1 text-lg font-extrabold text-slate-950">#{order.order_number}</p><p className="mt-1 text-sm text-slate-600">Placed {new Date(order.created_at).toLocaleDateString()} · {order.items?.length || 0} items</p></div>
            <div className="flex items-center justify-between gap-4 sm:justify-end"><div className="text-left sm:text-right"><p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Order total</p><p className="mt-1 text-lg font-extrabold text-slate-950">${Number(order.total_amount).toFixed(2)}</p></div><Link href={`/my-orders/${order.id}`} className="rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800">Details</Link></div>
          </div>
          <div className="px-5 py-5 sm:px-6"><OrderStatusTrack status={order.status} /></div>
        </article>)}</div>
      ) : null}
    </main>
  );
}

export default function MyOrdersPage() {
  return <ProtectedCustomer><OrderList /></ProtectedCustomer>;
}
