import Link from "next/link";
import { ShieldCheck, Store, Sparkles, ArrowRight } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 space-y-10 bg-[#FAF6F0]">
      <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-8 md:p-12 space-y-5">
        <p className="text-xs font-bold uppercase tracking-widest text-[#2B8A82]">
          About Us
        </p>
        <h1 className="text-3xl md:text-4xl font-extrabold text-[#132A30]">
          Making pre-loved commerce simple and trustworthy
        </h1>
        <p className="text-sm md:text-base text-[#52656B] leading-relaxed max-w-3xl">
          Bechedaw.com is a role-based community marketplace built for buying and
          selling electronics, vehicles, furniture, books, and home appliances
          with transparent pricing, role dashboards, and Stripe-backed
          payments.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/listings"
            className="inline-flex items-center gap-2 bg-[#133840] hover:bg-[#0d2229] text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
          >
            Browse Listings <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 border border-[#E6DFD3] bg-white hover:bg-[#F1ECE2] text-[#132A30] text-sm font-semibold px-5 py-2.5 rounded-xl transition"
          >
            Contact Support
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-6 space-y-2">
          <ShieldCheck className="w-6 h-6 text-[#2B8A82]" />
          <h2 className="font-bold text-[#132A30]">Verified Sellers</h2>
          <p className="text-sm text-[#52656B]">
            Seller applications include business details and admin moderation.
          </p>
        </div>
        <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-6 space-y-2">
          <Store className="w-6 h-6 text-[#2B8A82]" />
          <h2 className="font-bold text-[#132A30]">Role Dashboards</h2>
          <p className="text-sm text-[#52656B]">
            Dedicated experiences for buyers, sellers, and administrators.
          </p>
        </div>
        <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-6 space-y-2">
          <Sparkles className="w-6 h-6 text-[#2B8A82]" />
          <h2 className="font-bold text-[#132A30]">AI Assistant</h2>
          <p className="text-sm text-[#52656B]">
            Instant help finding listings, budgets, and buying steps.
          </p>
        </div>
      </div>
    </div>
  );
}