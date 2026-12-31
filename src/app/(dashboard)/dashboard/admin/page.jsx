"use client";
import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
import { StatCard, PageHeader, Spinner } from "@/app/components/ui/controls";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";

export default function AdminOverview() {
  const [data, setData] = useState(null);
  useEffect(() => { api("/api/admin/stats").then(setData).catch(() => {}); }, []);
  if (!data) return <Spinner label="Loading platform analytics…" />;
  const s = data.stats;
  const statusCount = (st) => s.listingStatus.find((x) => x._id === st)?.n || 0;
  const months = [...new Set([...s.monthlyOrders.map((m) => m._id), ...s.monthlyListings.map((m) => m._id)])].sort();
  const chart = months.map((m) => ({
    month: m,
    orders: s.monthlyOrders.find((x) => x._id === m)?.n || 0,
    listings: s.monthlyListings.find((x) => x._id === m)?.n || 0,
  }));
  const revChart = s.monthlyRevenue.map((m) => ({ month: m._id, revenue: m.total }));

  return (
    <div>
      <PageHeader title="Admin Overview" subtitle="Platform-wide statistics from MongoDB aggregation." />
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Users" value={s.totalUsers} sub={`${s.totalSellers} sellers incl. ${s.pendingSellers} pending applications`} />
        <StatCard label="Total Listings" value={s.totalListings} sub={`${statusCount("approved") + statusCount("active")} live · ${statusCount("pending")} pending · ${statusCount("sold")} sold`} />
        <StatCard label="Total Orders" value={s.totalOrders} sub="all statuses" />
        <StatCard label="Total Revenue" value={`$${Number(s.totalRevenue).toLocaleString()}`} sub="verified paid payments" />
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mt-6">
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
          <h2 className="font-display font-extrabold text-lg mb-4">Monthly orders &amp; listings</h2>
          {chart.length ? (
            <div className="h-64"><ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart}><CartesianGrid strokeDasharray="3 3" opacity={0.25} /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Legend /><Bar dataKey="orders" fill="#4f46e5" radius={[6, 6, 0, 0]} /><Bar dataKey="listings" fill="#f59e0b" radius={[6, 6, 0, 0]} /></BarChart>
            </ResponsiveContainer></div>
          ) : <p className="text-sm opacity-55 py-10 text-center">Trends will appear as activity grows.</p>}
        </div>
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
          <h2 className="font-display font-extrabold text-lg mb-4">Monthly revenue ($)</h2>
          {revChart.length ? (
            <div className="h-64"><ResponsiveContainer width="100%" height="100%">
              <BarChart data={revChart}><CartesianGrid strokeDasharray="3 3" opacity={0.25} /><XAxis dataKey="month" fontSize={12} /><YAxis fontSize={12} /><Tooltip /><Bar dataKey="revenue" fill="#312e81" radius={[6, 6, 0, 0]} /></BarChart>
            </ResponsiveContainer></div>
          ) : <p className="text-sm opacity-55 py-10 text-center">Revenue trends will appear after the first paid order.</p>}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-5 mt-6">
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
          <h2 className="font-display font-extrabold text-lg mb-3">Popular categories</h2>
          {s.popularCategories.length ? s.popularCategories.map((c, i) => (
            <div key={i} className="flex items-center gap-3 py-2 border-b border-neutral-100 dark:border-white/10 last:border-0 text-sm">
              <span className="font-bold flex-1">{c.name}</span><span className="opacity-60">{c.n} listing{c.n !== 1 ? "s" : ""}</span>
            </div>
          )) : <p className="text-sm opacity-55 py-4">No category data yet.</p>}
        </div>
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
          <h2 className="font-display font-extrabold text-lg mb-3">Seller application activity</h2>
          {s.sellerApprovalTrend.length ? s.sellerApprovalTrend.map((m, i) => (
            <div key={i} className="flex items-center gap-3 py-2 border-b border-neutral-100 dark:border-white/10 last:border-0 text-sm">
              <span className="font-bold flex-1">{m._id}</span><span className="opacity-60">{m.n} application{m.n !== 1 ? "s" : ""}</span>
            </div>
          )) : <p className="text-sm opacity-55 py-4">No applications yet.</p>}
          <p className="text-sm mt-3 font-semibold text-brand-dark dark:text-indigo-300">{s.pendingSellers} application(s) awaiting review — check Manage Sellers.</p>
        </div>
      </div>
    </div>
  );
}
