"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/app/lib/api";
import { StatCard, PageHeader, badgeCls, Spinner } from "@/app/components/ui/controls";
import { ShoppingBag, Banknote, Heart, Star } from "lucide-react";

export default function UserOverview() {
  const [data, setData] = useState(null);
  useEffect(() => { api("/api/users/me/stats").then(setData).catch(() => {}); }, []);
  if (!data) return <Spinner label="Loading your overview…" />;
  const { stats, recentOrders, recentReviews } = data;
  return (
    <div>
      <PageHeader title="My Dashboard" subtitle="Your buying activity at a glance." />
      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Total Orders" value={stats.totalOrders} sub={<span className="inline-flex items-center gap-1"><ShoppingBag size={13} /> all time</span>} />
        <StatCard label="Total Spent" value={`$${Number(stats.totalSpent).toLocaleString()}`} sub={<span className="inline-flex items-center gap-1"><Banknote size={13} /> verified payments</span>} />
        <StatCard label="Wishlist Items" value={stats.wishlistCount} sub={<Link href="/dashboard/user/wishlist" className="text-brand font-bold hover:underline inline-flex items-center gap-1"><Heart size={13} /> view saved</Link>} />
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mt-6">
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
          <div className="flex justify-between items-center"><h2 className="font-display font-extrabold text-lg">Recent Orders</h2><Link href="/dashboard/user/orders" className="text-sm font-bold text-brand hover:underline">View all</Link></div>
          {recentOrders.length ? recentOrders.map((o) => (
            <Link key={o._id} href={`/dashboard/user/orders/${o._id}`} className="flex items-center gap-3 py-3 border-b border-neutral-100 dark:border-white/10 last:border-0 hover:opacity-80">
              {o.listingImage && <img src={o.listingImage} alt="" referrerPolicy="no-referrer" className="w-12 h-10 rounded-lg object-cover" />}
              <div className="min-w-0"><p className="font-bold text-sm truncate">{o.listingTitle}</p><p className="text-xs opacity-55">${Number(o.amount).toLocaleString()} · {o.paymentStatus}</p></div>
              <span className={`${badgeCls(o.status)} ml-auto`}>{o.status}</span>
            </Link>
          )) : <p className="text-sm opacity-60 py-6 text-center">No orders yet — <Link href="/browse" className="text-brand font-bold">discover something good</Link>.</p>}
        </div>
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
          <div className="flex justify-between items-center"><h2 className="font-display font-extrabold text-lg">Recent Reviews</h2><Link href="/dashboard/user/reviews" className="text-sm font-bold text-brand hover:underline">All reviews</Link></div>
          {recentReviews.length ? recentReviews.map((r) => (
            <div key={r._id} className="py-3 border-b border-neutral-100 dark:border-white/10 last:border-0">
              <div className="flex items-center gap-1 text-accent">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill={i < r.rating ? "currentColor" : "none"} className={i < r.rating ? "" : "opacity-30"} />)}<span className="text-sm font-bold ml-1.5">{r.rating}/5</span></div>
              <p className="text-sm opacity-70 mt-1 line-clamp-2">{r.comment || "No comment"}</p>
            </div>
          )) : <p className="text-sm opacity-60 py-6 text-center">Reviews you leave after delivery will show here.</p>}
        </div>
      </div>
    </div>
  );
}
