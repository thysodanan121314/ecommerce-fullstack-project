"use client";

import { useEffect, useState } from "react";

type Order = { id: number; order_number: string; total_amount: number; status: string; created_at: string; user?: { name: string; email: string } };

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    const response = await fetch("/api/admin/admin/orders", { cache: "no-store" });
    const body = await response.json();
    if (!response.ok) setError(body.message || "Failed to load orders");
    else setOrders(body.data || []);
    setLoading(false);
  }
  useEffect(() => {
    queueMicrotask(() => { void load(); });
  }, []);

  async function updateStatus(orderId: number, status: string) {
    const response = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const body = await response.json();
    if (!response.ok) { setError(body.message || "Failed to update order"); return; }
    await load();
  }

  return (
    <div className="space-y-5">
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? <p className="p-8 text-center text-slate-500">Loading orders...</p> : !orders.length ? <p className="p-8 text-center text-slate-500">No orders found.</p> : (
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Date</th></tr></thead><tbody className="divide-y">{orders.map((order) => <tr key={order.id}><td className="px-5 py-4 font-medium">#{order.order_number}</td><td className="px-5 py-4"><p className="font-medium">{order.user?.name || "Unknown"}</p><p className="text-xs text-slate-500">{order.user?.email}</p></td><td className="px-5 py-4">${Number(order.total_amount).toFixed(2)}</td><td className="px-5 py-4"><select value={order.status} onChange={(e) => void updateStatus(order.id, e.target.value)} className="rounded-lg border border-slate-300 px-2 py-1.5"><option value="pending">Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select></td><td className="px-5 py-4 text-slate-500">{new Date(order.created_at).toLocaleDateString()}</td></tr>)}</tbody></table></div>
        )}
      </section>
    </div>
  );
}
