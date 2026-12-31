"use client";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/app/lib/api";
import { useSession } from "@/app/lib/auth-client";
import { CONDITION_LABEL } from "@/app/components/ListingCard";
import { btnPrimary, inputCls, Spinner, badgeCls } from "@/app/components/ui/controls";
import { MapPin, Eye, Heart, Star, BadgeCheck, ShieldCheck, Truck, CreditCard, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { toast } from "sonner";

export default function ListingDetailsPage({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const user = session?.user;
  const [item, setItem] = useState(null);
  const [sellerRating, setSellerRating] = useState(null);
  const [sellerReviews, setSellerReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imgIdx, setImgIdx] = useState(0);
  const [address, setAddress] = useState("");
  const [buying, setBuying] = useState(false);
  const [liked, setLiked] = useState(false);
  const [related, setRelated] = useState([]);

  useEffect(() => {
    const load = async () => {
      try {
        const d = await api(`/api/listings/${id}`, { public: true });
        setItem(d.item); setSellerRating(d.sellerRating);
        if (d.item?.categoryId) api(`/api/listings?categoryId=${d.item.categoryId}&limit=4`, { public: true }).then((r) => setRelated((r.items || []).filter((x) => String(x._id) !== String(d.item._id)).slice(0, 4))).catch(() => {});
        if (d.item?.sellerId) api(`/api/reviews/seller/${d.item.sellerId}`, { public: true }).then((r) => setSellerReviews(r.items || [])).catch(() => {});
        if (user) api("/api/users/me").then((m) => setLiked((m.user?.wishlist || []).map(String).includes(String(id)))).catch(() => {});
      } catch (e) { setError(e.message || "Listing not found"); }
      finally { setLoading(false); }
    };
    load();
  }, [id]); // eslint-disable-line

  if (loading) return <Spinner label="Loading listing…" />;
  if (error || !item) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-extrabold">Listing not found</h1>
        <p className="opacity-65 mt-2 text-sm">{error || "This listing may have been sold, removed, or the link is wrong."}</p>
        <Link href="/browse" className={`${btnPrimary} mt-6`}>Browse listings</Link>
      </div>
    );
  }

  const isOwn = user && String(item.sellerId) === String(user._id);
  const isAdmin = user?.role === "admin";
  const sold = item.status === "sold";

  const toggleWish = async () => {
    if (!user) { toast.error("Login to save this listing"); router.push(`/login?redirect=/listings/${id}`); return; }
    try {
      const d = await api("/api/users/me/wishlist", { method: "POST", body: JSON.stringify({ listingId: id }) });
      setLiked(d.added); toast.success(d.added ? "Saved to wishlist" : "Removed from wishlist");
    } catch (e) { toast.error(e.message); }
  };

  const buyNow = async (e) => {
    e.preventDefault();
    if (!user) { toast.error("Please login to buy"); router.push(`/login?redirect=/listings/${id}`); return; }
    if (isAdmin) { toast.error("Admins cannot place orders"); return; }
    if (!address.trim()) { toast.error("Please enter your shipping address"); return; }
    setBuying(true);
    try {
      const d = await api("/api/payments/create-checkout", { method: "POST", body: JSON.stringify({ listingId: id, shippingAddress: address.trim() }) });
      try { localStorage.setItem("bechedaw-pending-order", d.orderId || ""); } catch {}
      window.location.href = d.url;
    } catch (err) {
      toast.error(err.message);
      setBuying(false);
    }
  };

  const images = item.images?.length ? item.images : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <Link href="/browse" className="text-sm font-bold text-brand hover:underline">← Back to browse</Link>
      <div className="grid lg:grid-cols-5 gap-8 mt-5">
        <div className="lg:col-span-3">
          <div className="relative rounded-[2rem] overflow-hidden bg-neutral-100 aspect-[4/3] border border-neutral-200 dark:border-white/10">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={images[imgIdx]} alt={item.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            {images.length > 1 && <>
              <button onClick={() => setImgIdx((imgIdx - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center" aria-label="Previous photo"><ChevronLeft /></button>
              <button onClick={() => setImgIdx((imgIdx + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 shadow flex items-center justify-center" aria-label="Next photo"><ChevronRight /></button>
            </>}
            <span className="absolute top-4 left-4 bg-white/95 text-brand-dark text-xs font-bold px-3 py-1.5 rounded-full shadow-sm">{CONDITION_LABEL[item.condition] || item.condition}</span>
            {sold && <span className="absolute top-4 right-4 bg-neutral-900 text-white text-xs font-extrabold px-3 py-1.5 rounded-full">SOLD</span>}
          </div>
          {images.length > 1 && (
            <div className="flex gap-3 mt-3">
              {images.map((src, i) => (
                <button key={i} onClick={() => setImgIdx(i)} className={`w-20 h-16 rounded-xl overflow-hidden border-2 ${i === imgIdx ? "border-brand" : "border-transparent opacity-70 hover:opacity-100"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
          <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-6 mt-6">
            <h2 className="font-display text-xl font-extrabold">Description</h2>
            <p className="text-sm leading-relaxed opacity-75 mt-2 whitespace-pre-wrap">{item.description}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 text-center">
              {[["Condition", CONDITION_LABEL[item.condition] || item.condition], ["Category", item.categoryName || "General"], ["Location", item.location], ["Views", item.views || 0]].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-cream dark:bg-white/5 py-3 px-2"><p className="text-[11px] uppercase tracking-wide opacity-55 font-bold">{k}</p><p className="font-bold text-sm mt-0.5 truncate">{v}</p></div>
              ))}
            </div>
          </div>
          {sellerReviews.length > 0 && (
            <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-6 mt-5">
              <h2 className="font-display text-xl font-extrabold">Seller reviews</h2>
              <div className="space-y-4 mt-4">
                {sellerReviews.slice(0, 4).map((r) => (
                  <div key={r._id} className="border-b border-neutral-100 dark:border-white/10 pb-3 last:border-0">
                    <div className="flex items-center gap-2"><span className="flex text-accent">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill={i < r.rating ? "currentColor" : "none"} className={i < r.rating ? "" : "opacity-30"} />)}</span><span className="font-bold text-sm">{r.reviewer?.name || "Buyer"}</span></div>
                    <p className="text-sm opacity-70 mt-1">{r.comment}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-6 shadow-sm lg:sticky lg:top-24">
            <div className="flex gap-2 flex-wrap"><span className={badgeCls(item.status)}>{item.status}</span>{item.isFeatured && <span className="bg-accent text-indigo-950 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase">Featured</span>}</div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold mt-3 leading-tight">{item.title}</h1>
            <p className="font-display text-4xl font-extrabold text-brand-dark dark:text-indigo-300 mt-2">${Number(item.price).toLocaleString()}</p>
            <p className="flex items-center gap-1.5 text-sm opacity-70 mt-2"><MapPin size={15} /> {item.location} · <Eye size={14} /> {item.views || 0} views</p>

            <div className="flex items-center gap-3 mt-5 rounded-2xl bg-cream dark:bg-white/5 p-3.5">
              {item.seller?.image ? <img src={item.seller.image} alt="" referrerPolicy="no-referrer" className="w-11 h-11 rounded-full object-cover" /> : <span className="w-11 h-11 rounded-full bg-brand text-white flex items-center justify-center font-bold">{(item.seller?.businessName || item.seller?.name || "S")[0]}</span>}
              <div className="min-w-0">
                <p className="font-bold text-sm flex items-center gap-1.5 truncate"><BadgeCheck size={15} className="text-brand shrink-0" /> {item.seller?.businessName || item.seller?.name || "Verified Seller"}</p>
                <p className="text-xs opacity-65 flex items-center gap-1">
                  <Star size={12} className="text-accent" fill="currentColor" />
                  {sellerRating?.count ? `${sellerRating.avg}/5 from ${sellerRating.count} review(s)` : "New seller · no reviews yet"}
                </p>
              </div>
              <button onClick={toggleWish} className={`ml-auto w-10 h-10 shrink-0 rounded-full flex items-center justify-center border transition ${liked ? "bg-red-500 border-red-500 text-white" : "border-neutral-300 hover:text-red-500 hover:border-red-300"}`} aria-label="Save to wishlist"><Heart size={17} fill={liked ? "currentColor" : "none"} /></button>
            </div>

            {sold ? (
              <div className="mt-6 rounded-2xl bg-neutral-100 dark:bg-white/10 p-4 text-center font-bold text-sm">This item has been sold.</div>
            ) : isOwn ? (
              <div className="mt-6 rounded-2xl bg-brand/10 p-4 text-center text-sm font-semibold">This is your listing. <Link href="/dashboard/seller/listings" className="text-brand font-bold hover:underline">Manage it in your dashboard →</Link></div>
            ) : isAdmin ? (
              <div className="mt-6 rounded-2xl bg-neutral-100 dark:bg-white/10 p-4 text-center text-sm font-semibold">Admins oversee the marketplace and cannot place orders.</div>
            ) : (
              <form onSubmit={buyNow} className="mt-6 space-y-3">
                <label className="block text-sm font-bold">Shipping address</label>
                <textarea value={address} onChange={(e) => setAddress(e.target.value)} required rows={3} placeholder="House, road, area, city — where should the seller send this?" className={inputCls} />
                <button disabled={buying} className={`${btnPrimary} w-full !py-3.5 !text-base`}>
                  <CreditCard size={18} /> {buying ? "Creating secure checkout…" : `Buy Now — $${Number(item.price).toLocaleString()}`}
                </button>
                <p className="flex items-center justify-center gap-1.5 text-xs opacity-60"><Lock size={12} /> Secure Stripe checkout · verified on our server</p>
                {!user && <p className="text-center text-sm">No account? <Link href={`/signup?redirect=/listings/${id}`} className="text-brand font-bold hover:underline">Register to buy</Link></p>}
              </form>
            )}

            <ul className="mt-6 space-y-2.5 text-sm opacity-75">
              <li className="flex gap-2"><ShieldCheck size={16} className="text-brand shrink-0" /> Seller is admin-verified before listing</li>
              <li className="flex gap-2"><Truck size={16} className="text-brand shrink-0" /> Seller ships after your payment is confirmed</li>
              <li className="flex gap-2"><Star size={16} className="text-brand shrink-0" /> Review the seller after delivery</li>
            </ul>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-extrabold mb-5">More in {item.categoryName || "this category"}</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((r) => <RelatedMini key={r._id} item={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}

function RelatedMini({ item }) {
  return (
    <Link href={`/listings/${item._id}`} className="card-soft rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 overflow-hidden flex flex-col h-full shadow-sm">
      <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.images?.[0] || ""} alt={item.title} referrerPolicy="no-referrer" loading="lazy" className="zoomable w-full h-full object-cover" />
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-sm line-clamp-2">{item.title}</h3>
          <p className="font-display font-extrabold text-brand-dark dark:text-indigo-300 whitespace-nowrap">${Number(item.price).toLocaleString()}</p>
        </div>
        <p className="text-xs opacity-60 mt-1">{CONDITION_LABEL[item.condition] || item.condition} · {item.location}</p>
      </div>
    </Link>
  );
}
