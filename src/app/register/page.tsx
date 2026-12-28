"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ShoppingBag,
  Eye,
  EyeOff,
  Upload,
  Loader2,
  X,
  FileCheck2,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { uploadToImgBB } from "@/lib/uploadImage";

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");

  const [roleType, setRoleType] = useState<"buyer" | "seller">("buyer");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingNid, setUploadingNid] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    image: "",
    businessName: "",
    businessDescription: "",
    nidUrl: "",
  });

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingAvatar(true);
    try {
      const url = await uploadToImgBB(file);
      setForm((prev) => ({ ...prev, image: url }));
      toast.success("Profile image uploaded!");
    } catch (err: any) {
      toast.error(err?.message || "Profile upload failed");
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const handleNidChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingNid(true);
    try {
      const url = await uploadToImgBB(file);
      setForm((prev) => ({ ...prev, nidUrl: url }));
      toast.success("NID / document uploaded!");
    } catch (err: any) {
      toast.error(err?.message || "Document upload failed");
    } finally {
      setUploadingNid(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadingAvatar || uploadingNid) {
      toast.error("Please wait for the image upload to finish.");
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        roleType === "seller" ? "/auth/register-seller" : "/auth/register";

      const payload =
        roleType === "seller"
          ? {
              name: form.name,
              email: form.email,
              password: form.password,
              image: form.image || undefined,
              businessName: form.businessName,
              businessDescription: form.businessDescription,
              nidUrl: form.nidUrl || undefined,
              role: "seller",
            }
          : {
              name: form.name,
              email: form.email,
              password: form.password,
              image: form.image || undefined,
              role: "user",
            };

      const res = await apiFetch(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      const user = res?.user || {
        name: form.name,
        email: form.email,
        image: form.image,
        role: roleType === "seller" ? "seller" : "user",
      };

      if (res?.token) localStorage.setItem("bechedaw_token", res.token);
      localStorage.setItem("bechedaw_user", JSON.stringify(user));

      toast.success(
        roleType === "seller"
          ? "Seller account created! Pending admin approval."
          : "Account created successfully!"
      );

      router.push(
        redirectTo ||
          (roleType === "seller" ? "/dashboard/seller" : "/dashboard/user")
      );
    } catch (err: any) {
      toast.error(err?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-[#FAF6F0]">
      <div className="w-full max-w-md bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-8 shadow-sm space-y-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2 font-bold text-[#132A30]">
            <span className="w-8 h-8 rounded-lg bg-[#133840] text-amber-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <span>Bechedaw.com</span>
          </div>
          <h1 className="text-2xl font-bold text-[#132A30]">
            Create your account
          </h1>
          <p className="text-xs text-[#52656B]">
            Buy as a user instantly, or register as a seller (pending admin
            approval).
          </p>
        </div>

        {/* Toggle Buttons */}
        <div className="grid grid-cols-2 bg-[#F1ECE2] p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setRoleType("buyer")}
            className={`py-2 text-xs font-semibold rounded-lg transition ${
              roleType === "buyer"
                ? "bg-[#133840] text-white shadow-xs"
                : "text-[#52656B] hover:text-[#132A30]"
            }`}
          >
            I want to Buy
          </button>
          <button
            type="button"
            onClick={() => setRoleType("seller")}
            className={`py-2 text-xs font-semibold rounded-lg transition ${
              roleType === "seller"
                ? "bg-[#133840] text-white shadow-xs"
                : "text-[#52656B] hover:text-[#132A30]"
            }`}
          >
            I want to Sell
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input
            required
            placeholder="Full name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />

          <input
            required
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />

          <div className="relative">
            <input
              required
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-3.5 py-2.5 pr-10 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7D82]"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>

          {/* Profile Image Upload (Gallery -> ImgBB) */}
          <div className="bg-[#FAF6F0] border border-dashed border-[#D6CCBA] rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label className="flex items-center gap-2 text-xs font-medium text-[#132A30] cursor-pointer">
                {uploadingAvatar ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#133840]" />
                ) : (
                  <Upload className="w-4 h-4 text-[#133840]" />
                )}
                <span>
                  {uploadingAvatar
                    ? "Uploading to ImgBB..."
                    : "Choose profile photo (optional)"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  disabled={uploadingAvatar}
                  className="hidden"
                />
              </label>

              {form.image && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, image: "" }))}
                  className="text-xs text-red-600 hover:underline inline-flex items-center gap-0.5"
                >
                  <X className="w-3.5 h-3.5" /> Remove
                </button>
              )}
            </div>

            {form.image && (
              <div className="flex items-center gap-2.5 pt-1">
                <img
                  src={form.image}
                  alt="Profile preview"
                  className="w-10 h-10 rounded-full object-cover border border-[#E6DFD3]"
                />
                <span className="text-[11px] text-[#2B8A82] font-medium truncate">
                  Uploaded to ImgBB
                </span>
              </div>
            )}
          </div>

          {roleType === "seller" && (
            <div className="space-y-3 pt-2 border-t border-[#E6DFD3]">
              <input
                required
                placeholder="Business name"
                value={form.businessName}
                onChange={(e) =>
                  setForm({ ...form, businessName: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
              />
              <textarea
                required
                rows={3}
                placeholder="Business description"
                value={form.businessDescription}
                onChange={(e) =>
                  setForm({ ...form, businessDescription: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#133840]"
              />

              {/* NID / Document Upload (Gallery -> ImgBB) */}
              <div className="bg-[#FAF6F0] border border-dashed border-[#D6CCBA] rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 text-xs font-medium text-[#132A30] cursor-pointer">
                    {uploadingNid ? (
                      <Loader2 className="w-4 h-4 animate-spin text-[#133840]" />
                    ) : (
                      <FileCheck2 className="w-4 h-4 text-[#133840]" />
                    )}
                    <span>
                      {uploadingNid
                        ? "Uploading NID..."
                        : "Upload NID / document photo (optional)"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleNidChange}
                      disabled={uploadingNid}
                      className="hidden"
                    />
                  </label>

                  {form.nidUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, nidUrl: "" }))
                      }
                      className="text-xs text-red-600 hover:underline inline-flex items-center gap-0.5"
                    >
                      <X className="w-3.5 h-3.5" /> Remove
                    </button>
                  )}
                </div>

                {form.nidUrl && (
                  <p className="text-[11px] text-[#2B8A82] font-medium truncate">
                    Document uploaded to ImgBB
                  </p>
                )}
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || uploadingAvatar || uploadingNid}
            className="w-full flex items-center justify-center gap-2 bg-[#2B8A82] hover:bg-[#23716A] disabled:opacity-60 text-white text-sm font-semibold py-2.5 rounded-lg transition"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {roleType === "seller" ? "Register as Seller" : "Register as Buyer"}
          </button>
        </form>

        <p className="text-center text-xs text-[#52656B]">
          Already have an account?{" "}
          <Link
            href={
              redirectTo
                ? `/login?redirect=${encodeURIComponent(redirectTo)}`
                : "/login"
            }
            className="font-semibold text-[#133840] hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-sm text-[#52656B]">
          Loading registration form...
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}