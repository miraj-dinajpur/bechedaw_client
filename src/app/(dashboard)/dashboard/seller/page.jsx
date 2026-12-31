"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/app/lib/api";
import { StatCard, PageHeader, badgeCls, Spinner } from "@/app/components/ui/controls";
import { Package, ShoppingBag, Banknote, Truck } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function SellerOverview() {
  const [data, setData] = useState(null);
  useEffect(() => { api("/api/users/me/seller-stats").then(setData).catch(() => {}); }, []);
  if (!data) return <Spinner label="Loading seller overview…" />;
  const { stats, recentOrders } = data;
  const count = (s) => stats.listingStatus.find((x) => x._id === s)?.n || 0;
  const chart = stats.monthlySales.map((m) => ({ month: m._id, revenue: m.total, orders: m.n }));
  return (
    <div>
      <PageHeader title="Seller Dashboard" subtitle="Your listings, sales and revenue." action={<Link href="/dashboard/seller/listings/create" className="px-5 py-2.5 rounded-xl bg-brand text-white font-bold text-sm">+ New Listing</Link>} />
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Listings" value={stats.totalListings} sub={`${count("approved") + count("active")} live · ${count("pending")} pending · ${count("sold")} sold`} />
        <StatCard label="Orders Received" value={stats.totalOrders} sub={<span className="inline-flex items-center gap-1"><ShoppingBag size={13} /> all sales</span>} />
        <StatCard label="Sales Revenue" value={`$${Number(stats.totalRevenue).toLocaleString()}`} sub={<span className="inline-flex items-center gap-1"><Banknote size={13} /> paid orders</span>} />
        <StatCard label="Pending Shipments" value={stats.pendingShipments} sub={<span className="inline-flex items-center gap-1"><Truck size={13} /> paid, awaiting dispatch</span>} />
      </div>

      {chart.length > 0 && (
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm mt-6">
          <h2 className="font-display font-extrabold text-lg mb-4">Monthly sales revenue</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="revenue" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm mt-6">
        <div className="flex justify-between items-center"><h2 className="font-display font-extrabold text-lg">Recent Orders</h2><Link href="/dashboard/seller/sales" className="text-sm font-bold text-brand hover:underline">All sales</Link></div>
        {recentOrders.length ? recentOrders.map((o) => (
          <div key={o._id} className="flex items-center gap-3 py-3 border-b border-neutral-100 dark:border-white/10 last:border-0">
            {o.listingImage && <img src={o.listingImage} alt="" referrerPolicy="no-referrer" className="w-12 h-10 rounded-lg object-cover" />}
            <div className="min-w-0"><p className="font-bold text-sm truncate">{o.listingTitle}</p><p className="text-xs opacity-55">Buyer: {o.buyerId} · ${Number(o.amount).toLocaleString()}</p></div>
            <span className={`${badgeCls(o.status)} ml-auto`}>{o.status}</span>
          </div>
        )) : <p className="text-sm opacity-60 py-6 text-center">No sales yet. Share your listings to get your first order!</p>}
      </div>
    </div>
  );
}
