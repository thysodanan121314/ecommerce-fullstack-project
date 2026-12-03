"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { getProduct, getProducts } from "@/services/catalogService";
import type { Product } from "@/types/store";

function imageUrl(path: string) {
  return `/api/product-media/${path.split("/").map(encodeURIComponent).join("/")}`;
}

function ProductDetails() {
  const { id } = useParams<{ id: string }>();
  const { user, isAuthenticated } = useAuth();
  const { addItem } = useCart();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    queueMicrotask(() => {
      Promise.all([getProduct(id), getProducts()])
        .then(([item, products]) => {
          if (!item.is_active) throw new Error("This product is currently unavailable.");
          setProduct(item);
          setRelated(products.filter((other) => other.is_active && other.category_id === item.category_id && other.id !== item.id).slice(0, 4));
        })
        .catch((err: unknown) => setError(err instanceof Error ? err.message : "Unable to load this product"))
        .finally(() => setLoading(false));
    });
  }, [id]);

  async function add() {
    if (!product || !product.stock) return;
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    if (user?.role !== "customer") {
      setMessage("Shopping cart is available to customer accounts.");
      return;
    }
    setAdding(true);
    setMessage("");
    try {
      await addItem(product.id, quantity);
      setMessage("Product added to your cart.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not add this product.");
    } finally {
      setAdding(false);
    }
  }

  if (loading) return <main className="mx-auto max-w-7xl px-4 py-16 text-slate-700 sm:px-6 lg:px-8">Loading product...</main>;
  if (error || !product) return <main className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8"><p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">{error || "Product not found."}</p><Link href="/products" className="mt-5 inline-block font-semibold text-blue-800">← Back to shop</Link></main>;

  const images = product.images || [];
  const activeImage = images[selectedImage] || images.find((image) => image.is_primary) || images[0];
  const canPurchase = product.stock > 0;

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/products" className="text-sm font-semibold text-blue-800 hover:text-blue-950">← Continue shopping</Link>
      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-3xl bg-slate-100">
            {activeImage ? <Image src={imageUrl(activeImage.image_path)} alt={product.name} fill priority unoptimized sizes="(max-width: 1024px) 100vw, 50vw" className="object-contain" /> : <div className="grid h-full place-items-center text-slate-500">No product image</div>}
          </div>
          {images.length > 1 && <div className="mt-3 flex gap-3 overflow-x-auto">{images.map((image, index) => <button key={image.id} onClick={() => setSelectedImage(index)} className={`relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 ${selectedImage === index ? "border-blue-700" : "border-slate-200"}`} aria-label={`View product image ${index + 1}`}><Image src={imageUrl(image.image_path)} alt="" fill unoptimized className="object-cover" /></button>)}</div>}
        </div>
        <div className="lg:py-6">
          {product.category?.name && <p className="text-sm font-bold uppercase tracking-wider text-blue-800">{product.category.name}</p>}
          <h1 className="mt-2 text-3xl font-extrabold text-slate-950 sm:text-4xl">{product.name}</h1>
          <p className="mt-5 text-3xl font-bold text-slate-950">${Number(product.price).toFixed(2)}</p>
          <p className={`mt-3 text-sm font-semibold ${canPurchase ? "text-emerald-800" : "text-red-700"}`}>{canPurchase ? `${product.stock} available` : "Out of stock"}</p>
          <div className="my-6 border-t border-slate-200" />
          <h2 className="font-bold text-slate-950">Product details</h2>
          <p className="mt-3 whitespace-pre-line leading-7 text-slate-700">{product.description || "No description is available for this product."}</p>
          <div className="mt-8 flex flex-wrap items-end gap-4">
            <div>
              <label htmlFor="product-quantity" className="mb-1.5 block text-sm font-semibold text-slate-900">Quantity</label>
              <div className="flex items-center rounded-lg border border-slate-300">
                <button aria-label="Decrease quantity" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="h-11 w-11 text-lg font-semibold text-slate-800 disabled:text-slate-300">−</button>
                <input id="product-quantity" type="number" min={1} max={product.stock} disabled={!product.stock} value={quantity} onChange={(event) => setQuantity(Math.min(product.stock, Math.max(1, Number(event.target.value) || 1)))} className="h-11 w-14 border-x border-slate-300 text-center font-semibold text-slate-950 outline-none disabled:bg-slate-100" />
                <button aria-label="Increase quantity" disabled={quantity >= product.stock} onClick={() => setQuantity((value) => Math.min(product.stock, value + 1))} className="h-11 w-11 text-lg font-semibold text-slate-800 disabled:text-slate-300">+</button>
              </div>
            </div>
            <button onClick={() => void add()} disabled={!canPurchase || adding} className="min-h-11 flex-1 rounded-xl bg-blue-700 px-6 font-bold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300 sm:flex-none">{adding ? "Adding..." : "Add to cart"}</button>
          </div>
          {message && <p role="status" className="mt-4 rounded-lg bg-blue-50 p-3 text-sm font-medium text-blue-900">{message}</p>}
        </div>
      </div>
      {related.length > 0 && <section className="mt-16"><h2 className="text-2xl font-bold text-slate-950">Related products</h2><div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">{related.map((item) => <Link key={item.id} href={`/products/${item.id}`} className="rounded-xl border border-slate-200 bg-white p-4 hover:shadow-md"><p className="font-semibold text-slate-950">{item.name}</p><p className="mt-2 font-bold text-slate-800">${Number(item.price).toFixed(2)}</p></Link>)}</div></section>}
    </main>
  );
}

export default function ProductDetailPage() {
  return <Suspense fallback={<main className="mx-auto max-w-7xl px-4 py-16 text-slate-700">Loading product...</main>}><ProductDetails /></Suspense>;
}
