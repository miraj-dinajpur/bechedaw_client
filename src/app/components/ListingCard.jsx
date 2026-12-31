"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import { MapPin, Eye, Heart, ArrowRight, BadgeCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
import { useSession } from "@/app/lib/auth-client";
import { toast } from "sonner";

export const CONDITION_LABEL = { new: "Brand New", "like-new": "Like New", used: "Used", refurbished: "Refurbished" };
export default function ListingCard({ item }) {
  const { data: session } = useSession();
  const [liked, setLiked] = useState(false);
  useEffect(() => {
    if (session?.user?.wishlist) setLiked(session.user.wishlist.map(String).includes(String(item._id)));
    api("/api/users/me").then((d) => { if (d.user?.wishlist) setLiked(d.user.wishlist.map(String).includes(String(item._id))); }).catch(() => {});
  }, [session?.user?._id]); // eslint-disable-line
  const toggleWish = async (e) => {
    e.preventDefault();
    if (!session) { toast.error("Login to save this listing"); return; }
    try {
      const d = await api("/api/users/me/wishlist", { method: "POST", body: JSON.stringify({ listingId: item._id }) });
      setLiked(d.added); toast.success(d.added ? "Saved to wishlist" : "Removed from wishlist");
    } catch (err) { toast.error(err.message); }
  };
  return (
    <motion.article initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="card-soft rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 overflow-hidden flex flex-col h-full shadow-sm">
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
        <Link href={`/listings/${item._id}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={item.images?.[0] || ""} alt={item.title} referrerPolicy="no-referrer" className="zoomable w-full h-full object-cover" loading="lazy" />
        </Link>
        <span className="absolute top-3 left-3 bg-white/95 text-brand-dark text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">{CONDITION_LABEL[item.condition] || item.condition}</span>
        {item.isFeatured && <span className="absolute bottom-3 left-3 bg-accent text-indigo-950 text-[11px] font-extrabold px-2.5 py-1 rounded-full">FEATURED</span>}
        <button onClick={toggleWish} aria-label="Save to wishlist" className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition ${liked ? "bg-red-500 text-white" : "bg-white/95 text-neutral-600 hover:text-red-500"}`}>
          <Heart size={17} fill={liked ? "currentColor" : "none"} />
        </button>
      </div>
      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold leading-snug line-clamp-2">{item.title}</h3>
          <p className="font-display font-extrabold text-brand-dark dark:text-indigo-300 text-lg whitespace-nowrap">${Number(item.price).toLocaleString()}</p>
        </div>
        <p className="text-sm opacity-65 mt-1 line-clamp-2">{item.description}</p>
        <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 text-xs opacity-70">
          <span className="inline-flex items-center gap-1 bg-brand/10 text-brand-dark dark:text-indigo-300 font-semibold px-2 py-0.5 rounded-full">{item.categoryName || "General"}</span>
          <span className="inline-flex items-center gap-1"><MapPin size={12} /> {item.location}</span>
          <span className="inline-flex items-center gap-1"><Eye size={12} /> {item.views || 0}</span>
        </div>
        {item.seller && (
          <p className="flex items-center gap-1.5 text-xs mt-2.5 opacity-75"><BadgeCheck size={13} className="text-brand" /> {item.seller.businessName || item.seller.name}</p>
        )}
        <Link href={`/listings/${item._id}`} className="mt-4 inline-flex items-center justify-center gap-2 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold text-sm px-4 py-2.5 transition-colors">View Details <ArrowRight size={15} /></Link>
      </div>
    </motion.article>
  );
}
export function ListingSkeleton() {
  return <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 overflow-hidden animate-pulse"><div className="aspect-[4/3] bg-neutral-200 dark:bg-white/10" /><div className="p-4 space-y-3"><div className="h-4 bg-neutral-200 dark:bg-white/10 rounded w-3/4" /><div className="h-3 bg-neutral-200 dark:bg-white/10 rounded w-full" /><div className="h-10 bg-neutral-200 dark:bg-white/10 rounded-xl" /></div></div>;
}
