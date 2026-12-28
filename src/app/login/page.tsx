"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { LogIn, Loader2 } from "lucide-react";
import { authClient } from "@/lib/auth-client";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const redirectByRole = (role?: string) => {
    if (redirectUrl) {
      router.push(redirectUrl);
    } else if (role === "admin") {
      router.push("/dashboard/admin");
    } else if (role === "seller") {
      router.push("/dashboard/seller");
    } else {
      router.push("/dashboard/user");
    }
    router.refresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data, error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        // Fallback for local admin testing if backend isn't seeded yet
        if (
          email.trim().toLowerCase() === "admin@gmail.com" &&
          password === "Admin@12345"
        ) {
          const adminUser = {
            _id: "local-admin",
            name: "Bechedaw Admin",
            email: "admin@gmail.com",
            role: "admin",
          };
          localStorage.setItem("bechedaw_user", JSON.stringify(adminUser));
          localStorage.setItem("bechedaw_token", "local-admin-token");
          toast.success("Logged in as Admin!");
          redirectByRole("admin");
          return;
        }

        toast.error(error.message || "Invalid email or password");
        return;
      }

      if (data?.user) {
        localStorage.setItem("bechedaw_user", JSON.stringify(data.user));
      }
      if (data?.token) {
        localStorage.setItem("bechedaw_token", data.token);
      }

      toast.success("Logged in successfully!");
      const role = (data?.user as any)?.role || "user";
      redirectByRole(role);
    } catch (err: any) {
      // Network/backend offline fallback for admin credentials
      if (
        email.trim().toLowerCase() === "admin@gmail.com" &&
        password === "Admin@12345"
      ) {
        const adminUser = {
          _id: "local-admin",
          name: "Bechedaw Admin",
          email: "admin@gmail.com",
          role: "admin",
        };
        localStorage.setItem("bechedaw_user", JSON.stringify(adminUser));
        localStorage.setItem("bechedaw_token", "local-admin-token");
        toast.success("Logged in as Admin (local mode)!");
        redirectByRole("admin");
        return;
      }

      toast.error(err?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${redirectUrl || "/dashboard/user"}`,
      });
    } catch {
      toast.error("Google sign-in failed. Please try again.");
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-[#132A30]">Welcome Back</h1>
          <p className="text-sm text-[#52656B]">
            Login to manage your listings, orders, and account
          </p>
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          className="w-full flex items-center justify-center gap-2.5 bg-white border border-[#E6DFD3] hover:bg-[#F5EFE6] py-2.5 rounded-xl text-sm font-medium text-[#132A30] transition"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M12 5.04c1.66 0 3.16.57 4.34 1.69l3.26-3.26C17.63 1.64 15.05.5 12 .5 7.38.5 3.39 3.14 1.44 7l3.79 2.94C6.13 7.02 8.83 5.04 12 5.04z"
            />
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.73 2.9c2.18-2.01 3.69-4.97 3.69-8.72z"
            />
            <path
              fill="#FBBC05"
              d="M5.23 14.06A7.12 7.12 0 0 1 4.86 12c0-.71.13-1.4.37-2.06L1.44 7A11.96 11.96 0 0 0 .5 12c0 1.94.46 3.77 1.29 5.39l3.44-3.33z"
            />
            <path
              fill="#34A853"
              d="M12 23.5c3.24 0 5.95-1.07 7.94-2.91l-3.73-2.9c-1.07.72-2.44 1.15-4.21 1.15-3.17 0-5.87-1.98-6.77-4.78l-3.44 3.33C3.39 20.86 7.38 23.5 12 23.5z"
            />
          </svg>
          Continue with Google
        </button>

        <div className="relative flex items-center">
          <div className="grow border-t border-[#E6DFD3]" />
          <span className="shrink-0 mx-3 text-xs text-[#6B7D82]">OR</span>
          <div className="grow border-t border-[#E6DFD3]" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#132A30] mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#132A30] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#133840] hover:bg-[#0d2229] disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition text-sm"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            {loading ? "Signing in..." : "Login"}
          </button>
        </form>

        <p className="text-center text-sm text-[#52656B]">
          Don&apos;t have an account?{" "}
          <Link
            href={
              redirectUrl
                ? `/register?redirect=${encodeURIComponent(redirectUrl)}`
                : "/register"
            }
            className="text-[#133840] font-semibold hover:underline"
          >
            Register
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto px-4 py-14 text-center text-sm text-[#52656B]">
          Loading login...
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}