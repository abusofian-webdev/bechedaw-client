"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Heart, User, LogOut, ArrowRight } from "lucide-react";

interface UserData {
  name?: string;
  email?: string;
  role?: string;
  status?: string;
}

export default function BuyerDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("user");
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch {
      setUser(null);
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    router.push("/login");
  };

  return (
    <main className="min-h-[calc(100vh-80px)] bg-[#f4f7f7] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-teal-800 mb-1">
              Buyer Dashboard
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Welcome, {user?.name || "Buyer"}!
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {user?.email || "Manage your orders and browse marketplace listings."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center mb-3">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">My Orders</h2>
            <p className="text-xs text-slate-500 mt-1">
              Track your active and past orders from Bechedaw.com.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center mb-3">
              <Heart className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">Saved Items</h2>
            <p className="text-xs text-slate-500 mt-1">
              View products you saved to buy later.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center mb-3">
              <User className="w-5 h-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">Account Status</h2>
            <p className="text-xs text-slate-500 mt-1">
              Role: <span className="font-semibold text-slate-800 capitalize">{user?.role || "buyer"}</span>
              {user?.status ? ` • ${user.status}` : ""}
            </p>
          </div>
        </div>

        <div className="mt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-teal-800 hover:bg-teal-900 text-white px-5 py-2.5 text-sm font-medium transition"
          >
            <span>Browse Listings</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </main>
  );
}