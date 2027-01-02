"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  Loader2,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { ListingCard } from "@/components/ListingCard";
import { DEMO_CATEGORIES, DEMO_LISTINGS } from "@/lib/demo-data";

const PAGE_LIMIT = 8;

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
  condition: string,
  minPrice: string,
  maxPrice: string,
  availability: string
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
    const catId = String(
      item.categoryId || item.category?._id || item.category?.id || ""
    ).toLowerCase();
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

    const price = Number(item.price || 0);
    const min = minPrice !== "" ? Number(minPrice) : NaN;
    const max = maxPrice !== "" ? Number(maxPrice) : NaN;
    const matchesMin = Number.isNaN(min) || price >= min;
    const matchesMax = Number.isNaN(max) || price <= max;

    const status = String(item.status || "active").toLowerCase();
    const matchesAvailability =
      !availability ||
      availability === "all" ||
      (availability === "available" && status !== "sold") ||
      (availability === "sold" && status === "sold");

    return (
      matchesSearch &&
      matchesCategory &&
      matchesCondition &&
      matchesMin &&
      matchesMax &&
      matchesAvailability
    );
  });
}

function ListingsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [condition, setCondition] = useState(
    searchParams.get("condition") || ""
  );
  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");
  const [availability, setAvailability] = useState(
    searchParams.get("availability") || "available"
  );
  const [page, setPage] = useState(
    Math.max(1, Number(searchParams.get("page") || "1") || 1)
  );

  const [categories, setCategories] = useState<any[]>(DEMO_CATEGORIES);
  const [listings, setListings] = useState<any[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setSearch(searchParams.get("search") || "");
    setCategory(searchParams.get("category") || "");
    setCondition(searchParams.get("condition") || "");
    setMinPrice(searchParams.get("minPrice") || "");
    setMaxPrice(searchParams.get("maxPrice") || "");
    setAvailability(searchParams.get("availability") || "available");
    setPage(Math.max(1, Number(searchParams.get("page") || "1") || 1));
  }, [searchParams]);

  useEffect(() => {
    apiFetch("/categories")
      .then((res) => {
        const list = extractList(res, [
          "categories",
          "data",
          "items",
          "result",
        ]);
        setCategories(list.length > 0 ? list : DEMO_CATEGORIES);
      })
      .catch(() => setCategories(DEMO_CATEGORIES));
  }, []);

  const buildQueryString = (targetPage = page) => {
    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (condition) params.set("condition", condition);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (availability && availability !== "available") {
      params.set("availability", availability);
    }
    if (targetPage > 1) params.set("page", String(targetPage));
    return params.toString();
  };

  useEffect(() => {
    setLoading(true);

    const params = new URLSearchParams();
    if (search.trim()) params.set("search", search.trim());
    if (category) params.set("category", category);
    if (condition) params.set("condition", condition);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (availability) {
      params.set("availability", availability);
      params.set("inStock", availability === "sold" ? "false" : "true");
    }
    params.set("page", String(page));
    params.set("limit", String(PAGE_LIMIT));

    const localItems = getLocalListings();

    apiFetch(`/listings?${params.toString()}`)
      .then((res) => {
        const list = extractList(res, [
          "listings",
          "data",
          "items",
          "result",
        ]);
        const pagination = res?.pagination;

        if (list.length > 0) {
          const filteredLocal = filterListings(
            localItems,
            search,
            category,
            condition,
            minPrice,
            maxPrice,
            availability
          );
          const merged = page === 1 ? [...filteredLocal, ...list] : list;
          setListings(merged);
          setTotalItems(
            typeof pagination?.total === "number"
              ? pagination.total + filteredLocal.length
              : merged.length
          );
          setTotalPages(
            typeof pagination?.totalPages === "number"
              ? Math.max(1, pagination.totalPages)
              : 1
          );
        } else {
          const fallbackFiltered = filterListings(
            [...localItems, ...DEMO_LISTINGS],
            search,
            category,
            condition,
            minPrice,
            maxPrice,
            availability
          );
          const pages = Math.max(
            1,
            Math.ceil(fallbackFiltered.length / PAGE_LIMIT)
          );
          const start = (page - 1) * PAGE_LIMIT;
          setListings(fallbackFiltered.slice(start, start + PAGE_LIMIT));
          setTotalItems(fallbackFiltered.length);
          setTotalPages(pages);
        }
      })
      .catch(() => {
        const fallbackFiltered = filterListings(
          [...localItems, ...DEMO_LISTINGS],
          search,
          category,
          condition,
          minPrice,
          maxPrice,
          availability
        );
        const pages = Math.max(
          1,
          Math.ceil(fallbackFiltered.length / PAGE_LIMIT)
        );
        const start = (page - 1) * PAGE_LIMIT;
        setListings(fallbackFiltered.slice(start, start + PAGE_LIMIT));
        setTotalItems(fallbackFiltered.length);
        setTotalPages(pages);
      })
      .finally(() => setLoading(false));
  }, [search, category, condition, minPrice, maxPrice, availability, page]);

  const handleFilterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    const qs = buildQueryString(1);
    router.push(`/listings${qs ? `?${qs}` : ""}`);
  };

  const handlePageChange = (nextPage: number) => {
    const safePage = Math.min(Math.max(1, nextPage), totalPages);
    setPage(safePage);
    const qs = buildQueryString(safePage);
    router.push(`/listings${qs ? `?${qs}` : ""}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const hasActiveFilters = Boolean(
    search ||
      category ||
      condition ||
      minPrice ||
      maxPrice ||
      (availability && availability !== "available")
  );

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
          {loading
            ? "Loading..."
            : `${totalItems} items found · Page ${page} of ${totalPages}`}
        </p>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleFilterSubmit}
        className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3"
      >
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-[#6B7D82] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by title, brand, location..."
            className="w-full pl-10 pr-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />
        </div>

        <div className="md:col-span-2">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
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
            onChange={(e) => {
              setCondition(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
          >
            <option value="">Any Condition</option>
            <option value="new">New</option>
            <option value="like-new">Like New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={availability}
            onChange={(e) => {
              setAvailability(e.target.value);
              setPage(1);
            }}
            className="w-full px-3 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
          >
            <option value="available">In Stock / Available</option>
            <option value="all">All Status</option>
            <option value="sold">Sold Out</option>
          </select>
        </div>

        <div className="md:col-span-2 flex gap-2">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#133840] hover:bg-[#0d2229] text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filter
          </button>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("");
                setCondition("");
                setMinPrice("");
                setMaxPrice("");
                setAvailability("available");
                setPage(1);
                router.push("/listings");
              }}
              className="px-3 py-2.5 text-xs font-medium text-[#52656B] hover:bg-[#F1ECE2] rounded-xl border border-[#E6DFD3] cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>

        {/* Price Range Row */}
        <div className="md:col-span-12 flex flex-wrap items-center gap-3 pt-1 border-t border-[#F1ECE2]">
          <span className="text-xs font-semibold text-[#52656B]">
            Price Range (৳):
          </span>
          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Min price"
            className="w-36 px-3 py-1.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />
          <span className="text-xs text-[#6B7D82]">to</span>
          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
            placeholder="Max price"
            className="w-36 px-3 py-1.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />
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
            Try clearing your search, price range, or availability filter.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {listings.map((item: any) => (
              <ListingCard key={item._id || item.id} item={item} />
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => handlePageChange(page - 1)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#E6DFD3] bg-[#FFFDF9] text-sm font-medium text-[#132A30] disabled:opacity-40 hover:bg-[#F1ECE2] transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => handlePageChange(pageNum)}
                    className={`w-10 h-10 rounded-xl text-sm font-semibold transition cursor-pointer ${
                      pageNum === page
                        ? "bg-[#133840] text-white"
                        : "bg-[#FFFDF9] border border-[#E6DFD3] text-[#132A30] hover:bg-[#F1ECE2]"
                    }`}
                  >
                    {pageNum}
                  </button>
                )
              )}

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => handlePageChange(page + 1)}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-[#E6DFD3] bg-[#FFFDF9] text-sm font-medium text-[#132A30] disabled:opacity-40 hover:bg-[#F1ECE2] transition cursor-pointer"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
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