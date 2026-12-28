import Link from "next/link";
import { XCircle } from "lucide-react";

export default function OrderCancelPage() {
  return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xs space-y-5">
        <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 text-amber-600 flex items-center justify-center">
          <XCircle className="w-8 h-8" />
        </div>

        <h1 className="text-2xl font-bold text-slate-900">Payment Cancelled</h1>
        <p className="text-sm text-slate-600">
          Your Stripe checkout was cancelled. No charges were made.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/listings"
            className="flex-1 bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold py-2.5 rounded-lg transition"
          >
            Back to Listings
          </Link>
          <Link
            href="/"
            className="flex-1 border border-slate-300 hover:bg-slate-50 text-slate-700 text-sm font-medium py-2.5 rounded-lg transition"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}