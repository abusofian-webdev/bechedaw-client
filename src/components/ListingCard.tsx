import Link from "next/link";
import { MapPin } from "lucide-react";

export function ListingCard({ item }: { item: any }) {
  const id = item?._id || item?.id;
  const imageUrl =
    (Array.isArray(item?.images) && item.images[0]) ||
    item?.image ||
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80";

  return (
    <Link
      href={id ? `/listings/${id}` : "/listings"}
      className="group bg-[#FFFDF9] border border-[#E6DFD3] hover:border-teal-800 rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition flex flex-col"
    >
      <div className="aspect-4/3 bg-[#F1ECE2] overflow-hidden relative">
        <img
          src={imageUrl}
          alt={item?.title || "Marketplace item"}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
        />
        {item?.condition && (
          <span className="absolute top-2.5 left-2.5 bg-[#FFFDF9]/95 text-[#132A30] border border-[#E6DFD3] text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize">
            {item.condition}
          </span>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1">
          <h3 className="font-semibold text-[#132A30] line-clamp-1 group-hover:text-teal-800 transition">
            {item?.title || "Untitled Listing"}
          </h3>
          <p className="text-lg font-bold text-teal-900">
            ৳ {Number(item?.price || 0).toLocaleString()}
          </p>
        </div>

        <div className="flex items-center gap-1 text-xs text-[#52656B]">
          <MapPin className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{item?.location || "Bangladesh"}</span>
        </div>
      </div>
    </Link>
  );
}