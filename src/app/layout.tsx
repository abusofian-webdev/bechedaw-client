import type { Metadata } from "next";
import { Toaster } from "react-hot-toast";
import { Navbar, Footer } from "@/components/NavbarFooter";
import BechedawAssistant from "@/components/BechedawAssistant";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bechedaw.com — Buy & Sell Marketplace",
  description:
    "Role-based community marketplace with Next.js, BetterAuth, Stripe, and Gemini AI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#132A30] antialiased">
        <Toaster position="top-right" />
        <Navbar />
        <main className="flex-1 bg-[#FAF6F0]">{children}</main>
        <Footer />
        <BechedawAssistant />
      </body>
    </html>
  );
}