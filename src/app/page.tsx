import Link from "next/link";
import { ArrowRight, ShieldCheck, Store, MapPin } from "lucide-react";
import { DEMO_CATEGORIES, DEMO_LISTINGS } from "@/lib/demo-data";

export const dynamic = "force-dynamic";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const CATEGORY_IMAGES: Record<string, string> = {
  books:
    "https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=400&q=80",
  electronics:
    "https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=400&q=80",
  mobiles:
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=400&q=80",
  fashion:
    "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=400&q=80",
  furniture:
    "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=400&q=80",
  "home appliances":
    "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=400&q=80",
  vehicles:
    "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=400&q=80",
};

function getCategoryImage(cat: any) {
  if (cat?.image) return cat.image;
  const key = String(cat?.name || "").trim().toLowerCase();
  return (
    CATEGORY_IMAGES[key] ||
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=400&q=80"
  );
}

function extractList(payload: any, keys: string[]) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  for (const key of keys) {
    if (Array.isArray(payload[key])) return payload[key];
  }
  return [];
}

async function getHomeData() {
  try {
    const [catRes, listRes] = await Promise.all([
      fetch(`${API_URL}/categories`, { cache: "no-store" }),
      fetch(`${API_URL}/listings?limit=8&sort=-createdAt`, {
        cache: "no-store",
      }),
    ]);

    const categoriesJson = catRes.ok ? await catRes.json() : [];
    const listingsJson = listRes.ok ? await listRes.json() : [];

    const categories = extractList(categoriesJson, ["categories", "data", "items"]);
    const listings = extractList(listingsJson, ["listings", "data", "items"]);

    return {
      categories: categories.length > 0 ? categories : DEMO_CATEGORIES,
      listings: listings.length > 0 ? listings : DEMO_LISTINGS,
    };
  } catch {
    return { categories: DEMO_CATEGORIES, listings: DEMO_LISTINGS };
  }
}

