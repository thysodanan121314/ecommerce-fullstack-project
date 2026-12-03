"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { getCategories, getProducts } from "@/services/catalogService";
import type { Category, Product } from "@/types/store";

function ProductListing() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(params.get("q") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [sort, setSort] = useState(params.get("sort") || "");

  useEffect(() => {
    queueMicrotask(() => {
      setSearch(params.get("q") || "");
      setCategory(params.get("category") || "");
      setSort(params.get("sort") || "");
    });
  }, [params]);

  useEffect(() => {
    queueMicrotask(() => {
      Promise.all([getProducts(), getCategories()])
        .then(([productData, categoryData]) => {
          setProducts(productData.filter((product) => product.is_active));
          setCategories(categoryData.filter((item) => item.is_active));
        })
        .catch((err: unknown) => setError(err instanceof Error ? err.message : "Unable to load products"))
        .finally(() => setLoading(false));
    });
  }, []);

  function updateUrl(next: { q?: string; category?: string; sort?: string }) {
    const query = new URLSearchParams();
    const nextSearch = next.q ?? search;
    const nextCategory = next.category ?? category;
    const nextSort = next.sort ?? sort;
    if (nextSearch.trim()) query.set("q", nextSearch.trim());
    if (nextCategory) query.set("category", nextCategory);
    if (nextSort) query.set("sort", nextSort);
    router.replace(`${pathname}${query.size ? `?${query.toString()}` : ""}`, { scroll: false });
  }

  const visible = useMemo(() => {
    const filtered = products.filter((product) => {
      const matchesSearch = `${product.name} ${product.description || ""} ${product.category?.name || ""}`.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = !category || String(product.category_id) === category || product.category?.slug === category;
      return matchesSearch && matchesCategory;
    });
    if (sort === "price_asc") filtered.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "price_desc") filtered.sort((a, b) => Number(b.price) - Number(a.price));
    return filtered;
  }, [products, search, category, sort]);

  return (
    <main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-sm font-bold uppercase tracking-wider text-blue-800">The shop</p>
        <h1 className="mt-2 text-3xl font-extrabold text-slate-950 sm:text-4xl">Explore products</h1>
        <p className="mt-2 text-slate-600">Search and filter the products currently available.</p>
      </div>
      <section id="categories" className="mb-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <div>
          <label htmlFor="products-search" className="mb-1.5 block text-sm font-semibold text-slate-900">Search</label>
          <input id="products-search" value={search} onChange={(event) => { setSearch(event.target.value); updateUrl({ q: event.target.value }); }} placeholder="Name, category, or description" className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-500" />
        </div>
        <div>
          <label htmlFor="products-category" className="mb-1.5 block text-sm font-semibold text-slate-900">Category</label>
          <select id="products-category" value={category} onChange={(event) => { setCategory(event.target.value); updateUrl({ category: event.target.value }); }} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900">
            <option value="">All categories</option>
            {categories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="products-sort" className="mb-1.5 block text-sm font-semibold text-slate-900">Sort by price</label>
          <select id="products-sort" value={sort} onChange={(event) => { setSort(event.target.value); updateUrl({ sort: event.target.value }); }} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900">
            <option value="">Featured</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option>
          </select>
        </div>
      </section>
      {error ? <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">{error}</p> : loading ? <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-72 animate-pulse rounded-2xl bg-slate-100" />)}</div> : visible.length ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{visible.map((product, index) => <ProductCard key={product.id} product={product} priority={index === 0} />)}</div>
      ) : <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center"><h2 className="text-lg font-bold text-slate-900">No products match your search</h2><p className="mt-2 text-sm text-slate-600">Try adjusting your search or category filters.</p></div>}
    </main>
  );
}

export default function ProductsPage() {
  return <Suspense fallback={<main className="mx-auto min-h-[60vh] max-w-7xl px-4 py-10 text-slate-700">Loading products...</main>}><ProductListing /></Suspense>;
}
