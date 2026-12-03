"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthShell from "@/components/AuthShell";
import { useAuth } from "@/context/AuthContext";

const fieldClass = "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-950 placeholder:text-slate-400 outline-none transition focus:border-blue-600 focus:ring-4 focus:ring-blue-100";

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (form.password !== form.password_confirmation) {
      setError("The passwords do not match.");
      return;
    }
    try {
      await register(form);
      router.replace("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed. Please try again.");
    }
  }

  return (
    <AuthShell>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-blue-800">Join E-Shop</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">Create your account</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">Sign up to keep your cart and order history together.</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        <div>
          <label htmlFor="register-name" className="mb-2 block text-sm font-semibold text-slate-900">Full name</label>
          <input id="register-name" type="text" autoComplete="name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Your name" required maxLength={255} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="register-email" className="mb-2 block text-sm font-semibold text-slate-900">Email address</label>
          <input id="register-email" type="email" autoComplete="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} placeholder="you@example.com" required className={fieldClass} />
        </div>
        <div>
          <label htmlFor="register-password" className="mb-2 block text-sm font-semibold text-slate-900">Password</label>
          <input id="register-password" type="password" autoComplete="new-password" value={form.password} onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))} placeholder="At least 8 characters" required minLength={8} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="register-confirm-password" className="mb-2 block text-sm font-semibold text-slate-900">Confirm password</label>
          <input id="register-confirm-password" type="password" autoComplete="new-password" value={form.password_confirmation} onChange={(event) => setForm((current) => ({ ...current, password_confirmation: event.target.value }))} placeholder="Enter your password again" required minLength={8} className={fieldClass} />
        </div>

        {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">{error}</p>}

        <button type="submit" disabled={isLoading} className="flex min-h-12 w-full items-center justify-center rounded-xl bg-blue-700 px-5 font-bold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60">
          {isLoading ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Already have an account? <Link href="/login" className="font-bold text-blue-800 hover:text-blue-950">Sign in</Link>
      </p>
    </AuthShell>
  );
}
