"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { PageHeader, badgeCls, Spinner, EmptyState, btnGhost } from "@/app/components/ui/controls";
import { OrderTimeline } from "@/app/components/OrderDetailsView";
import { Eye } from "lucide-react";

export default function MyOrdersPage() {
  const [orders, setOrders] = useState(null);
  const load = () => api("/api/orders/my").then((d) => setOrders(d.items || [])).catch(() => setOrders([]));
  useEffect(() => { load(); }, []);

  const cancel = async (o) => {
    if (!confirm(`Cancel order for "${o.listingTitle}"? This only works while pending/unpaid.`)) return;
    try { await api(`/api/orders/${o._id}/cancel`, { method: "PATCH", body: "{}" }); toast.success("Order cancelled"); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (!orders) return <Spinner label="Loading your orders…" />;
  return (
    <div>
      <PageHeader title="My Orders" subtitle="Everything you've bought on Bechedaw." />
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" hint="When you buy a listing, it will appear here with tracking and receipt options." action={<Link href="/browse" className="inline-flex px-5 py-2.5 rounded-xl bg-brand text-white font-bold text-sm">Browse Listings</Link>} />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
              <div className="flex flex-wrap items-center gap-3">
                {o.listingImage && <img src={o.listingImage} alt="" referrerPolicy="no-referrer" className="w-16 h-14 rounded-xl object-cover" />}
                <div className="min-w-0">
                  <p className="font-bold truncate">{o.listingTitle}</p>
                  <p className="text-xs opacity-55">Order #{String(o._id).slice(-8).toUpperCase()} · {new Date(o.createdAt).toLocaleDateString()} · Seller: {o.seller?.businessName || o.seller?.name}</p>
                </div>
                <p className="ml-auto font-display font-extrabold text-xl text-brand-dark dark:text-indigo-300">${Number(o.amount).toLocaleString()}</p>
              </div>
              <div className="max-w-md mt-3"><OrderTimeline status={o.status} /></div>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className={badgeCls(o.status)}>{o.status}</span>
                <span className={badgeCls(o.paymentStatus)}>{o.paymentStatus}</span>
                <span className="ml-auto flex gap-2">
                  {o.status === "pending" && <button onClick={() => cancel(o)} className="px-4 py-2 rounded-xl bg-red-50 dark:bg-red-900/30 text-red-600 font-bold text-sm hover:bg-red-100">Cancel</button>}
                  <Link href={`/dashboard/user/orders/${o._id}`} className={`${btnGhost} !py-2 !px-4 !text-sm`}><Eye size={15} /> Details</Link>
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
