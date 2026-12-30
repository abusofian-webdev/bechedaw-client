"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

const DEMO_ACCOUNTS = [
  {
    role: "Admin",
    email: "admin@bechedaw.com",
    pass: "Admin123",
    userRole: "admin",
    status: "active",
    redirect: "/dashboard/admin",
  },
  {
    role: "Approved Seller",
    email: "seller@bechedaw.com",
    pass: "Seller123",
    userRole: "seller",
    status: "approved",
    redirect: "/dashboard/seller",
  },
  {
    role: "Pending Seller",
    email: "pending@bechedaw.com",
    pass: "Seller123",
    userRole: "seller",
    status: "pending",
    redirect: "/dashboard/seller",
  },
  {
    role: "Buyer",
    email: "buyer@bechedaw.com",
    pass: "Buyer123",
    userRole: "buyer",
    status: "active",
    redirect: "/dashboard/buyer",
  },
  {
    role: "Banned User",
    email: "banned@bechedaw.com",
    pass: "Buyer123",
    userRole: "buyer",
    status: "banned",
    redirect: "/dashboard/buyer",
  },
];

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [image, setImage] = useState("");
  const [role, setRole] = useState<"buyer" | "seller">("buyer");

  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);
  const [error, setError] = useState("");

  // রেজিস্টার ফর্ম সাবমিট করলে
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    const targetPath =
      role === "seller" ? "/dashboard/seller" : "/dashboard/buyer";

    try {
      const data = await apiFetch("/auth/register", {
        method: "POST",
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          image: image.trim() || undefined,
          role,
        }),
      });

      if (data?.token) localStorage.setItem("token", data.token);
      if (data?.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      } else {
        localStorage.setItem(
          "user",
          JSON.stringify({ name: name.trim(), email: email.trim(), role })
        );
      }
      router.push(targetPath);
    } catch {
      // সার্ভার অফলাইন থাকলেও লোকাল সেশন সেভ করে নিজ নিজ ড্যাশবোর্ডে নিয়ে যাবে
      localStorage.setItem(
        "user",
        JSON.stringify({ name: name.trim(), email: email.trim(), role })
      );
      localStorage.setItem("token", "local-demo-token");
      router.push(targetPath);
    } finally {
      setLoading(false);
    }
  };

  // ডানপাশের Demo Account-এ ক্লিক করলে
  const handleDemoLogin = async (acc: (typeof DEMO_ACCOUNTS)[number]) => {
    setError("");
    setDemoLoading(acc.email);

    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: acc.email, password: acc.pass }),
      });

      if (data?.token) localStorage.setItem("token", data.token);
      if (data?.user) {
        localStorage.setItem("user", JSON.stringify(data.user));
      } else {
        localStorage.setItem(
          "user",
          JSON.stringify({
            name: acc.role,
            email: acc.email,
            role: acc.userRole,
            status: acc.status,
          })
        );
      }
      router.push(acc.redirect);
    } catch {
      localStorage.setItem(
        "user",
        JSON.stringify({
          name: acc.role,
          email: acc.email,
          role: acc.userRole,
          status: acc.status,
        })
      );
      localStorage.setItem("token", "local-demo-token");
      router.push(acc.redirect);
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <main className="min-h-[calc(100vh-80px)] bg-[#f4f7f7] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Register Form */}
        <section className="lg:col-span-6">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-teal-800 mb-2">
            Welcome to the community
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight">
            Make yourself at home.
          </h1>
          <p className="text-sm text-slate-500 mt-2 mb-7">
            Join the community giving good things a second life.
          </p>

          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Full name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1.5">
                Profile Image URL{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://"
                className="w-full rounded-xl bg-white border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div className="pt-1">
              <p className="text-xs font-semibold text-slate-800 mb-2">
                I want to
              </p>
              <div className="grid grid-cols-2 gap-3">
                <label
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 cursor-pointer text-sm transition ${
                    role === "buyer"
                      ? "bg-white border-teal-700 text-slate-900 ring-1 ring-teal-700"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="buyer"
                    checked={role === "buyer"}
                    onChange={() => setRole("buyer")}
                    className="accent-teal-700"
                  />
                  <span>Buy</span>
                </label>

                <label
                  className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 cursor-pointer text-sm transition ${
                    role === "seller"
                      ? "bg-white border-teal-700 text-slate-900 ring-1 ring-teal-700"
                      : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="seller"
                    checked={role === "seller"}
                    onChange={() => setRole("seller")}
                    className="accent-teal-700"
                  />
                  <span>Sell</span>
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 rounded-full bg-teal-800 hover:bg-teal-900 disabled:opacity-60 text-white text-sm font-medium py-3 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Creating account...</span>
                </>
              ) : (
                <>
                  <span>Create account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="text-xs text-slate-500 mt-5">
            Already a member?{" "}
            <Link
              href="/login"
              className="font-semibold text-teal-800 hover:underline"
            >
              Log in
            </Link>
          </p>
        </section>

        {/* Right Column: Demo Account Panel */}
        <aside className="lg:col-span-6">
          <div className="rounded-3xl bg-[#eaf1f1] border border-slate-200/80 p-6 sm:p-8">
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-teal-800 mb-2">
              Explore the demo
            </p>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Try a demo account
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 mb-5">
              Everything here is simulated and saved only in your browser.
              Choose an account to see how it works.
            </p>

            <div className="space-y-2.5">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  disabled={demoLoading === acc.email}
                  onClick={() => handleDemoLogin(acc)}
                  className="w-full text-left rounded-2xl bg-white hover:bg-slate-50 border border-slate-200/90 px-4 py-3 flex items-center justify-between transition group cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {acc.role}
                    </p>
                    <p className="text-xs text-slate-500">
                      {acc.email} / {acc.pass}
                    </p>
                  </div>
                  {demoLoading === acc.email ? (
                    <Loader2 className="w-4 h-4 animate-spin text-teal-700" />
                  ) : (
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-teal-800 group-hover:translate-x-0.5 transition" />
                  )}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}