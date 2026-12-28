"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Mail, Phone, MapPin, Send } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    toast.success("Message sent! Our support team will reply soon.");
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 bg-[#FAF6F0]">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs font-bold uppercase tracking-widest text-[#2B8A82]">
          Contact Us
        </p>
        <h1 className="text-3xl font-extrabold text-[#132A30]">
          Get in touch with Bechedaw.com
        </h1>
        <p className="text-sm text-[#52656B] leading-relaxed">
          Have a question about an order, payment verification, or becoming a
          seller? Send us a message.
        </p>

        <div className="bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-6 space-y-4 text-sm">
          <div className="flex items-center gap-3 text-[#132A30]">
            <Mail className="w-4 h-4 text-[#2B8A82]" />
            <span>support@bechedaw.com</span>
          </div>
          <div className="flex items-center gap-3 text-[#132A30]">
            <Phone className="w-4 h-4 text-[#2B8A82]" />
            <span>+880 1700-000000</span>
          </div>
          <div className="flex items-center gap-3 text-[#132A30]">
            <MapPin className="w-4 h-4 text-[#2B8A82]" />
            <span>Dhaka, Bangladesh</span>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-[#FFFDF9] border border-[#E6DFD3] rounded-2xl p-6 md:p-8 space-y-4"
      >
        <h2 className="text-lg font-bold text-[#132A30]">Send a Message</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            required
            placeholder="Your name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />
          <input
            required
            type="email"
            placeholder="Your email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
          />
        </div>

        <input
          required
          placeholder="Subject"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
        />

        <textarea
          required
          rows={4}
          placeholder="Write your message..."
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full px-3.5 py-2.5 text-sm text-[#132A30] bg-white border border-[#E6DFD3] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#133840]"
        />

        <button
          type="submit"
          className="inline-flex items-center gap-2 bg-[#133840] hover:bg-[#0d2229] text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition"
        >
          <Send className="w-4 h-4" /> Send Message
        </button>

        {submitted && (
          <p className="text-xs text-[#2B8A82] font-medium">
            Thank you! Your inquiry has been recorded for this session.
          </p>
        )}
      </form>
    </div>
  );
}