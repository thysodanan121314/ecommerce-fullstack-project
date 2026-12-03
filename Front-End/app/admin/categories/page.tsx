"use client";

import { useEffect, useState } from "react";

type Category = { id: number; name: string; slug: string; description?: string; is_active: boolean };

export default function CategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState({ name: "", description: "", is_active: true });

  async function load() {
    setLoading(true);
    const response = await fetch("/api/admin/categories", { cache: "no-store" });
    const body = await response.json();
    if (!response.ok) { setError(body.message || "Failed to load categories"); }
    else setItems(body.data || []);
    setLoading(false);
  }
  useEffect(() => {
    queueMicrotask(() => { void load(); });
  }, []);

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 font-semibold">{editing ? "Edit category" : "Create category"}</h2>
        <form onSubmit={(event) => {
          event.preventDefault();
          const id = editing?.id;
          void fetch(id ? `/api/admin/categories/${id}` : "/api/admin/categories", { method: id ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
            .then(async (response) => { const body = await response.json(); if (!response.ok) throw new Error(body.message || "Save failed"); })
            .then(() => { setEditing(null); setForm({ name: "", description: "", is_active: true }); void load(); })
            .catch((err) => setError(err instanceof Error ? err.message : "Save failed"));
        }} className="grid gap-3 md:grid-cols-[1fr_2fr_auto_auto]">
          <input required placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-lg border px-3 py-2" />
          <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="rounded-lg border px-3 py-2" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />Active</label>
          <button className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white">{editing ? "Update" : "Create"}</button>
        </form>
      </div>
      {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? <p className="p-8 text-center text-slate-500">Loading categories...</p> : !items.length ? <p className="p-8 text-center text-slate-500">No categories found.</p> : (
          <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Slug</th><th className="px-5 py-3">Description</th><th className="px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y">{items.map((category) => <tr key={category.id}><td className="px-5 py-4 font-medium">{category.name}</td><td className="px-5 py-4 text-slate-600">{category.slug}</td><td className="px-5 py-4 text-slate-600">{category.description || "-"}</td><td className="px-5 py-4">{category.is_active ? "Active" : "Inactive"}</td><td className="px-5 py-4"><button onClick={() => { setEditing(category); setForm({ name: category.name, description: category.description || "", is_active: category.is_active }); }} className="mr-3 text-blue-600">Edit</button><button onClick={() => {
            if (!window.confirm("Delete this category?")) return;
            void fetch(`/api/admin/categories/${category.id}`, { method: "DELETE" }).then(async (response) => { if (!response.ok) { const body = await response.json(); throw new Error(body.message || "Delete failed"); } }).then(() => void load()).catch((err) => setError(err instanceof Error ? err.message : "Delete failed"));
          }} className="text-red-600">Delete</button></td></tr>)}</tbody></table></div>
        )}
      </section>
    </div>
  );
}
