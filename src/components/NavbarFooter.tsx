"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ShoppingBag,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Search,
  ChevronDown,
  Package,
  User as UserIcon,
  Send,
} from "lucide-react";

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const syncUser = () => {
      try {
        const raw = localStorage.getItem("bechedaw_user");
        setUser(raw ? JSON.parse(raw) : null);
      } catch {
        setUser(null);
      }
    };

    syncUser();
    window.addEventListener("storage", syncUser);
    return () => window.removeEventListener("storage", syncUser);
  }, [pathname]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/listings?search=${encodeURIComponent(q)}`);
    setMenuOpen(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("bechedaw_token");
    localStorage.removeItem("bechedaw_user");
    setUser(null);
    setDropdownOpen(false);
    setMenuOpen(false);
    router.push("/");
    router.refresh();
  };

  const dashboardHref = `/dashboard/${user?.role || "user"}`;
  const firstName = user?.name?.split(" ")[0] || "Account";

  return (
    <header className="sticky top-0 z-40 bg-[#FAF6F0]/95 backdrop-blur border-b border-[#E6DFD3]">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-lg text-[#132A30] shrink-0"
        >
          <span className="w-8 h-8 rounded-lg bg-[#133840] text-amber-400 flex items-center justify-center">
            <ShoppingBag className="w-4 h-4" />
          </span>
          <span>Bechedaw.com</span>
        </Link>

        {/* Nav Links */}
        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-[#52656B] shrink-0">
          <Link
            href="/"
            className={
              pathname === "/"
                ? "text-[#132A30] font-semibold"
                : "hover:text-[#133840]"
            }
          >
            Home
          </Link>
          <Link
            href="/listings"
            className={
              pathname.startsWith("/listings")
                ? "text-[#132A30] font-semibold"
                : "hover:text-[#133840]"
            }
          >
            Browse Listings
          </Link>
          <Link href="/#categories" className="hover:text-[#133840]">
            Categories
          </Link>
          <Link
            href="/about"
            className={
              pathname === "/about"
                ? "text-[#132A30] font-semibold"
                : "hover:text-[#133840]"
            }
          >
            About Us
          </Link>
          <Link
            href="/contact"
            className={
              pathname === "/contact"
                ? "text-[#132A30] font-semibold"
                : "hover:text-[#133840]"
            }
          >
            Contact
          </Link>
        </nav>

        {/* Search Bar */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex items-center flex-1 max-w-xs bg-[#F1ECE2] border border-[#E6DFD3] rounded-full px-3.5 py-1.5 focus-within:ring-2 focus-within:ring-[#133840] focus-within:bg-white transition"
        >
          <Search className="w-4 h-4 text-[#6B7D82] mr-2 shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full bg-transparent text-sm text-[#132A30] placeholder:text-[#6B7D82] focus:outline-none"
          />
        </form>

        {/* Auth / Dropdown Menu */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          {user ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((prev) => !prev)}
                className="flex items-center gap-2 bg-[#FFFDF9] border border-[#E6DFD3] hover:border-[#133840] rounded-full pl-1.5 pr-3 py-1 transition"
              >
                <span className="w-7 h-7 rounded-full bg-[#133840] text-amber-300 text-xs font-bold flex items-center justify-center uppercase">
                  {firstName.charAt(0)}
                </span>
                <span className="text-sm font-semibold text-[#132A30]">
                  {firstName}
                </span>
                <ChevronDown className="w-4 h-4 text-[#52656B]" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-52 bg-[#FFFDF9] border border-[#E6DFD3] rounded-xl shadow-xl py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#E6DFD3]">
                    <p className="text-sm font-semibold text-[#132A30] truncate">
                      {user.name || "User"}
                    </p>
                    <p className="text-xs text-[#6B7D82] capitalize">
                      {user.role || "buyer"}
                    </p>
                  </div>

                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#132A30] hover:bg-[#F1ECE2] transition"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[#133840]" />
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard/user?tab=orders"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#132A30] hover:bg-[#F1ECE2] transition"
                  >
                    <Package className="w-4 h-4 text-[#133840]" />
                    My Orders
                  </Link>
                  <Link
                    href="/dashboard/user?tab=profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-[#132A30] hover:bg-[#F1ECE2] transition"
                  >
                    <UserIcon className="w-4 h-4 text-[#133840]" />
                    Profile
                  </Link>

                  <div className="border-t border-[#E6DFD3] mt-1 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-[#132A30] hover:text-[#133840] px-3 py-2"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="text-sm font-semibold bg-[#133840] hover:bg-[#0d2229] text-white px-4 py-2 rounded-lg transition"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="md:hidden p-2 rounded-lg text-[#132A30] hover:bg-[#F1ECE2]"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-[#E6DFD3] bg-[#FAF6F0] px-4 py-4 space-y-3 text-sm">
          <form
            onSubmit={handleSearch}
            className="flex items-center bg-[#F1ECE2] border border-[#E6DFD3] rounded-full px-3.5 py-2"
          >
            <Search className="w-4 h-4 text-[#6B7D82] mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full bg-transparent text-sm text-[#132A30] placeholder:text-[#6B7D82] focus:outline-none"
            />
          </form>
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 font-medium text-[#132A30]"
          >
            Home
          </Link>
          <Link
            href="/listings"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 font-medium text-[#132A30]"
          >
            Browse Listings
          </Link>
          <Link
            href="/#categories"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 font-medium text-[#132A30]"
          >
            Categories
          </Link>
          <Link
            href="/about"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 font-medium text-[#132A30]"
          >
            About Us
          </Link>
          <Link
            href="/contact"
            onClick={() => setMenuOpen(false)}
            className="block py-1.5 font-medium text-[#132A30]"
          >
            Contact
          </Link>
          {user ? (
            <>
              <Link
                href={dashboardHref}
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 font-semibold text-[#133840]"
              >
                Dashboard
              </Link>
              <Link
                href="/dashboard/user?tab=orders"
                onClick={() => setMenuOpen(false)}
                className="block py-1.5 font-medium text-[#132A30]"
              >
                My Orders
              </Link>
              <button
                onClick={handleLogout}
                className="w-full text-left py-1.5 font-medium text-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex gap-2 pt-2">
              <Link
                href="/login"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center border border-[#E6DFD3] bg-[#FFFDF9] py-2 rounded-lg font-medium text-[#132A30]"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMenuOpen(false)}
                className="flex-1 text-center bg-[#133840] text-white py-2 rounded-lg font-semibold"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-[#183446] text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
        <div className="space-y-3">
          <div className="flex items-center gap-2 font-bold text-white text-base">
            <span className="w-7 h-7 rounded-lg bg-[#276B6F] text-amber-300 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </span>
            <span>Bechedaw.com</span>
          </div>
          <p className="text-slate-300 text-xs leading-relaxed">
            Bangladesh community marketplace for quality second-hand buys and
            sells — verified sellers, moderated listings and secure Stripe
            payments.
          </p>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold tracking-wider uppercase text-white">
            Quick Links
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-300">
            <li>
              <Link href="/listings" className="hover:text-white">
                Browse Listings
              </Link>
            </li>
            <li>
              <Link href="/#categories" className="hover:text-white">
                Categories
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-white">
                Become a Seller
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                Login
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold tracking-wider uppercase text-white">
            Company
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-300">
            <li>
              <Link href="/about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact
              </Link>
            </li>
            <li>Terms &amp; Conditions</li>
            <li>support@bechedaw.com</li>
            <li>+880 1700-000000</li>
            <li>Dhaka, Bangladesh</li>
          </ul>
        </div>

        <div className="space-y-2.5">
          <h4 className="text-xs font-bold tracking-wider uppercase text-white">
            Newsletter
          </h4>
          <p className="text-xs text-slate-300">
            Get fresh listings and deals in your inbox.
          </p>
          <div className="flex items-center bg-white/10 rounded-lg overflow-hidden border border-white/15">
            <input
              type="email"
              placeholder="Your email"
              className="flex-1 bg-transparent px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none"
            />
            <button
              type="button"
              aria-label="Subscribe"
              className="bg-[#2B8A82] hover:bg-[#23716A] text-white px-3 py-2"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}