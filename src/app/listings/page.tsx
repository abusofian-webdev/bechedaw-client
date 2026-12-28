"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ListingCard } from "@/components/ListingCard";
import { DEMO_CATEGORIES, DEMO_LISTINGS } from "@/lib/demo-data";

function extractList(payload: any, keys: string[]) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  return [];
}

function getLocalListings() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("bechedaw_my_listings");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function filterListings(
  items: any[],
  search: string,
  category: string,
  condition: string
) {
  return items.filter((item) => {
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.description?.toLowerCase().includes(q) ||
      item.location?.toLowerCase().includes(q) ||
      item.category?.name?.toLowerCase().includes(q);

    const catParam = category.trim().toLowerCase();
    const catId = String(item.categoryId || item.category?._id || item.category?.id || "").toLowerCase();
    const catName = String(item.category?.name || "").toLowerCase();
    const catSlug = catName.replace(/\s+/g, "-");

    const matchesCategory =
      !catParam ||
      catId === catParam ||
      catSlug === catParam ||
      catName === catParam ||
      (catParam.includes(catSlug) && catSlug.length > 0);

    const matchesCondition =
      !condition ||
      (item.condition || "").toLowerCase() === condition.toLowerCase();

    return matchesSearch && matchesCategory && matchesCondition;
  });
}

function ListingsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "";
  const initialCondition = searchParams.get("condition") || "";

  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [condition, setCondition] = useState(initialCondition);

  const [categories, setCategories] = useState<any[]>(DEMO_CATEGORIES);
  const [listings, setListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "");
    setCondition(searchParams.get("condition") || "");
  }, [searchParams]);

  useEffect(() => {
    apiFetch("/categories")
      .then((res) => {
        const list = extractList(res, ["categories", "data", "items", "result"]);
        setCategories(list.length > 0 ? list : DEMO_CATEGORIES);
      })
      .catch(() => setCategories(DEMO_CATEGORIES));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (condition) params.set("condition", condition);

    const localItems = getLocalListings();
    const query = params.toString();

    apiFetch(`/listings${query ? `?${query}` : ""}`)
      .then((res) => {
        const list = extractList(res, ["listings", "data", "items", "result"]);
        const baseList = list.length > 0 ? list : DEMO_LISTINGS;
        const merged = [...localItems, ...baseList];
        setListings(filterListings(merged, search, category, condition));
      })
      .catch(() => {
        const merged = [...localItems, ...DEMO_LISTINGS];
        setListings(filterListings(merged, search, category, condition));
      })
      .finally(() => setLoading(false));
  }, [search, category, condition]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (condition) params.set("condition", condition);
    router.push(`/listings${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 space-y-8 bg-[#FAF6F0]">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#132A30]">Browse Listings</h1>
          <p className="text-sm text-[#52656B] mt-1">
            Find verified pre-owned electronics, vehicles, furniture, and more.
          </p>
        </div>
        <p className="text-sm text-[#52656B]">
          {loading ? "Loading..." : `${listings.length} items found`}
        </p>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleFilterSubmit}
        className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3"
      >
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-[#6B7D82] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, brand, location..."
            className="w-full pl-10 pr-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />
        </div>

        <div className="md:col-span-3">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
          >
            <option value="">All Categories</option>
            {categories.map((cat: any) => (
              <option
                key={cat._id || cat.id || cat.name}
                value={cat._id || cat.id}
              >
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
          >
            <option value="">Any Condition</option>
            <option value="new">New</option>
            <option value="like-new">Like New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </div>

        <div className="md:col-span-2 flex gap-2">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#133840] hover:bg-[#0d2229] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filter
          </button>
          {(search || category || condition) && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("");
                setCondition("");
                router.push("/listings");
              }}
              className="px-3 py-2.5 text-xs font-medium text-[#52656B] hover:bg-[#F1ECE2] rounded-xl border border-[#E6DFD3]"
            >
              Reset
            </button>
          )}
        </div>
      </form>

      {/* Listings Grid */}
      {loading ? (
        <div className="flex items-center justify-center gap-2 py-16 text-[#52656B] text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#133840]" />
          Loading listings...
        </div>
      ) : listings.length === 0 ? (
        <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-12 text-center space-y-2">
          <p className="text-base font-semibold text-[#132A30]">
            No listings match your filters
          </p>
          <p className="text-sm text-[#52656B]">
            Try clearing your search or choosing a different condition/category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {listings.map((item: any) => (
            <ListingCard key={item._id || item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-[#52656B]">
          Loading marketplace...
        </div>
      }
    >
      <ListingsContent />
    </Suspense>
  );
}