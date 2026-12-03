"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { getCategories, getProducts } from "@/services/catalogService";
import type { Category, Product } from "@/types/store";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      Promise.all([getProducts(), getCategories()])
        .then(([productData, categoryData]) => {
          setProducts(productData.filter((product) => product.is_active));
          setCategories(categoryData.filter((category) => category.is_active));
        })
        .catch((err: unknown) => setError(err instanceof Error ? err.message : "Unable to load the storefront"))
        .finally(() => setLoading(false));
    });
  }, []);

  return (
    <main>
      <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-300">Thoughtful finds, easy shopping</p>
            <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl lg:text-6xl">Find what you need. Enjoy every choice.</h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg">Explore our selection, compare details, and find the right products for your everyday life.</p>
            <Link href="/products" className="mt-8 inline-flex min-h-12 items-center rounded-xl bg-blue-600 px-6 font-bold text-white shadow-lg shadow-blue-950/30 hover:bg-blue-500">Shop products <span aria-hidden className="ml-2">→</span></Link>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[520px]">
            <div className="absolute inset-[12%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(96,165,250,0.42)_0%,rgba(37,99,235,0.2)_42%,transparent_72%)]" aria-hidden="true" />
            <div className="absolute left-1/2 top-1/2 h-[78%] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/10" aria-hidden="true" />
            <Image
              src="/headphones-hero.webp"
              alt="Sleek black over-ear headphones"
              fill
              priority
              unoptimized
              sizes="(max-width: 1024px) 90vw, 45vw"
              className="object-contain drop-shadow-[0_28px_28px_rgba(0,0,0,0.45)]"
            />
          </div>
        </div>
      </section>

      <section id="categories" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div><p className="text-sm font-bold uppercase tracking-wider text-blue-800">Browse</p><h2 className="mt-2 text-3xl font-bold text-slate-950">Shop by category</h2></div>
          <Link href="/products" className="hidden text-sm font-bold text-blue-800 hover:text-blue-950 sm:block">Explore all products →</Link>
        </div>
        {loading ? <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-28 animate-pulse rounded-2xl bg-slate-100" />)}</div> : categories.length ? (
          <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {categories.slice(0, 8).map((category, index) => (
              <Link key={category.id} href={`/products?category=${category.id}`} className={`rounded-2xl border border-slate-200 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${index % 2 ? "bg-blue-50" : "bg-slate-50"}`}>
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-lg font-bold text-blue-800 shadow-sm">{category.name[0]?.toUpperCase()}</span>
                <span className="mt-4 block font-semibold text-slate-950">{category.name}</span>
                <span className="mt-1 block text-sm text-slate-600">Explore products →</span>
              </Link>
            ))}
          </div>
        ) : <p className="mt-6 rounded-xl bg-slate-50 p-6 text-slate-700">No active categories are available right now.</p>}
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div><p className="text-sm font-bold uppercase tracking-wider text-blue-800">Picked for you</p><h2 className="mt-2 text-3xl font-bold text-slate-950">Featured products</h2></div>
            <Link href="/products" className="text-sm font-bold text-blue-800 hover:text-blue-950">View all →</Link>
          </div>
          {error ? <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">{error}</p> : loading ? <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-72 animate-pulse rounded-2xl bg-white" />)}</div> : products.length ? (
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{products.slice(0, 4).map((product, index) => <ProductCard key={product.id} product={product} priority={index === 0} />)}</div>
          ) : <p className="mt-6 rounded-xl bg-white p-6 text-slate-700">No active products are available right now.</p>}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-8 rounded-3xl bg-blue-50 p-7 sm:p-10 md:grid-cols-[1fr_auto] md:items-center">
          <div><p className="text-sm font-bold uppercase tracking-wider text-blue-800">A simpler shopping experience</p><h2 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl">Take your time. Find your fit.</h2><p className="mt-3 max-w-2xl leading-7 text-slate-700">Explore product details, check availability, and keep everything you choose together in your cart.</p></div>
          <Link href="/products" className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-5 font-semibold text-white hover:bg-slate-800">Browse the shop</Link>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-3">
          {[["Considered selection", "Browse products and compare the details that matter to you."], ["Clear product details", "Check pricing, descriptions, and availability before you choose."], ["Order visibility", "Review your order status from your account after checkout."]].map(([heading, copy]) => <div key={heading} className="rounded-2xl border border-slate-200 p-6"><h3 className="font-bold text-slate-950">{heading}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p></div>)}
        </div>
      </section>
    </main>
  );
}
