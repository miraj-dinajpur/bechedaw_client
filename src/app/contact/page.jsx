"use client";
import { useState } from "react";
import { toast } from "sonner";
import { btnPrimary, inputCls } from "@/app/components/ui/controls";
import { Mail, Phone, MapPin, Send } from "lucide-react";

export default function ContactPage() {
  const [busy, setBusy] = useState(false);
  const submit = (e) => {
    e.preventDefault(); setBusy(true);
    setTimeout(() => { setBusy(false); toast.success("Message noted! We usually reply within one business day."); e.target.reset(); }, 500);
  };
  return (
    <div className="max-w-5xl mx-auto px-4 py-14 grid md:grid-cols-5 gap-8">
      <div className="md:col-span-2">
        <p className="text-brand font-extrabold text-xs uppercase tracking-[0.18em]">Contact us</p>
        <h1 className="font-display text-4xl font-extrabold mt-3">We&apos;re here to help.</h1>
        <p className="opacity-65 text-sm leading-relaxed mt-3">Questions about an order, a seller application, or a listing? Reach out — a real human from the Bechedaw community team will reply.</p>
        <ul className="space-y-3 mt-7 text-sm font-semibold">
          <li className="flex gap-2.5 items-center"><Mail size={17} className="text-brand" /> hello@bechedaw.com</li>
          <li className="flex gap-2.5 items-center"><Phone size={17} className="text-brand" /> +880 1XXX-XXXXXX (Sun–Thu, 10am–6pm)</li>
          <li className="flex gap-2.5 items-center"><MapPin size={17} className="text-brand" /> Dhaka, Bangladesh</li>
        </ul>
      </div>
      <form onSubmit={submit} className="md:col-span-3 rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-6 shadow-sm space-y-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="text-sm font-bold block mb-1.5">Your name</label><input required className={inputCls} placeholder="Full name" /></div>
          <div><label className="text-sm font-bold block mb-1.5">Email</label><input required type="email" className={inputCls} placeholder="you@example.com" /></div>
        </div>
        <div><label className="text-sm font-bold block mb-1.5">Topic</label>
          <select className={inputCls}><option>Order / payment help</option><option>Seller application</option><option>Report a listing</option><option>General question</option></select>
        </div>
        <div><label className="text-sm font-bold block mb-1.5">Message</label><textarea required rows={5} className={inputCls} placeholder="How can we help?" /></div>
        <button disabled={busy} className={`${btnPrimary} !px-6`}><Send size={16} /> {busy ? "Sending…" : "Send Message"}</button>
      </form>
    </div>
  );
}
