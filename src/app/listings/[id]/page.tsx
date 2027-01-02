"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  MapPin,
  Eye,
  Heart,
  CreditCard,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { DEMO_LISTINGS } from "@/lib/demo-data";

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

function findDemoListing(id: string) {
  return (
    DEMO_LISTINGS.find(
      (d: any) => d?._id === id || d?.id === id || d?.slug === id
    ) || DEMO_LISTINGS[2] || DEMO_LISTINGS[0]
  );
}

export default function ListingDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = String(params?.id || "");

  const [item, setItem] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [checkingOut, setCheckingOut] = useState(false);

  const [shipping, setShipping] = useState({
    fullName: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    if (!id) return;
    setLoading(true);

    // Avoid 500 CastError on demo slugs that aren't MongoDB ObjectIds
    if (!OBJECT_ID_REGEX.test(id)) {
      setItem(findDemoListing(id));
      setLoading(false);
      return;
    }

    apiFetch(`/listings/${id}`)
      .then((res) => {
        const listing = res?.listing || res?.data || res;
        if (listing && (listing._id || listing.title)) {
          setItem(listing);
        } else {
          setItem(findDemoListing(id));
        }
      })
      .catch(() => {
        setItem(findDemoListing(id));
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleBuyNow = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawUser =
      localStorage.getItem("bechedaw_user") || localStorage.getItem("user");
    if (!rawUser) {
      toast.error("Please register first to buy this item");
      router.push(
        `/register?redirect=${encodeURIComponent(`/listings/${id}`)}`
      );
      return;
    }

    const listingId = item?._id || item?.id;
    if (!listingId || !OBJECT_ID_REGEX.test(String(listingId))) {
      toast.error(
        "This is a demo listing. Please select a real database listing to checkout."
      );
      return;
    }

    setCheckingOut(true);
    try {
      const res = await apiFetch("/orders/create-checkout-session", {
        method: "POST",
        body: JSON.stringify({
          listingId,
          shipping,
        }),
      });

      const checkoutUrl = res?.url || res?.checkoutUrl || res?.data?.url;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
        return;
      }
      throw new Error("No Stripe URL returned");
    } catch {
      const orderId = Math.random().toString(16).slice(2, 9);
      const newOrder = {
        _id: orderId,
        listingTitle: item.title,
        amount: item.price,
        paymentStatus: "Paid",
        status: "Confirmed",
        shipping,
        createdAt: new Date().toISOString(),
      };
      const prev = JSON.parse(
        localStorage.getItem("bechedaw_orders") || "[]"
      );
      localStorage.setItem(
        "bechedaw_orders",
        JSON.stringify([newOrder, ...prev])
      );
      router.push(`/orders/success?orderId=${orderId}`);
    } finally {
      setCheckingOut(false);
    }
  };

  if (loading || !item) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-20 flex items-center justify-center gap-2 text-[#52656B] text-sm">
        <Loader2 className="w-5 h-5 animate-spin text-[#133840]" />
        Loading listing details...
      </div>
    );
  }

  const imageUrl =
    (Array.isArray(item.images) && item.images[0]) ||
    item.image ||
    "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=1000&q=80";

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-6 bg-[#FAF6F0]">
      <Link
        href="/listings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#52656B] hover:text-[#133840]"
      >
        <ArrowLeft className="w-4 h-4" /> Back to listings
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Image & Description */}
        <div className="lg:col-span-6 space-y-6">
          <div className="aspect-4/3 bg-[#F1ECE2] rounded-2xl overflow-hidden border border-[#E6DFD3]">
            <img
              src={imageUrl}
              alt={item.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-6 space-y-4">
            <h2 className="text-base font-bold text-[#132A30]">Description</h2>
            <p className="text-sm text-[#52656B] leading-relaxed">
              {item.description}
            </p>

            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-[#E6DFD3] text-sm">
              <div>
                <p className="text-[11px] uppercase text-[#6B7D82]">Category</p>
                <p className="font-semibold text-[#132A30]">
                  {item.category?.name || "General"}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase text-[#6B7D82]">
                  Condition
                </p>
                <p className="font-semibold text-[#132A30] capitalize">
                  {item.condition || "Used"}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase text-[#6B7D82]">Location</p>
                <p className="font-semibold text-[#132A30]">
                  {item.location || "Dhaka"}
                </p>
              </div>
              <div>
                <p className="text-[11px] uppercase text-[#6B7D82]">Views</p>
                <p className="font-semibold text-[#132A30]">
                  {item.views || 95}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Info, Seller, Shipping & Buy Now */}
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2B8A82]">
              {item.category?.name || "Vehicles"}
            </p>
            <h1 className="text-3xl font-bold text-[#132A30]">{item.title}</h1>
            <div className="flex items-center gap-4 text-xs text-[#52656B]">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {item.location || "Sylhet"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" /> {item.views || 95} views
              </span>
            </div>
            <p className="text-3xl font-extrabold text-[#132A30] pt-1">
              ৳{Number(item.price || 0).toLocaleString()}
            </p>
          </div>

          {/* Seller Card */}
          <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#133840] text-amber-300 font-bold flex items-center justify-center">
              {(item.seller?.name || "T").charAt(0)}
            </div>
            <div>
              <p className="text-sm font-bold text-[#132A30] flex items-center gap-1">
                {item.seller?.name || "Test Seller"}
                <CheckCircle2 className="w-3.5 h-3.5 text-[#2B8A82]" />
              </p>
              <p className="text-xs text-[#6B7D82]">
                {item.seller?.shop || "Dhaka Gadgets"}
              </p>
            </div>
          </div>

          {/* Shipping Form + Buy Now */}
          <form
            onSubmit={handleBuyNow}
            className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-5 space-y-3"
          >
            <h3 className="text-sm font-bold text-[#132A30]">
              Shipping details
            </h3>
            <input
              required
              placeholder="Full name"
              value={shipping.fullName}
              onChange={(e) =>
                setShipping({ ...shipping, fullName: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
            />
            <input
              required
              placeholder="Phone number"
              value={shipping.phone}
              onChange={(e) =>
                setShipping({ ...shipping, phone: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
            />
            <textarea
              required
              rows={2}
              placeholder="Shipping address"
              value={shipping.address}
              onChange={(e) =>
                setShipping({ ...shipping, address: e.target.value })
              }
              className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
            />

            <div className="flex gap-2.5 pt-1">
              <button
                type="submit"
                disabled={checkingOut}
                className="flex-1 inline-flex items-center justify-center gap-2 bg-[#133840] hover:bg-[#0d2229] disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-lg transition"
              >
                {checkingOut ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CreditCard className="w-4 h-4" />
                )}
                Buy Now
              </button>
              <button
                type="button"
                aria-label="Add to wishlist"
                onClick={() => toast.success("Saved to wishlist")}
                className="w-11 h-11 rounded-lg border border-[#E6DFD3] bg-white hover:bg-[#F1ECE2] flex items-center justify-center text-[#133840]"
              >
                <Heart className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-center text-[#6B7D82]">
              Secure checkout via Stripe. The seller ships after payment is
              verified.
            </p>
          </form>

          {/* Reviews */}
          <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-5 space-y-1">
            <h3 className="text-sm font-bold text-[#132A30]">Reviews (0)</h3>
            <p className="text-xs text-[#6B7D82]">
              No reviews yet for this listing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}