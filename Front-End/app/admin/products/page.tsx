"use client";

import { useEffect, useState } from "react";
import Image from "next/image";

type ProductImage = { id: number; image_path: string; is_primary: boolean };
type Product = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  price: number;
  stock: number;
  is_active: boolean;
  category_id?: number | null;
  category?: { name: string };
  images?: ProductImage[];
};
type Category = { id: number; name: string };

const inputClass =
  "w-full rounded-lg border border-slate-400 bg-white px-3 py-2.5 text-sm text-slate-950 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100";
const labelClass = "mb-1.5 block text-sm font-semibold text-slate-900";

function imageUrl(imagePath: string) {
  return `/api/product-media/${imagePath.split("/").map(encodeURIComponent).join("/")}`;
}

export default function ProductsAdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [image, setImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");
  const [deletingImageId, setDeletingImageId] = useState<number | null>(null);
  const [form, setForm] = useState({
    name: "",
    slug: "",
    description: "",
    price: "0",
    stock: "0",
    is_active: true,
    category_id: "",
  });

  function clearImage() {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImage(null);
    setImagePreview("");
  }

  function selectImage(file: File | null) {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImage(file);
    setImagePreview(file ? URL.createObjectURL(file) : "");
  }

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        fetch("/api/admin/products", { cache: "no-store" }),
        fetch("/api/admin/categories", { cache: "no-store" }),
      ]);
      const [productsBody, categoriesBody] = await Promise.all([
        productsRes.json(),
        categoriesRes.json(),
      ]);
      if (!productsRes.ok) throw new Error(productsBody.message || "Failed to load products");
      if (!categoriesRes.ok) throw new Error(categoriesBody.message || "Failed to load categories");
      setProducts(productsBody.data || []);
      setCategories(categoriesBody.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load products");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => { void load(); });
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      category_id: form.category_id ? Number(form.category_id) : null,
    };
    const id = editing?.id;
    const response = await fetch(id ? `/api/admin/products/${id}` : "/api/admin/products", {
      method: id ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await response.json();
    if (!response.ok) throw new Error(body.message || "Product save failed");

    const savedProduct = body.data as Product;
    if (image) {
      const imageData = new FormData();
      imageData.set("product_id", String(savedProduct.id));
      imageData.set("image", image);
      imageData.set("is_primary", "1");

      const imageResponse = await fetch("/api/admin/product-images", {
        method: "POST",
        body: imageData,
      });
      const imageBody = await imageResponse.json();
      if (!imageResponse.ok) {
        setEditing(savedProduct);
        throw new Error(`Product saved, but the image could not be uploaded: ${imageBody.message || "Upload failed"}`);
      }
    }

    setShowForm(false);
    setEditing(null);
    clearImage();
    await load();
  }

  async function remove(id: number) {
    if (!window.confirm("Delete this product?")) return;
    const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const body = await response.json();
      setError(body.message || "Delete failed");
      return;
    }
    await load();
  }

  async function removeImage(imageId: number) {
    if (!editing || !window.confirm("Delete this product image?")) return;
    setDeletingImageId(imageId);
    setError("");
    try {
      const response = await fetch(`/api/admin/product-images/${imageId}`, { method: "DELETE" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Image delete failed");

      const images = (editing.images || []).filter((item) => item.id !== imageId);
      setEditing({ ...editing, images });
      setProducts((current) => current.map((product) =>
        product.id === editing.id ? { ...product, images } : product,
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image delete failed");
    } finally {
      setDeletingImageId(null);
    }
  }

  function openCreate() {
    setEditing(null);
    clearImage();
    setError("");
    setForm({
      name: "",
      slug: "",
      description: "",
      price: "0",
      stock: "0",
      is_active: true,
      category_id: "",
    });
    setShowForm(true);
  }

  function openEdit(product: Product) {
    setEditing(product);
    clearImage();
    setError("");
    setForm({
      name: product.name,
      slug: product.slug,
      description: product.description || "",
      price: String(product.price),
      stock: String(product.stock),
      is_active: product.is_active,
      category_id: product.category_id ? String(product.category_id) : "",
    });
    setShowForm(true);
  }

  const visible = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:w-72">
          <label htmlFor="product-search" className={labelClass}>Search products</label>
          <input
            id="product-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by product name"
            className={inputClass}
          />
        </div>
        <button onClick={openCreate} className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">
          Create Product
        </button>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm font-medium text-red-800">{error}</p>}

      {showForm && (
        <form
          onSubmit={(event) => void submit(event).catch((err) => setError(err instanceof Error ? err.message : "Save failed"))}
          className="grid gap-4 rounded-xl border border-slate-300 bg-white p-5 shadow-sm md:grid-cols-2"
        >
          <div>
            <label htmlFor="product-name" className={labelClass}>Product name</label>
            <input id="product-name" required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className={inputClass} />
          </div>
          <div>
            <label htmlFor="product-slug" className={labelClass}>Product slug</label>
            <input id="product-slug" required value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} className={inputClass} />
          </div>
          <div>
            <label htmlFor="product-price" className={labelClass}>Price</label>
            <input id="product-price" type="number" min="0" step="0.01" required value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} className={inputClass} />
          </div>
          <div>
            <label htmlFor="product-stock" className={labelClass}>Stock quantity</label>
            <input id="product-stock" type="number" min="0" required value={form.stock} onChange={(event) => setForm({ ...form, stock: event.target.value })} className={inputClass} />
          </div>
          <div>
            <label htmlFor="product-category" className={labelClass}>Category</label>
            <select id="product-category" value={form.category_id} onChange={(event) => setForm({ ...form, category_id: event.target.value })} className={inputClass}>
              <option value="">No category</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="product-description" className={labelClass}>Description</label>
            <textarea id="product-description" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} className={inputClass} rows={1} />
          </div>
          <div>
            <label htmlFor="product-image" className={labelClass}>Product image</label>
            <input
              id="product-image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => selectImage(event.target.files?.[0] || null)}
              className="block w-full text-sm text-slate-900 file:mr-3 file:rounded-md file:border-0 file:bg-blue-100 file:px-3 file:py-2 file:font-semibold file:text-blue-900 hover:file:bg-blue-200"
            />
            <p className="mt-1 text-xs text-slate-700">JPG, PNG, or WebP; maximum 5 MB.</p>
            {imagePreview && <Image src={imagePreview} alt="Selected product preview" width={96} height={96} unoptimized className="mt-3 h-24 w-24 rounded-lg border border-slate-300 object-cover" />}
            {editing?.images?.length ? (
              <div className="mt-4">
                <p className="mb-2 text-sm font-semibold text-slate-900">Saved product images</p>
                <div className="flex flex-wrap gap-3">
                  {editing.images.map((savedImage) => (
                    <div key={savedImage.id} className="relative">
                      <Image src={imageUrl(savedImage.image_path)} alt={`${editing.name} product image`} width={96} height={96} unoptimized className="h-24 w-24 rounded-lg border border-slate-300 object-cover" />
                      {savedImage.is_primary && <span className="absolute bottom-1 left-1 rounded bg-slate-950/85 px-1.5 py-0.5 text-[10px] font-semibold text-white">Primary</span>}
                      <button
                        type="button"
                        aria-label={`Delete image ${savedImage.id}`}
                        title="Delete image"
                        disabled={deletingImageId === savedImage.id}
                        onClick={() => void removeImage(savedImage.id)}
                        className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full border-2 border-white bg-red-700 text-lg font-bold leading-none text-white shadow hover:bg-red-800 disabled:opacity-50"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ) : editing && <p className="mt-3 text-sm text-slate-600">No saved images for this product.</p>}
          </div>
          <div className="flex items-center pt-6">
            <label className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <input type="checkbox" checked={form.is_active} onChange={(event) => setForm({ ...form, is_active: event.target.checked })} className="h-4 w-4 accent-blue-700" />
              Active product
            </label>
          </div>
          <div className="flex gap-2 md:col-span-2">
            <button className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Save product</button>
            <button type="button" onClick={() => { setShowForm(false); setError(""); }} className="rounded-lg border border-slate-400 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100">Cancel</button>
          </div>
        </form>
      )}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? <p className="p-8 text-center text-slate-700">Loading products...</p> : !visible.length ? <p className="p-8 text-center text-slate-700">No products found.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-100 text-xs uppercase text-slate-700">
                <tr><th className="px-5 py-3">Product</th><th className="px-5 py-3">Category</th><th className="px-5 py-3">Price</th><th className="px-5 py-3">Stock</th><th className="px-5 py-3">Status</th><th className="px-5 py-3">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {visible.map((product) => {
                  const primaryImage = product.images?.find((item) => item.is_primary) || product.images?.[0];
                  return (
                    <tr key={product.id}>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {primaryImage ? <Image src={imageUrl(primaryImage.image_path)} alt={product.name} width={48} height={48} unoptimized className="h-12 w-12 rounded-lg border border-slate-300 object-cover" /> : <div className="grid h-12 w-12 place-items-center rounded-lg bg-slate-100 text-xs font-medium text-slate-700">No image</div>}
                          <span className="font-semibold text-slate-950">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-800">{product.category?.name || "-"}</td>
                      <td className="px-5 py-4 text-slate-900">${Number(product.price).toFixed(2)}</td>
                      <td className="px-5 py-4 text-slate-900">{product.stock}</td>
                      <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${product.is_active ? "bg-emerald-100 text-emerald-900" : "bg-slate-200 text-slate-800"}`}>{product.is_active ? "Active" : "Inactive"}</span></td>
                      <td className="px-5 py-4">
                        <button onClick={() => openEdit(product)} className="mr-3 font-semibold text-blue-800 hover:text-blue-950">Edit</button>
                        <button onClick={() => void remove(product.id)} className="font-semibold text-red-700 hover:text-red-900">Delete</button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
