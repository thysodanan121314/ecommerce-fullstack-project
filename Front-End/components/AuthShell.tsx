import type { ReactNode } from "react";
import Link from "next/link";

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative overflow-hidden bg-slate-100 px-4 py-10 sm:py-14">
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-blue-200/50 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-36 right-0 h-96 w-96 rounded-full bg-indigo-200/40 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto grid max-w-6xl overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-[0_30px_80px_-35px_rgba(15,23,42,0.35)] lg:min-h-[650px] lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-10 text-white lg:flex xl:p-14">
          <div className="absolute -right-20 top-28 h-72 w-72 rounded-full border border-white/10" aria-hidden="true" />
          <div className="absolute -right-8 top-40 h-48 w-48 rounded-full border border-white/10" aria-hidden="true" />
          <Link href="/" className="relative flex w-fit items-center gap-3 text-xl font-extrabold">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-600">E</span>
            E-Shop
          </Link>
          <div className="relative max-w-md py-10">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-blue-300">Welcome to E-Shop</p>
            <h2 className="mt-5 text-4xl font-extrabold leading-tight xl:text-5xl">Good finds are just around the corner.</h2>
            <p className="mt-5 text-base leading-7 text-slate-300">Browse products, keep your cart in sync, and follow your orders from one simple account.</p>
            <div className="mt-9 grid gap-3">
              {["Explore the latest catalog", "Save your cart as you shop", "Keep track of your orders"].map((item, index) => (
                <div key={item} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-blue-500/20 text-xs font-bold text-blue-200">{String(index + 1).padStart(2, "0")}</span>
                  <span className="text-sm font-medium text-slate-200">{item}</span>
                </div>
              ))}
            </div>
          </div>
          <p className="relative text-xs text-slate-400">A more comfortable way to shop.</p>
        </aside>
        <section className="flex items-center justify-center px-5 py-9 sm:px-10 lg:px-12">
          <div className="w-full max-w-md">
            <Link href="/" className="mb-8 inline-flex items-center gap-2 font-bold text-slate-950 lg:hidden">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-blue-700 text-white">E</span>
              E-Shop
            </Link>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}
