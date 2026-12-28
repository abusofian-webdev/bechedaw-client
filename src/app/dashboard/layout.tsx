"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, Store, ShieldCheck, ShoppingBag, LogOut } from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const raw = localStorage.getItem("bechedaw_user");
    if (!raw) {
      router.push("/login");
      return;
    }
    setUser(JSON.parse(raw));
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("bechedaw_token");
    localStorage.removeItem("bechedaw_user");
    router.push("/");
    router.refresh();
  };

  const links = [
    { href: "/dashboard/user", label: "User Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/seller", label: "Seller Dashboard", icon: Store },
    { href: "/dashboard/admin", label: "Admin Dashboard", icon: ShieldCheck },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col md:flex-row gap-6">
      <aside className="w-full md:w-64 shrink-0 bg-white border border-slate-200 rounded-2xl p-4 h-fit space-y-4">
        <div className="pb-3 border-b border-slate-100">
          <p className="font-semibold text-slate-900 truncate">
            {user?.name || "Account"}
          </p>
          <p className="text-xs text-slate-500 capitalize">
            Role: {user?.role || "user"}
          </p>
        </div>

        <nav className="space-y-1 text-sm">
          {links.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition font-medium ${
                  active
                    ? "bg-teal-700 text-white"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/listings"
            className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-slate-700 hover:bg-slate-100 font-medium"
          >
            <ShoppingBag className="w-4 h-4" />
            Browse Marketplace
          </Link>
        </nav>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition border-t border-slate-100 pt-3"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </aside>

      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}