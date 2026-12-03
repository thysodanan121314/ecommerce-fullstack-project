import Link from "next/link";

export default function CustomerFooter() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="text-lg font-bold text-white">E-Shop</Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-slate-400">A simple place to explore products and shop with confidence.</p>
        </div>
        <div>
          <h2 className="font-semibold text-white">Explore</h2>
          <div className="mt-3 grid gap-2 text-sm"><Link href="/" className="hover:text-white">Home</Link><Link href="/products" className="hover:text-white">Shop products</Link><Link href="/products#categories" className="hover:text-white">Categories</Link></div>
        </div>
        <div>
          <h2 className="font-semibold text-white">Your account</h2>
          <div className="mt-3 grid gap-2 text-sm"><Link href="/login" className="hover:text-white">Login</Link><Link href="/register" className="hover:text-white">Create account</Link><Link href="/my-orders" className="hover:text-white">My orders</Link></div>
        </div>
        <div>
          <h2 className="font-semibold text-white">Shopping help</h2>
          <p className="mt-3 text-sm leading-6 text-slate-400">Review your order details and status in My Orders after signing in.</p>
        </div>
      </div>
      <div className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-500">
        © E-Shop. All rights reserved.
      </div>
    </footer>
  );
}
