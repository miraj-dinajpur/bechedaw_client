"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { api } from "@/app/lib/api";
import ListingCard, { ListingSkeleton } from "@/app/components/ListingCard";
import { ArrowRight, BadgeCheck, ShieldCheck, CreditCard, Star, Sparkles, UserPlus, ListPlus, Banknote, PackageCheck } from "lucide-react";
import { EmptyState } from "@/app/components/ui/controls";

const HERO_IMG = "https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1400&auto=format&fit=crop";
const fadeUp = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true }, transition: { duration: 0.5 } };

export default function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api("/api/listings/featured", { public: true }).catch(() => ({})),
      api("/api/categories", { public: true }).catch(() => ({})),
    ]).then(([f, c]) => {
      setFeatured(f.items || []);
      setCategories(c.items || []);
      setLoading(false);
    });
    // testimonials from real seller reviews of a few known sellers is complex; show latest reviews via featured sellers
  }, []);

  useEffect(() => {
    // collect recent reviews from featured listings' sellers
    const sellerIds = [...new Set(featured.map((i) => String(i.sellerId)))].slice(0, 3);
    if (!sellerIds.length) return;
    Promise.all(sellerIds.map((id) => api(`/api/reviews/seller/${id}`, { public: true }).then((d) => d.items || []).catch(() => [])))
      .then((lists) => setReviews(lists.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 3)));
  }, [featured]);

  const steps = [
    { icon: UserPlus, title: "Create your account", text: "Register as a Buyer instantly, or choose Sell and get admin approval to start listing." },
    { icon: ListPlus, title: "List it or find it", text: "Sellers post pre-owned goods with photos and condition. Buyers search by category, price and location." },
    { icon: Banknote, title: "Pay securely", text: "Stripe Checkout with server-side verification. The seller is notified the moment payment succeeds." },
    { icon: PackageCheck, title: "Receive & review", text: "The seller ships, you mark it delivered, then leave a star review that builds seller trust." },
  ];
  const benefits = [
    { icon: BadgeCheck, title: "Verified Sellers", text: "Every seller is admin-approved before they can list anything." },
    { icon: ShieldCheck, title: "Moderated Listings", text: "No listing goes public until an admin reviews it." },
    { icon: CreditCard, title: "Secure Payments", text: "Stripe-managed checkout, verified on our server — never cash in hand." },
    { icon: Star, title: "Community Reviews", text: "Real delivered-order reviews and ratings on every seller." },
    { icon: Sparkles, title: "AI Shopping Assistant", text: "Describe what you need and get matching real listings instantly." },
  ];

  return (
    <div>
      {/* HERO */}
      <section className="bg-brand-dark text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 py-14 lg:py-20 grid lg:grid-cols-2 gap-10 items-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55 }}>
            <span className="inline-flex items-center gap-1.5 bg-white/10 text-indigo-200 text-xs font-bold px-3 py-1.5 rounded-full"><BadgeCheck size={13} /> Verified community marketplace</span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold leading-[1.05] mt-5">Good pre-owned goods deserve a second home.</h1>
            <p className="text-indigo-100/80 mt-4 max-w-lg leading-relaxed">Bechedaw.com replaces chaotic social-media buy-and-sell groups with verified sellers, moderated listings, secure Stripe payments and real reviews — everything in one trusted place.</p>
            <div className="flex flex-wrap gap-3 mt-7">
              <Link href="/signup?mode=sell" className="inline-flex items-center gap-2 bg-accent hover:brightness-110 text-indigo-950 font-extrabold px-6 py-3.5 rounded-2xl">Start Selling <ArrowRight size={17} /></Link>
              <Link href="/browse" className="inline-flex items-center gap-2 border border-white/40 hover:bg-white/10 font-bold px-6 py-3.5 rounded-2xl">Explore Listings</Link>
            </div>
            <div className="flex gap-8 mt-10 text-sm">
              <div><p className="font-display font-extrabold text-2xl">{categories.length || 8}+</p><p className="opacity-70">Categories</p></div>
              <div><p className="font-display font-extrabold text-2xl">100%</p><p className="opacity-70">Verified sellers</p></div>
              <div><p className="font-display font-extrabold text-2xl">Stripe</p><p className="opacity-70">Secure checkout</p></div>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={HERO_IMG} alt="Neighbourhood marketplace" className="rounded-[2rem] w-full h-[380px] object-cover shadow-2xl" />
            <div className="absolute -bottom-4 left-4 bg-white text-indigo-950 rounded-2xl px-4 py-3 shadow-xl flex items-center gap-3">
              <span className="w-10 h-10 rounded-full bg-brand/15 text-brand flex items-center justify-center"><ShieldCheck /></span>
              <div><p className="font-extrabold text-sm leading-tight">Every payment verified</p><p className="text-xs opacity-60">on our server, before shipping</p></div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <motion.div {...fadeUp} className="flex flex-wrap items-end justify-between gap-3 mb-7">
          <div><p className="text-brand font-extrabold text-xs uppercase tracking-[0.18em]">Hand-picked for you</p><h2 className="font-display text-3xl font-extrabold mt-1">Featured Listings</h2></div>
          <Link href="/browse" className="inline-flex items-center gap-1.5 font-bold text-brand hover:underline">View all listings <ArrowRight size={16} /></Link>
        </motion.div>
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">{Array.from({ length: 8 }).map((_, i) => <ListingSkeleton key={i} />)}</div>
        ) : featured.length ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">{featured.map((item) => <ListingCard key={item._id} item={item} />)}</div>
        ) : (
          <EmptyState title="No featured listings yet" hint="Approved listings featured by admins will appear here. Be the first seller!" action={<Link href="/signup?mode=sell" className="inline-flex bg-brand text-white font-bold px-5 py-2.5 rounded-xl">Start Selling</Link>} />
        )}
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-white dark:bg-white/5 border-y border-neutral-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-14">
          <motion.h2 {...fadeUp} className="font-display text-3xl font-extrabold text-center">How Bechedaw Works</motion.h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-9">
            {steps.map((s, i) => (
              <motion.div key={s.title} {...fadeUp} transition={{ duration: 0.45, delay: i * 0.08 }} className="rounded-3xl border border-neutral-200 dark:border-white/10 p-6 bg-cream dark:bg-transparent">
                <span className="w-12 h-12 rounded-2xl bg-brand text-white flex items-center justify-center"><s.icon size={22} /></span>
                <p className="text-xs font-extrabold text-brand mt-4">STEP {i + 1}</p>
                <h3 className="font-bold text-lg mt-1">{s.title}</h3>
                <p className="text-sm opacity-65 mt-1.5 leading-relaxed">{s.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-4 py-14">
        <motion.div {...fadeUp} className="flex flex-wrap items-end justify-between gap-3 mb-7">
          <div><p className="text-brand font-extrabold text-xs uppercase tracking-[0.18em]">Browse by need</p><h2 className="font-display text-3xl font-extrabold mt-1">Popular Categories</h2></div>
          <Link href="/categories" className="font-bold text-brand hover:underline inline-flex items-center gap-1.5">All categories <ArrowRight size={16} /></Link>
        </motion.div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {(categories.length ? categories : []).slice(0, 8).map((c, i) => (
            <motion.div key={c._id} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.05 }}>
              <Link href={`/browse?categoryId=${c._id}`} className="block rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 hover:border-brand hover:shadow-lg transition h-full">
                <span className="w-11 h-11 rounded-2xl bg-brand/12 bg-brand/10 text-brand flex items-center justify-center font-display font-extrabold text-lg">{c.name[0]}</span>
                <h3 className="font-bold mt-3">{c.name}</h3>
                <p className="text-sm opacity-60 line-clamp-2 mt-0.5">{c.description}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* WHY */}
      <section className="max-w-7xl mx-auto px-4 pb-14">
        <motion.h2 {...fadeUp} className="font-display text-3xl font-extrabold text-center">Why Choose Bechedaw.com?</motion.h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">
          {benefits.map((b, i) => (
            <motion.div key={b.title} {...fadeUp} transition={{ duration: 0.4, delay: i * 0.06 }} className="rounded-3xl bg-brand-dark text-white p-5">
              <b.icon className="text-accent" size={24} />
              <h3 className="font-bold mt-3">{b.title}</h3>
              <p className="text-sm text-indigo-100/75 mt-1 leading-relaxed">{b.text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-14">
          <h2 className="font-display text-3xl font-extrabold text-center">What buyers say</h2>
          <div className="grid md:grid-cols-3 gap-5 mt-8">
            {reviews.map((r) => (
              <div key={r._id} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-6">
                <div className="flex gap-0.5 text-accent">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={16} fill={i < r.rating ? "currentColor" : "none"} className={i < r.rating ? "" : "opacity-30"} />)}</div>
                <p className="mt-3 text-sm leading-relaxed">“{r.comment}”</p>
                <p className="mt-4 text-sm font-bold">{r.reviewer?.name || "Community buyer"}</p>
                <p className="text-xs opacity-55">Verified delivered order</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-4 pb-6">
        <motion.div {...fadeUp} className="rounded-[2rem] bg-accent text-indigo-950 px-8 py-12 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold">That thing in your cupboard could be someone&apos;s treasure.</h2>
          <p className="mt-3 opacity-75 max-w-xl mx-auto">Register as a seller, get approved by our team, and list your first item today — free of charge.</p>
          <Link href="/signup?mode=sell" className="inline-flex items-center gap-2 mt-6 bg-indigo-950 text-white font-extrabold px-7 py-3.5 rounded-2xl hover:bg-indigo-900">Sell on Bechedaw <ArrowRight size={17} /></Link>
        </motion.div>
      </section>
    </div>
  );
}
