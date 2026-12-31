import Link from "next/link";
import { BadgeCheck, ShieldCheck, CreditCard, Star, Sparkles, ArrowRight } from "lucide-react";

export const metadata = { title: "About Us — Bechedaw.com" };

export default function AboutPage() {
  const values = [
    { icon: BadgeCheck, title: "Verified sellers only", text: "Nobody sells on Bechedaw until an admin reviews and approves their seller application. Trust starts at the door." },
    { icon: ShieldCheck, title: "Moderated listings", text: "Every listing is reviewed before it goes public, so buyers browse real, fairly-described products — not spam." },
    { icon: CreditCard, title: "Secure payments", text: "Stripe Checkout with server-side verification. Money only moves through the platform, with a clear order record for both sides." },
    { icon: Star, title: "Reviews that matter", text: "Only delivered orders can be reviewed, once each. Seller ratings are earned from real transactions." },
    { icon: Sparkles, title: "AI that helps, honestly", text: "The Bechedaw Assistant recommends only real listings from our database — it never invents products or prices." },
  ];
  return (
    <div className="max-w-5xl mx-auto px-4 py-14">
      <p className="text-brand font-extrabold text-xs uppercase tracking-[0.18em]">About Bechedaw.com</p>
      <h1 className="font-display text-4xl sm:text-5xl font-extrabold mt-3 leading-tight">A calmer, safer way to buy &amp; sell pre-owned goods.</h1>
      <p className="opacity-70 leading-relaxed mt-5 max-w-3xl">
        Buying and selling through social media groups means no verification, no structured search and risky cash payments.
        Bechedaw.com brings your neighbourhood marketplace into one organised, verified place: sellers are approved,
        listings are moderated, payments are secured by Stripe, and both sides leave reviews after delivery.
      </p>
      <div className="grid sm:grid-cols-2 gap-5 mt-10">
        {values.map((v) => (
          <div key={v.title} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-6">
            <span className="w-11 h-11 rounded-2xl bg-brand text-white flex items-center justify-center"><v.icon size={20} /></span>
            <h2 className="font-bold text-lg mt-3">{v.title}</h2>
            <p className="text-sm opacity-65 mt-1 leading-relaxed">{v.text}</p>
          </div>
        ))}
      </div>
      <div className="rounded-[2rem] bg-brand-dark text-white px-8 py-10 mt-10 flex flex-wrap items-center justify-between gap-5">
        <div><h2 className="font-display text-2xl font-extrabold">Ready to declutter or discover?</h2><p className="text-indigo-100/80 text-sm mt-1">Join thousands of community members buying and selling responsibly.</p></div>
        <Link href="/browse" className="inline-flex items-center gap-2 bg-accent text-indigo-950 font-extrabold px-6 py-3 rounded-2xl hover:brightness-110">Explore Listings <ArrowRight size={16} /></Link>
      </div>
    </div>
  );
}
