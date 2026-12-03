"use client";

import { useEffect, useState } from "react";

type Customer = { id: number; name: string; email: string; role: string; created_at: string };

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(value = "") {
    setLoading(true);
    const response = await fetch(`/api/admin/admin/customers${value ? `?search=${encodeURIComponent(value)}` : ""}`, { cache: "no-store" });
    const body = await response.json();
    if (!response.ok) setError(body.message || "Failed to load customers");
    else setCustomers(body.data || []);
    setLoading(false);
  }
  useEffect(() => {
    queueMicrotask(() => { void load(); });
  }, []);

  return (
    <div className="space-y-5">
      <div className="flex gap-3"><input value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") void load(search); }} placeholder="Search customers" className="w-full max-w-sm rounded-lg border border-slate-300 px-3 py-2.5 text-sm" /><button onClick={() => void load(search)} className="rounded-lg border border-slate-300 px-4 text-sm font-medium">Search</button></div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? <p className="p-8 text-center text-slate-500">Loading customers...</p> : !customers.length ? <p className="p-8 text-center text-slate-500">No customers found.</p> : (
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Registration date</th><th className="px-5 py-3">Role</th></tr></thead><tbody className="divide-y">{customers.map((customer) => <tr key={customer.id}><td className="px-5 py-4 font-medium">{customer.name}</td><td className="px-5 py-4 text-slate-600">{customer.email}</td><td className="px-5 py-4 text-slate-600">{new Date(customer.created_at).toLocaleDateString()}</td><td className="px-5 py-4 capitalize">{customer.role}</td></tr>)}</tbody></table></div>
        )}
      </section>
    </div>
  );
}
