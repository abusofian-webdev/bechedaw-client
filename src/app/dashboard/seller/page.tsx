"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { PlusCircle, Trash2, Loader2, Tag, Upload, X } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { uploadToImgBB } from "@/lib/uploadImage";

const FALLBACK_CATEGORIES = [
  { _id: "cat-electronics", name: "Electronics" },
  { _id: "cat-mobiles", name: "Mobiles" },
  { _id: "cat-vehicles", name: "Vehicles" },
  { _id: "cat-furniture", name: "Furniture" },
  { _id: "cat-fashion", name: "Fashion" },
  { _id: "cat-books", name: "Books" },
];

export default function SellerDashboardPage() {
  const [listings, setListings] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>(FALLBACK_CATEGORIES);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const [form, setForm] = useState({
    title: "",
    price: "",
    condition: "used",
    location: "",
    categoryId: "",
    image: "",
    description: "",
  });

  const getLocalListings = () => {
    try {
      return JSON.parse(localStorage.getItem("bechedaw_my_listings") || "[]");
    } catch {
      return [];
    }
  };

  const loadData = () => {
    setLoading(true);
    Promise.all([
      apiFetch("/seller/listings").catch(() => null),
      apiFetch("/categories").catch(() => null),
    ])
      .then(([listRes, catRes]) => {
        if (listRes) {
          const serverItems = Array.isArray(listRes)
            ? listRes
            : listRes.data || listRes.listings || [];
          setListings(serverItems);
        } else {
          setListings(getLocalListings());
        }

        const serverCats = Array.isArray(catRes)
          ? catRes
          : catRes?.data || catRes?.categories || [];
        if (serverCats.length > 0) {
          setCategories(serverCats);
        } else {
          setCategories(FALLBACK_CATEGORIES);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    try {
      const url = await uploadToImgBB(file);
      setForm((prev) => ({ ...prev, image: url }));
      toast.success("Image uploaded to ImgBB!");
    } catch (err: any) {
      toast.error(err?.message || "Image upload failed");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.categoryId) {
      toast.error("Please select a category");
      return;
    }
    if (Number(form.price) <= 0) {
      toast.error("Price must be greater than 0");
      return;
    }

    setSubmitting(true);
    const payload = {
      title: form.title.trim(),
      price: Number(form.price),
      condition: form.condition,
      location: form.location.trim(),
      categoryId: form.categoryId,
      images: form.image ? [form.image.trim()] : ["/placeholder.png"],
      description: form.description.trim(),
    };

    try {
      await apiFetch("/seller/listings", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      toast.success("Listing submitted! Pending admin approval.");
      setForm({
        title: "",
        price: "",
        condition: "used",
        location: "",
        categoryId: "",
        image: "",
        description: "",
      });
      loadData();
    } catch (err: any) {
      const msg = String(err?.message || "");
      // Fallback to localStorage if backend route isn't connected or seller isn't approved yet
      const isServerUnavailable =
        msg.includes("404") ||
        msg.toLowerCase().includes("fetch") ||
        msg.toLowerCase().includes("request failed");

      if (isServerUnavailable) {
        const localItem = {
          _id: `local-${Date.now()}`,
          ...payload,
          status: "pending",
          createdAt: new Date().toISOString(),
        };
        const updated = [localItem, ...getLocalListings()];
        localStorage.setItem("bechedaw_my_listings", JSON.stringify(updated));
        setListings(updated);
        toast.success("Saved locally (connect backend route to persist in DB).");
        setForm({
          title: "",
          price: "",
          condition: "used",
          location: "",
          categoryId: "",
          image: "",
          description: "",
        });
      } else {
        toast.error(msg || "Failed to create listing");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (id.startsWith("local-")) {
      const updated = getLocalListings().filter((item: any) => item._id !== id);
      localStorage.setItem("bechedaw_my_listings", JSON.stringify(updated));
      setListings(updated);
      toast.success("Listing removed");
      return;
    }

    try {
      await apiFetch(`/seller/listings/${id}`, { method: "DELETE" });
      toast.success("Listing deleted");
      setListings((prev) => prev.filter((item) => item._id !== id));
    } catch (err: any) {
      toast.error(err?.message || "Could not delete listing");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 space-y-8 bg-[#FAF6F0]">
      <div>
        <h1 className="text-2xl font-bold text-[#132A30]">Seller Dashboard</h1>
        <p className="text-sm text-[#52656B]">
          Add new items for sale and manage your active listings.
        </p>
      </div>

      {/* Add Listing Form */}
      <section className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <PlusCircle className="w-5 h-5 text-[#2B8A82]" />
          <h2 className="text-lg font-semibold text-[#132A30]">
            Add New Listing
          </h2>
        </div>

        <form
          onSubmit={handleCreateListing}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <input
            required
            placeholder="Item title (e.g., iPhone 13 128GB)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />
          <input
            required
            type="number"
            min="1"
            placeholder="Price (BDT)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />
          <select
            value={form.condition}
            onChange={(e) => setForm({ ...form, condition: e.target.value })}
            className="px-3.5 py-2.5 text-sm text-[#132A30] border border-[#E6DFD3] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#133840]"
          >
            <option value="used">Used</option>
            <option value="new">New</option>
            <option value="refurbished">Refurbished</option>
          </select>
          <select
            required
            value={form.categoryId}
            onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
            className="px-3.5 py-2.5 text-sm text-[#132A30] border border-[#E6DFD3] rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-[#133840]"
          >
            <option value="">Select Category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
          <input
            required
            placeholder="Location (e.g., Dhaka, Chattogram)"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />
          <input
            placeholder="Image URL (https://...) or upload below"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />

          {/* Optional Gallery Upload via ImgBB */}
          <div className="sm:col-span-2 bg-[#FAF6F0] border border-dashed border-[#D6CCBA] rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#132A30] cursor-pointer">
              {uploadingImage ? (
                <Loader2 className="w-4 h-4 animate-spin text-[#133840]" />
              ) : (
                <Upload className="w-4 h-4 text-[#133840]" />
              )}
              <span>
                {uploadingImage
                  ? "Uploading to ImgBB..."
                  : "Upload product photo from device (ImgBB)"}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploadingImage}
                className="hidden"
              />
            </label>

            {form.image && (
              <div className="flex items-center gap-2">
                <img
                  src={form.image}
                  alt="Preview"
                  className="w-9 h-9 rounded-lg object-cover border border-[#E6DFD3]"
                />
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, image: "" }))}
                  className="text-xs text-red-600 hover:underline inline-flex items-center gap-0.5"
                >
                  <X className="w-3.5 h-3.5" /> Remove
                </button>
              </div>
            )}
          </div>

          <textarea
            required
            rows={3}
            placeholder="Describe the item condition, accessories, warranty..."
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="sm:col-span-2 px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting || uploadingImage}
              className="inline-flex items-center gap-2 bg-[#133840] hover:bg-[#0d2229] disabled:opacity-60 text-white text-sm font-semibold px-6 py-2.5 rounded-lg transition"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Publish Listing
            </button>
          </div>
        </form>
      </section>

      {/* My Listings */}
      <section className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Tag className="w-5 h-5 text-amber-600" />
          <h2 className="text-lg font-semibold text-[#132A30]">My Listings</h2>
        </div>

        {loading ? (
          <div className="flex items-center gap-2 text-sm text-[#52656B] py-4">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading listings...
          </div>
        ) : listings.length === 0 ? (
          <p className="text-sm text-[#6B7D82]">No listings created yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6DFD3] text-[11px] uppercase text-[#6B7D82]">
                  <th className="py-2.5 pr-4 font-medium">Title</th>
                  <th className="py-2.5 pr-4 font-medium">Price</th>
                  <th className="py-2.5 pr-4 font-medium">Condition</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1ECE2]">
                {listings.map((item) => (
                  <tr key={item._id}>
                    <td className="py-3 pr-4 font-medium text-[#132A30]">
                      {item.title}
                    </td>
                    <td className="py-3 pr-4 text-[#133840] font-semibold">
                      ৳ {Number(item.price || 0).toLocaleString()}
                    </td>
                    <td className="py-3 pr-4 capitalize text-[#52656B]">
                      {item.condition}
                    </td>
                    <td className="py-3 pr-4">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 capitalize">
                        {item.status || "pending"}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => handleDelete(item._id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}