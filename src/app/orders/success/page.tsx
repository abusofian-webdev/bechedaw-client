"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId") || "be7fd501";

  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4 py-16 bg-[#FAF6F0]">
      <div className="max-w-md w-full bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-10 text-center shadow-xs space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-[#2B8A82] flex items-center justify-center">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <h1 className="text-2xl font-bold text-[#132A30]">
          Payment Successful!
        </h1>
        <p className="text-sm text-[#52656B]">
          Order <span className="font-semibold text-[#132A30]">{orderId}</span>{" "}
          is confirmed. The seller can now ship your item.
        </p>

        <div className="flex items-center justify-center gap-3 pt-3">
          <Link
            href="/dashboard/user?tab=orders"
            className="bg-[#133840] hover:bg-[#0d2229] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition"
          >
            My Orders
          </Link>
          <Link
            href="/listings"
            className="border border-[#E6DFD3] bg-white hover:bg-[#F1ECE2] text-[#132A30] text-sm font-semibold px-5 py-2.5 rounded-lg transition"
          >
            Continue Browsing
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center">Loading...</div>}>
      <SuccessContent />
    </Suspense>
  );
}