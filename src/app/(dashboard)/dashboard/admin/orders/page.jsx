"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { PageHeader, Spinner, EmptyState, badgeCls, inputCls } from "@/app/components/ui/controls";
import { Search, RotateCcw } from "lucide-react";

export default function AdminOrdersPage() {
  const [items, setItems] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const load = useCallback(async () => {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (status) q.set("status", status);
    if (paymentStatus) q.set("paymentStatus", paymentStatus);
    try { const d = await api(`/api/admin/orders?${q.toString()}`); setItems(d.items || []); } catch { setItems([]); }
  }, [search, status, paymentStatus]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const refund = async (o) => {
    if (!confirm(`Refund order #${String(o._id).slice(-8).toUpperCase()} ($${Number(o.amount).toLocaleString()})?`)) return;
    try { await api(`/api/admin/orders/${o._id}/refund`, { method: "PATCH", body: "{}" }); toast.success("Order refunded"); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (!items) return <Spinner />;
  return (
    <div>
      <PageHeader title="Manage Orders" subtitle="Search and filter all platform orders; handle refunds for paid orders." />
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[200px]"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order ID / item…" className={`${inputCls} pl-10 bg-white dark:bg-white/5`} /></div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputCls} !w-auto bg-white dark:bg-white/5`}>
          <option value="">All order statuses</option>{["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
        <select value={paymentStatus} onChange={(e) => setPaymentStatus(e.target.value)} className={`${inputCls} !w-auto bg-white dark:bg-white/5`}>
          <option value="">All payment statuses</option>{["unpaid", "paid", "failed", "refunded"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {items.length === 0 ? <EmptyState title="No orders found" hint="Orders across the platform will appear here." /> : (
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[720px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide opacity-55 border-b border-neutral-100 dark:border-white/10"><th className="px-5 py-3.5">Order</th><th className="px-3 py-3.5">Buyer → Seller</th><th className="px-3 py-3.5">Amount</th><th className="px-3 py-3.5">Payment</th><th className="px-3 py-3.5">Status</th><th className="px-3 py-3.5">Date</th><th className="px-5 py-3.5 text-right">Action</th></tr></thead>
            <tbody>
              {items.map((o) => (
                <tr key={o._id} className="border-b border-neutral-100 dark:border-white/5 last:border-0">
                  <td className="px-5 py-3"><p className="font-bold line-clamp-1 max-w-[200px]">{o.listingTitle}</p><p className="text-xs opacity-55">#{String(o._id).slice(-8).toUpperCase()}</p></td>
                  <td className="px-3 py-3 text-xs">{String(o.buyerId).slice(-6)} → {String(o.sellerId).slice(-6)}</td>
                  <td className="px-3 py-3 font-bold">${Number(o.amount).toLocaleString()}</td>
                  <td className="px-3 py-3"><span className={badgeCls(o.paymentStatus)}>{o.paymentStatus}</span></td>
                  <td className="px-3 py-3"><span className={badgeCls(o.status)}>{o.status}</span></td>
                  <td className="px-3 py-3 opacity-65">{new Date(o.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-3 text-right">{o.paymentStatus === "paid" && <button onClick={() => refund(o)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 font-bold text-xs"><RotateCcw size={13} /> Refund</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