export default async function HomePage() {
  const { categories, listings } = await getHomeData();

  return (
    <div className="bg-[#FAF6F0] text-[#132A30] space-y-16 pb-14">
      {/* Hero Section */}
      <section className="bg-linear-to-br from-[#0d2229] via-[#133840] to-[#1a4c56] text-white py-16 md:py-20 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="text-xs font-semibold tracking-widest uppercase text-amber-400">
              Community Buy &amp; Sell
            </p>
            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight tracking-tight">
              Pre-loved products, trusted by people.
            </h1>
            <p className="text-slate-200 text-base leading-relaxed max-w-lg">
              Bechedaw.com is Bangladesh&apos;s community marketplace for
              second-hand electronics, furniture, vehicles and more — with
              verified sellers, secure Stripe payments and real reviews.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/register"
                className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm px-5 py-3 rounded-lg transition"
              >
                <Store className="w-4 h-4" />
                Start Selling
              </Link>
              <Link
                href="/listings"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-medium text-sm px-5 py-3 rounded-lg transition"
              >
                Explore Listings
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="flex items-center gap-8 pt-4">
              <div>
                <p className="text-2xl font-bold text-white">{listings.length}</p>
                <p className="text-xs text-slate-300">Featured deals</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">{categories.length}+</p>
                <p className="text-xs text-slate-300">Categories</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-white">100%</p>
                <p className="text-xs text-slate-300">Secure checkout</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative">
            <div className="rounded-2xl overflow-hidden shadow-2xl border border-white/10 bg-[#183840]">
              <img
                src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=1000&q=80"
                alt="People trading safely at Bechedaw marketplace"
                className="w-full h-80 sm:h-95 object-cover"
              />
            </div>

            <div className="absolute bottom-5 left-5 bg-[#FFFDF9] text-[#132A30] rounded-xl px-4 py-3 shadow-xl border border-[#E6DFD3] flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-teal-50 text-teal-800 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">Verified payments</p>
                <p className="text-[11px] text-[#52656B]">Stripe server-verified</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      <section className="max-w-7xl mx-auto px-4 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-[#132A30]">
              Featured Listings
            </h2>
            <p className="text-sm text-[#52656B] mt-0.5">
              Hand-picked, admin-approved deals from real sellers.
            </p>
          </div>
          <Link
            href="/listings"
            className="text-sm font-semibold text-[#133840] hover:underline shrink-0"
          >
            View all →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {listings.map((item: any) => {
            const id = item._id || item.id;
            const img =
              (Array.isArray(item.images) && item.images[0]) ||
              item.image ||
              "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80";

            return (
              <div
                key={id}
                className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col"
              >
                <div className="aspect-4/3 bg-[#F1ECE2] relative overflow-hidden">
                  <img
                    src={img}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 bg-amber-400 text-slate-950 text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    Featured
                  </span>
                  {item.condition && (
                    <span className="absolute top-2.5 right-2.5 bg-[#FFFDF9]/95 text-[#132A30] text-[10px] font-semibold px-2.5 py-0.5 rounded-full capitalize">
                      {item.condition}
                    </span>
                  )}
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#6B7D82]">
                      {item.category?.name || "Marketplace"}
                    </p>
                    <h3 className="font-semibold text-sm text-[#132A30] line-clamp-1">
                      {item.title}
                    </h3>
                    <p className="text-xs text-[#6B7D82] line-clamp-2">
                      {item.description}
                    </p>
                    <div className="flex items-center gap-1 text-[11px] text-[#6B7D82] pt-0.5">
                      <MapPin className="w-3 h-3" />
                      <span>{item.location || "Bangladesh"}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#F1ECE2]">
                    <p className="text-base font-bold text-[#132A30]">
                      ৳{Number(item.price || 0).toLocaleString()}
                    </p>
                    <Link
                      href={`/listings/${id}`}
                      className="text-xs font-semibold bg-[#133840] hover:bg-[#0d2229] text-white px-3 py-1.5 rounded-lg transition"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Popular Categories */}
      <section id="categories" className="max-w-7xl mx-auto px-4 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-[#132A30]">
            Popular Categories
          </h2>
          <p className="text-sm text-[#52656B] mt-0.5">
            Browse by what you are looking for
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat: any) => (
            <Link
              key={cat._id || cat.id || cat.name}
              href={`/listings?category=${encodeURIComponent(cat._id || cat.id || "")}`}
              className="group bg-[#FFFDF9] border border-[#E6DFD3] hover:border-[#133840] rounded-2xl overflow-hidden text-center shadow-2xs hover:shadow-md transition flex flex-col"
            >
              <div className="w-full h-24 bg-[#F1ECE2] overflow-hidden">
                <img
                  src={getCategoryImage(cat)}
                  alt={cat.name || "Category"}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              </div>
              <div className="py-3 px-2">
                <span className="text-sm font-semibold text-[#132A30]">
                  {cat.name}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* About Us */}
      <section id="about" className="max-w-7xl mx-auto px-4 scroll-mt-20">
        <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-8 md:p-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2B8A82]">
              About Bechedaw.com
            </p>
            <h2 className="text-2xl md:text-3xl font-bold text-[#132A30]">
              Built for safe, local second-hand trading in Bangladesh
            </h2>
            <p className="text-sm text-[#52656B] leading-relaxed">
              Bechedaw.com connects buyers and verified sellers across Dhaka,
              Chattogram, Sylhet, Rajshahi, and Khulna. Every seller goes
              through review, listings are moderated, and checkouts are
              protected with Stripe.
            </p>
          </div>

          <div className="md:col-span-5 grid grid-cols-2 gap-4">
            <div className="bg-[#FAF6F0] border border-[#E6DFD3] rounded-xl p-4">
              <p className="text-2xl font-extrabold text-[#133840]">100%</p>
              <p className="text-xs text-[#52656B] mt-0.5">
                Server-verified Stripe checkout
              </p>
            </div>
            <div className="bg-[#FAF6F0] border border-[#E6DFD3] rounded-xl p-4">
              <p className="text-2xl font-extrabold text-[#133840]">24/7</p>
              <p className="text-xs text-[#52656B] mt-0.5">
                AI listing assistant support
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="max-w-7xl mx-auto px-4 scroll-mt-20">
        <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-8 md:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#2B8A82]">
              Contact Us
            </p>
            <h2 className="text-2xl font-bold text-[#132A30]">
              Need help with an order or seller approval?
            </h2>
            <p className="text-sm text-[#52656B]">
              Email{" "}
              <span className="font-semibold text-[#132A30]">
                support@bechedaw.com
              </span>{" "}
              or call{" "}
              <span className="font-semibold text-[#132A30]">
                +880 1700-000000
              </span>{" "}
              (Dhaka, Bangladesh).
            </p>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center justify-center bg-[#133840] hover:bg-[#0d2229] text-white text-sm font-semibold px-5 py-3 rounded-xl transition shrink-0"
          >
            Send a Message
          </Link>
        </div>
      </section>
    </div>
  );
}