"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ShieldCheck,
  Users,
  Package,
  CheckCircle2,
  XCircle,
  Loader2,
  LogOut,
  ArrowLeft,
  RotateCcw,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const SELLER_DECISIONS_KEY = "bechedaw_admin_seller_decisions";
const LISTING_DECISIONS_KEY = "bechedaw_admin_listing_decisions";

const DEMO_SELLERS = [
  {
    _id: "demo-seller-1",
    businessName: "Dhaka Tech Hub",
    businessDescription: "Pre-owned laptops and smartphones",
    status: "pending",
    userId: { name: "Rafiq Islam", email: "rafiq@example.com" },
  },
];

function getSavedDecisions(key: string): Record<string, "approved" | "rejected"> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(localStorage.getItem(key) || "{}");
  } catch {
    return {};
  }
}

function saveDecision(key: string, id: string, status: "approved" | "rejected") {
  const current = getSavedDecisions(key);
  current[id] = status;
  localStorage.setItem(key, JSON.stringify(current));
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [tab, setTab] = useState<"sellers" | "listings">("sellers");
  const [loading, setLoading] = useState(true);

  const [pendingSellers, setPendingSellers] = useState<any[]>([]);
  const [pendingListings, setPendingListings] = useState<any[]>([]);

  const loadData = () => {
    setLoading(true);
    const sellerDecisions = getSavedDecisions(SELLER_DECISIONS_KEY);
    const listingDecisions = getSavedDecisions(LISTING_DECISIONS_KEY);

    Promise.all([
      apiFetch("/admin/seller-applications").catch(() => null),
      apiFetch("/admin/listings").catch(() => null),
    ])
      .then(([sellersRes, listingsRes]) => {
        const rawSellers = sellersRes
          ? Array.isArray(sellersRes)
            ? sellersRes
            : sellersRes.data || []
          : DEMO_SELLERS;

        const filteredSellers = rawSellers.filter(
          (s: any) =>
            !sellerDecisions[s._id] && (s.status || "pending") === "pending"
        );
        setPendingSellers(filteredSellers);

        const rawListings = listingsRes
          ? Array.isArray(listingsRes)
            ? listingsRes
            : listingsRes.data || []
          : (() => {
              try {
                return JSON.parse(
                  localStorage.getItem("bechedaw_my_listings") || "[]"
                );
              } catch {
                return [];
              }
            })();

        const filteredListings = rawListings.filter(
          (item: any) =>
            !listingDecisions[item._id] &&
            (item.status || "pending") === "pending"
        );
        setPendingListings(filteredListings);
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    try {
      const rawUser =
        localStorage.getItem("bechedaw_user") || localStorage.getItem("user");
      if (rawUser) {
        setUser(JSON.parse(rawUser));
      }
    } catch {
      setUser(null);
    }
    loadData();
  }, []);

  const handleSellerAction = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    try {
      await apiFetch(`/admin/seller-applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      saveDecision(SELLER_DECISIONS_KEY, id, status);
      setPendingSellers((prev) => prev.filter((s) => s._id !== id));
      toast.success(`Seller ${status}`);
    } catch {
      saveDecision(SELLER_DECISIONS_KEY, id, status);
      setPendingSellers((prev) => prev.filter((s) => s._id !== id));
      toast.success(`Seller marked as ${status} (saved locally)`);
    }
  };

  const handleListingAction = async (
    id: string,
    status: "approved" | "rejected"
  ) => {
    try {
      await apiFetch(`/admin/listings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      saveDecision(LISTING_DECISIONS_KEY, id, status);
      setPendingListings((prev) => prev.filter((item) => item._id !== id));
      toast.success(`Listing ${status}`);
    } catch {
      saveDecision(LISTING_DECISIONS_KEY, id, status);

      try {
        const local = JSON.parse(
          localStorage.getItem("bechedaw_my_listings") || "[]"
        );
        const updated = local.map((item: any) =>
          item._id === id ? { ...item, status } : item
        );
        localStorage.setItem("bechedaw_my_listings", JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }

      setPendingListings((prev) => prev.filter((item) => item._id !== id));
      toast.success(`Listing marked as ${status} (saved locally)`);
    }
  };

  const handleResetDemoDecisions = () => {
    localStorage.removeItem(SELLER_DECISIONS_KEY);
    localStorage.removeItem(LISTING_DECISIONS_KEY);
    toast.success("Local moderation decisions cleared");
    loadData();
  };

  const handleLogout = () => {
    localStorage.removeItem("bechedaw_token");
    localStorage.removeItem("bechedaw_user");
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#FAF6F0]">
      {/* Sidebar */}
      <aside className="lg:col-span-3 bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-5 space-y-5 h-fit">
        <div className="flex items-center gap-3 pb-4 border-b border-[#E6DFD3]">
          <div className="w-10 h-10 rounded-full bg-[#133840] text-amber-300 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#132A30] truncate">
              {user?.name || "Bechedaw Admin"}
            </p>
            <p className="text-xs text-[#2B8A82] font-semibold">Administrator</p>
          </div>
        </div>

        <nav className="space-y-1 text-sm">
          <button
            type="button"
            onClick={() => setTab("sellers")}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium transition ${
              tab === "sellers"
                ? "bg-[#133840] text-white"
                : "text-[#52656B] hover:bg-[#F1ECE2] hover:text-[#132A30]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Users className="w-4 h-4" />
              Seller Approvals
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/15">
              {pendingSellers.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab("listings")}
            className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-medium transition ${
              tab === "listings"
                ? "bg-[#133840] text-white"
                : "text-[#52656B] hover:bg-[#F1ECE2] hover:text-[#132A30]"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <Package className="w-4 h-4" />
              Listing Moderation
            </span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-white/15">
              {pendingListings.length}
            </span>
          </button>
        </nav>

        <div className="pt-3 border-t border-[#E6DFD3] space-y-1 text-sm">
          <button
            type="button"
            onClick={handleResetDemoDecisions}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-[#52656B] hover:bg-[#F1ECE2] hover:text-[#132A30] rounded-xl"
          >
            <RotateCcw className="w-4 h-4" /> Reset local decisions
          </button>
          <Link
            href="/"
            className="flex items-center gap-2.5 px-3.5 py-2 text-[#52656B] hover:text-[#132A30]"
          >
            <ArrowLeft className="w-4 h-4" /> Back to site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3.5 py-2 text-red-600 hover:bg-red-50 rounded-xl"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:col-span-9 space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#132A30]">Admin Dashboard</h1>
          <p className="text-sm text-[#52656B]">
            Approve seller applications and moderate pending marketplace listings.
          </p>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 py-12 text-sm text-[#52656B]">
            <Loader2 className="w-5 h-5 animate-spin text-[#133840]" />
            Loading admin data...
          </div>
        ) : tab === "sellers" ? (
          <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E6DFD3] text-[11px] uppercase text-[#6B7D82]">
                  <th className="px-5 py-3">Applicant</th>
                  <th className="px-5 py-3">Business</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1ECE2]">
                {pendingSellers.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-8 text-center text-[#6B7D82]"
                    >
                      No pending seller applications.
                    </td>
                  </tr>
                ) : (
                  pendingSellers.map((s) => (
                    <tr key={s._id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#132A30]">
                          {s.userId?.name || "Seller"}
                        </p>
                        <p className="text-xs text-[#6B7D82]">
                          {s.userId?.email || ""}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-[#132A30]">
                          {s.businessName}
                        </p>
                        <p className="text-xs text-[#6B7D82] line-clamp-1">
                          {s.businessDescription}
                        </p>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 capitalize">
                          {s.status || "pending"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleSellerAction(s._id, "approved")}
                          className="inline-flex items-center gap-1 text-xs font-semibold bg-[#2B8A82] hover:bg-[#23716A] text-white px-3 py-1.5 rounded-lg"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSellerAction(s._id, "rejected")}
                          className="inline-flex items-center gap-1 text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-lg"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#E6DFD3] text-[11px] uppercase text-[#6B7D82]">
                  <th className="px-5 py-3">Title</th>
                  <th className="px-5 py-3">Price</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1ECE2]">
                {pendingListings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-5 py-8 text-center text-[#6B7D82]"
                    >
                      No pending listings to moderate.
                    </td>
                  </tr>
                ) : (
                  pendingListings.map((item) => (
                    <tr key={item._id}>
                      <td className="px-5 py-3.5 font-semibold text-[#132A30]">
                        {item.title}
                      </td>
                      <td className="px-5 py-3.5 font-bold text-[#133840]">
                        ৳{Number(item.price || 0).toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 capitalize">
                          {item.status || "pending"}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleListingAction(item._id, "approved")}
                          className="inline-flex items-center gap-1 text-xs font-semibold bg-[#2B8A82] hover:bg-[#23716A] text-white px-3 py-1.5 rounded-lg"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleListingAction(item._id, "rejected")}
                          className="inline-flex items-center gap-1 text-xs font-semibold bg-red-50 hover:bg-red-100 text-red-700 px-3 py-1.5 rounded-lg"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}