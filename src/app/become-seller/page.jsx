import SellerApplicationForm from "@/app/components/SellerApplicationForm";
import { BadgeCheck, ShieldCheck, Star } from "lucide-react";

export const metadata = { title: "Become a Seller — Bechedaw.com" };

export default function BecomeSellerPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-12 grid lg:grid-cols-5 gap-8">
      <div className="lg:col-span-2">
        <p className="text-brand font-extrabold text-xs uppercase tracking-[0.18em]">Sell on Bechedaw</p>
        <h1 className="font-display text-4xl font-extrabold mt-3 leading-tight">Turn your spare stuff into someone&apos;s next favourite find.</h1>
        <p className="opacity-65 text-sm leading-relaxed mt-4">Approved sellers get a storefront feel with moderated listings, instant payment notifications via Stripe, and reviews that build trust with every sale.</p>
        <ul className="space-y-3 mt-6 text-sm font-semibold">
          <li className="flex gap-2.5"><BadgeCheck size={18} className="text-brand shrink-0" /> Admin approval keeps the marketplace trustworthy</li>
          <li className="flex gap-2.5"><ShieldCheck size={18} className="text-brand shrink-0" /> Secure Stripe payments — no risky cash meetings for money</li>
          <li className="flex gap-2.5"><Star size={18} className="text-brand shrink-0" /> Ratings on your profile grow with every delivered order</li>
        </ul>
      </div>
      <div className="lg:col-span-3"><SellerApplicationForm /></div>
    </div>
  );
}
