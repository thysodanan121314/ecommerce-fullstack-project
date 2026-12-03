"use client";

import { useEffect, useState } from "react";

type Dashboard = {
  total_products: number;
  total_categories: number;
  total_orders: number;
  total_customers: number;
  total_sales: number;
  recent_orders: Array<{ id: number; order_number: string; total_amount: number; status: string; created_at: string; user?: { name: string } }>;
};

export default function AdminDashboard() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/admin/dashboard", { cache: "no-store" })
      .then(async (response) => ({ response, body: await response.json() }))
      .then(({ response, body }) => {
        if (!response.ok) throw new Error(body.message || "Failed to load dashboard");
        setData(body.data);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load dashboard"));
  }, []);

  if (error) return <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">{error}</div>;
  if (!data) return <div className="grid gap-4 md:grid-cols-5">{[1, 2, 3, 4, 5].map((item) => <div key={item} className="h-28 animate-pulse rounded-xl bg-slate-200" />)}</div>;

  const cards = [
    ["Total Sales", `$${Number(data.total_sales).toLocaleString()}`],
    ["Total Orders", data.total_orders],
    ["Total Products", data.total_products],
    ["Total Categories", data.total_categories],
    ["Total Customers", data.total_customers],
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        {cards.map(([label, value]) => (
          <section key={String(label)} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">{label}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
          </section>
        ))}
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4"><h2 className="font-semibold text-slate-900">Recent orders</h2></div>
        {data.recent_orders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr><th className="px-5 py-3">Order</th><th className="px-5 py-3">Customer</th><th className="px-5 py-3">Total</th><th className="px-5 py-3">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recent_orders.map((order) => (
                  <tr key={order.id}><td className="px-5 py-4 font-medium">#{order.order_number}</td><td className="px-5 py-4 text-slate-600">{order.user?.name || "Unknown"}</td><td className="px-5 py-4">${Number(order.total_amount).toFixed(2)}</td><td className="px-5 py-4 capitalize text-slate-600">{order.status}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="p-8 text-center text-sm text-slate-500">No orders yet.</p>}
      </section>
    </div>
  );
}
