"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/app/lib/api";
import { PageHeader, badgeCls, Spinner, EmptyState, btnGhost } from "@/app/components/ui/controls";
import { Eye } from "lucide-react";

export default function SellerPurchasesPage() {
  const [orders, setOrders] = useState(null);
  useEffect(() => { api("/api/orders/my").then((d) => setOrders(d.items || [])).catch(() => setOrders([])); }, []);
  if (!orders) return <Spinner label="Loading your purchases…" />;
  return (
    <div>
      <PageHeader title="My Purchases" subtitle="As a seller you can also buy — these are the orders you placed." />
      {orders.length === 0 ? (
        <EmptyState title="No purchases yet" hint="Browse the marketplace and buy like any other member." action={<Link href="/browse" className="inline-flex px-5 py-2.5 rounded-xl bg-brand text-white font-bold text-sm">Browse Listings</Link>} />
      ) : (
        <div className="space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm flex flex-wrap items-center gap-3">
              {o.listingImage && <img src={o.listingImage} alt="" referrerPolicy="no-referrer" className="w-16 h-14 rounded-xl object-cover" />}
              <div><p className="font-bold">{o.listingTitle}</p><p className="text-xs opacity-55">#{String(o._id).slice(-8).toUpperCase()} · ${Number(o.amount).toLocaleString()} · Seller: {o.seller?.businessName || o.seller?.name}</p></div>
              <span className={`${badgeCls(o.status)} ml-auto`}>{o.status}</span>
              <span className={badgeCls(o.paymentStatus)}>{o.paymentStatus}</span>
              <Link href={`/dashboard/seller/purchases/${o._id}`} className={`${btnGhost} !py-2 !px-4 !text-sm`}><Eye size={15} /> Details</Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
