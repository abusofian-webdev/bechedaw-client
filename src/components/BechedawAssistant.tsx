"use client";

import { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Sparkles, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Message {
  role: "user" | "assistant";
  content: string;
}

function buildFallbackReply(query: string): string {
  const q = query.trim().toLowerCase();

  let localListings: any[] = [];
  try {
    localListings = JSON.parse(
      localStorage.getItem("bechedaw_my_listings") || "[]"
    );
  } catch {
    localListings = [];
  }

  const matched = localListings.filter((item) => {
    const title = String(item?.title || "").toLowerCase();
    const desc = String(item?.description || "").toLowerCase();
    return q.length > 2 && (title.includes(q) || desc.includes(q));
  });

  if (matched.length > 0) {
    const summary = matched
      .slice(0, 3)
      .map(
        (item) =>
          `• ${item.title} — ৳${Number(item.price || 0).toLocaleString()} (${item.condition || "used"})`
      )
      .join("\n");
    return `Here are some matching listings:\n${summary}`;
  }

  if (
    ["hi", "hello", "hey", "salam", "assalamualaikum"].some((g) =>
      q.includes(g)
    )
  ) {
    return "Hi! 👋 Welcome to Bechedaw.com. How can I help you today? You can ask me about buying, selling, pricing, or listings.";
  }
  if (q.includes("sell") || q.includes("listing") || q.includes("post")) {
    return "To sell on Bechedaw.com, register as a Seller, get approved by Admin, and publish items from /dashboard/seller.";
  }
  if (q.includes("buy") || q.includes("order") || q.includes("price")) {
    return "Browse listings, open a product page, and login as a Buyer to continue with purchase and order tracking.";
  }
  if (q.includes("admin")) {
    return "Admins can log in at /login and moderate seller applications and pending listings from /dashboard/admin.";
  }

  return "Thanks for reaching out! You can ask me about available listings, prices, buying, selling, or admin approval on Bechedaw.com.";
}

export default function BechedawAssistant() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm Bechedaw Assistant. Ask me about available listings, prices, conditions, locations, or how buying and selling works here.",
    },
  ]);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setInput("");
    setLoading(true);

    try {
      const data = await apiFetch("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: text }),
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data?.reply ||
            data?.message ||
            buildFallbackReply(text),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: buildFallbackReply(text),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-3 w-80 sm:w-96 h-115 bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
          <div className="bg-teal-800 text-white px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <div>
                <p className="text-sm font-semibold leading-tight">
                  Bechedaw Assistant
                </p>
                <p className="text-[11px] text-teal-100">
                  Powered by real marketplace listings
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="p-1 rounded-lg hover:bg-teal-700 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-slate-50 text-sm">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 whitespace-pre-line leading-relaxed ${
                    msg.role === "user"
                      ? "bg-teal-700 text-white rounded-br-sm"
                      : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-xs"
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 flex items-center gap-2 text-slate-500 text-xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Thinking...
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form
            onSubmit={handleSend}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about phones, bikes, budget..."
              className="flex-1 text-sm text-slate-900 bg-white placeholder:text-slate-500 px-3.5 py-2 rounded-full border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="w-9 h-9 rounded-full bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white flex items-center justify-center transition shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="ml-auto flex items-center gap-2 bg-teal-800 hover:bg-teal-900 text-white px-4 py-3 rounded-full shadow-lg transition font-medium text-sm"
      >
        {open ? (
          <>
            <X className="w-4 h-4" />
            <span>Close</span>
          </>
        ) : (
          <>
            <MessageSquare className="w-4 h-4 text-amber-400" />
            <span>Chat Box</span>
          </>
        )}
      </button>
    </div>
  );
}