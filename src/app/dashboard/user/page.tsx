"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  LayoutGrid,
  Package,
  Heart,
  Star,
  Store,
  User as UserIcon,
  LogOut,
  ArrowLeft,
  Camera,
  Loader2,
  Save,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { uploadToImgBB } from "@/lib/uploadImage";

function UserDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "overview";

  const [tab, setTab] = useState(initialTab);
  const [user, setUser] = useState<any>({ name: "Buyer", role: "user" });
  const [orders, setOrders] = useState<any[]>([]);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  // Profile edit states
  const [profileName, setProfileName] = useState("");
  const [profileImage, setProfileImage] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    setTab(searchParams.get("tab") || "overview");
  }, [searchParams]);

  useEffect(() => {
    try {
      const rawUser =
        localStorage.getItem("bechedaw_user") || localStorage.getItem("user");
      if (rawUser) {
        const parsed = JSON.parse(rawUser);
        setUser(parsed);
        setProfileName(parsed?.name || "");
        setProfileImage(parsed?.image || "");
      }
      const rawOrders = localStorage.getItem("bechedaw_orders");
      if (rawOrders) setOrders(JSON.parse(rawOrders));
    } catch {
      setOrders([]);
    }
  }, []);

  // Verify Stripe payment on redirect & clear cart
  useEffect(() => {
    const paymentStatus = searchParams.get("payment");
    const sessionId = searchParams.get("session_id");

    if (paymentStatus !== "success" || !sessionId) return;

    let cancelled = false;
    setVerifyingPayment(true);
    setTab("orders");

    apiFetch("/orders/verify", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        if (cancelled) return;

        // Clear cart storage after successful payment
        localStorage.removeItem("cart");
        localStorage.removeItem("bechedaw_cart");
        window.dispatchEvent(new Event("storage"));

        const verifiedOrder = res?.order;
        const paymentInfo = res?.payment;

        if (verifiedOrder) {
          const normalizedOrder = {
            _id: verifiedOrder._id || sessionId.slice(-8),
            listingTitle: verifiedOrder.listingTitle || "Marketplace Order",
            amount: verifiedOrder.amount || paymentInfo?.amount || 0,
            paymentStatus: verifiedOrder.paymentStatus || "paid",
            status: verifiedOrder.status || "confirmed",
            transactionId:
              verifiedOrder.transactionId ||
              paymentInfo?.transactionId ||
              sessionId,
            paymentMethod:
              verifiedOrder.paymentMethod || paymentInfo?.method || "stripe",
            paidAt:
              verifiedOrder.paidAt ||
              paymentInfo?.paidAt ||
              new Date().toISOString(),
          };

          setOrders((prev) => {
            const exists = prev.some(
              (o) =>
                o._id === normalizedOrder._id ||
                o.transactionId === normalizedOrder.transactionId
            );
            const next = exists ? prev : [normalizedOrder, ...prev];
            localStorage.setItem("bechedaw_orders", JSON.stringify(next));
            return next;
          });
        }

        toast.success("Payment verified & cart cleared!");
        router.replace("/dashboard/user?tab=orders");
      })
      .catch((err: any) => {
        if (cancelled) return;
        toast.error(err?.message || "Payment verification failed");
      })
      .finally(() => {
        if (!cancelled) setVerifyingPayment(false);
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams, router]);

  const totalSpent = orders.reduce(
    (sum, o) => sum + Number(o.amount || 0),
    0
  );

  const handleLogout = () => {
    localStorage.removeItem("bechedaw_token");
    localStorage.removeItem("token");
    localStorage.removeItem("bechedaw_user");
    localStorage.removeItem("user");
    router.push("/");
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const url = await uploadToImgBB(file);
      setProfileImage(url);
      toast.success("Photo uploaded! Click Save Changes to update.");
    } catch (err: any) {
      toast.error(err?.message || "Failed to upload photo");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    setSavingProfile(true);
    try {
      const updatedUser = {
        ...user,
        name: profileName.trim(),
        image: profileImage,
      };
      setUser(updatedUser);
      localStorage.setItem("bechedaw_user", JSON.stringify(updatedUser));
      localStorage.setItem("user", JSON.stringify(updatedUser));
      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Could not save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#FAF6F0]">
      {/* Sidebar */}
      <aside className="lg:col-span-3 bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-5 space-y-5 h-fit">
        <div className="flex items-center gap-3 pb-4 border-b border-[#E6DFD3]">
          {user?.image ? (
            <img
              src={user.image}
              alt={user?.name || "User"}
              className="w-10 h-10 rounded-full object-cover border border-[#E6DFD3]"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-[#133840] text-amber-300 font-bold flex items-center justify-center uppercase">
              {(user?.name || "U").charAt(0)}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#132A30] truncate">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-[#6B7D82] capitalize">
              {user?.role || "user"}
            </p>
          </div>
        </div>

        <nav className="space-y-1 text-sm">
          {[
            { id: "overview", label: "Overview", icon: LayoutGrid },
            { id: "orders", label: "My Orders", icon: Package },
            { id: "wishlist", label: "Wishlist", icon: Heart },
            { id: "reviews", label: "My Reviews", icon: Star },
            { id: "seller", label: "Become a Seller", icon: Store },
            { id: "profile", label: "Profile", icon: UserIcon },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl font-medium transition ${
                tab === id
                  ? "bg-[#133840] text-white"
                  : "text-[#52656B] hover:bg-[#F1ECE2] hover:text-[#132A30]"
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </nav>

        <div className="pt-3 border-t border-[#E6DFD3] space-y-1 text-sm">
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
        {verifyingPayment && (
          <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-2xl p-4 flex items-center gap-2.5 text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin" />
            Verifying your Stripe payment and updating your order...
          </div>
        )}

        {tab === "overview" && (
          <>
            <h1 className="text-2xl font-bold text-[#132A30]">
              Buyer Dashboard
            </h1>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-5">
                <p className="text-[11px] font-bold uppercase text-[#6B7D82]">
                  Total Orders
                </p>
                <p className="text-2xl font-bold text-[#132A30] mt-1">
                  {orders.length}
                </p>
                <p className="text-xs text-[#6B7D82]">All your purchases</p>
              </div>
              <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-5">
                <p className="text-[11px] font-bold uppercase text-[#6B7D82]">
                  Total Spent
                </p>
                <p className="text-2xl font-bold text-[#132A30] mt-1">
                  ৳{totalSpent.toLocaleString()}
                </p>
                <p className="text-xs text-[#6B7D82]">Paid orders only</p>
              </div>
              <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-5">
                <p className="text-[11px] font-bold uppercase text-[#6B7D82]">
                  Wishlist Items
                </p>
                <p className="text-2xl font-bold text-[#132A30] mt-1">0</p>
                <p className="text-xs text-[#6B7D82]">Saved for later</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <h2 className="font-bold text-[#132A30]">Recent Orders</h2>
                  <button
                    onClick={() => setTab("orders")}
                    className="text-xs font-semibold text-[#133840] hover:underline"
                  >
                    View all
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-xs text-[#6B7D82]">
                    No orders yet.{" "}
                    <Link href="/listings" className="text-[#133840] underline">
                      Browse listings
                    </Link>
                  </p>
                ) : (
                  <p className="text-sm text-[#132A30] font-medium">
                    Latest: {orders[0].listingTitle} — ৳
                    {Number(orders[0].amount).toLocaleString()}
                  </p>
                )}
              </div>

              <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-5 space-y-2">
                <h2 className="font-bold text-[#132A30]">Recent Reviews</h2>
                <p className="text-xs text-[#6B7D82]">
                  No reviews yet. Review delivered orders to help others.
                </p>
              </div>
            </div>
          </>
        )}

        {tab === "orders" && (
          <div className="space-y-4">
            <h1 className="text-2xl font-bold text-[#132A30]">My Orders</h1>
            <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-[#E6DFD3] text-[11px] uppercase text-[#6B7D82]">
                    <th className="px-5 py-3">Order ID</th>
                    <th className="px-5 py-3">Transaction ID</th>
                    <th className="px-5 py-3">Listing</th>
                    <th className="px-5 py-3">Amount</th>
                    <th className="px-5 py-3">Payment</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1ECE2]">
                  {orders.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-8 text-center text-[#6B7D82]"
                      >
                        No orders yet. Buy an item to see it here!
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order._id}>
                        <td className="px-5 py-3.5 text-xs text-[#52656B]">
                          #{String(order._id).slice(-8)}
                        </td>
                        <td className="px-5 py-3.5 text-xs text-[#52656B] font-mono">
                          {order.transactionId
                            ? `${String(order.transactionId).slice(0, 14)}...`
                            : "—"}
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-[#132A30]">
                          {order.listingTitle}
                        </td>
                        <td className="px-5 py-3.5 font-bold text-[#132A30]">
                          ৳{Number(order.amount || 0).toLocaleString()}
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 capitalize">
                            {order.paymentStatus || "Paid"}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-50 text-sky-700 capitalize">
                            {order.status || "Confirmed"}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-6 md:p-8 space-y-6"
          >
            <div>
              <h2 className="text-xl font-bold text-[#132A30]">My Profile</h2>
              <p className="text-sm text-[#52656B]">
                Manage your personal details and profile photo.
              </p>
            </div>

            {/* Avatar + ImgBB Upload */}
            <div className="flex flex-wrap items-center gap-4 pb-5 border-b border-[#E6DFD3]">
              <div className="relative">
                {profileImage ? (
                  <img
                    src={profileImage}
                    alt={profileName || "User"}
                    className="w-20 h-20 rounded-full object-cover border border-[#E6DFD3]"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-[#133840] text-amber-300 text-2xl font-bold flex items-center justify-center uppercase">
                    {(profileName || user?.name || "U").charAt(0)}
                  </div>
                )}

                <label className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#133840] text-white flex items-center justify-center cursor-pointer hover:bg-[#0d2229] transition shadow-sm">
                  {uploadingPhoto ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    disabled={uploadingPhoto}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <p className="text-base font-bold text-[#132A30]">
                  {user?.name || "User"}
                </p>
                <p className="text-sm text-[#52656B]">
                  {user?.email || "No email"}
                </p>
                <span className="inline-block mt-1 px-2.5 py-0.5 text-[11px] font-semibold uppercase rounded-full bg-[#E6F4F1] text-[#2B8A82]">
                  {user?.role || "buyer"}
                </span>
              </div>
            </div>

            {/* Editable Fields */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase text-[#6B7D82]">
                  Full Name
                </label>
                <input
                  required
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase text-[#6B7D82]">
                  Email Address
                </label>
                <input
                  disabled
                  value={user?.email || ""}
                  className="w-full px-3.5 py-2.5 text-sm text-[#6B7D82] bg-[#FAF6F0] border border-[#E6DFD3] rounded-xl cursor-not-allowed"
                />
              </div>

              <div className="bg-[#FAF6F0] border border-[#E6DFD3] rounded-xl p-4">
                <p className="text-[11px] uppercase text-[#6B7D82]">
                  Account Role
                </p>
                <p className="font-semibold text-[#132A30] capitalize mt-0.5">
                  {user?.role || "user"}
                </p>
              </div>

              <div className="bg-[#FAF6F0] border border-[#E6DFD3] rounded-xl p-4">
                <p className="text-[11px] uppercase text-[#6B7D82]">Status</p>
                <p className="font-semibold text-[#2B8A82] mt-0.5">Active</p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={savingProfile || uploadingPhoto}
                className="inline-flex items-center gap-2 bg-[#133840] hover:bg-[#0d2229] disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
              >
                {savingProfile ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Changes
              </button>
            </div>
          </form>
        )}

        {tab !== "overview" && tab !== "orders" && tab !== "profile" && (
          <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-8 text-center space-y-2">
            <h2 className="text-lg font-bold text-[#132A30] capitalize">
              {tab}
            </h2>
            <p className="text-sm text-[#6B7D82]">
              This section is ready to connect with your backend API.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UserDashboardPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
      <UserDashboardContent />
    </Suspense>
  );
}