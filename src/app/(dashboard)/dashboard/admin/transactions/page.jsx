"use client";
import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
import { PageHeader, Spinner, EmptyState, badgeCls, StatCard } from "@/app/components/ui/controls";

export default function AdminTransactionsPage() {
  const [items, setItems] = useState(null);
  useEffect(() => { api("/api/admin/transactions").then((d) => setItems(d.items || [])).catch(() => setItems([])); }, []);
  if (!items) return <Spinner />;
  const revenue = items.filter((t) => t.status === "paid").reduce((s, t) => s + Number(t.amount || 0), 0);
  return (
    <div>
      <PageHeader title="Transactions" subtitle="Every Stripe payment record — amounts are read-only and server-verified." />
      <div className="grid sm:grid-cols-3 gap-4 mb-6">
        <StatCard label="Transactions" value={items.length} />
        <StatCard label="Paid Revenue" value={`$${revenue.toLocaleString()}`} />
        <StatCard label="Pending" value={items.filter((t) => t.status === "pending").length} />
      </div>
      {items.length === 0 ? <EmptyState title="No transactions yet" hint="Payments from buyer checkouts will appear here." /> : (
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide opacity-55 border-b border-neutral-100 dark:border-white/10"><th className="px-5 py-3.5">Transaction</th><th className="px-3 py-3.5">Order</th><th className="px-3 py-3.5">Buyer → Seller</th><th className="px-3 py-3.5">Amount</th><th className="px-3 py-3.5">Method</th><th className="px-3 py-3.5">Status</th><th className="px-3 py-3.5">Date</th></tr></thead>
            <tbody>
              {items.map((t) => (
                <tr key={t._id} className="border-b border-neutral-100 dark:border-white/5 last:border-0">
                  <td className="px-5 py-3 font-mono text-xs max-w-[180px] truncate" title={t.transactionId || ""}>{t.transactionId || t.sessionId || "—"}</td>
                  <td className="px-3 py-3 text-xs">#{String(t.orderId).slice(-8).toUpperCase()}</td>
                  <td className="px-3 py-3 text-xs">{t.buyer?.name || "—"} → {t.seller?.businessName || t.seller?.name || "—"}</td>
                  <td className="px-3 py-3 font-bold">${Number(t.amount).toLocaleString()}</td>
                  <td className="px-3 py-3 capitalize">{t.method}</td>
                  <td className="px-3 py-3"><span className={badgeCls(t.status)}>{t.status}</span></td>
                  <td className="px-3 py-3 opacity-65">{new Date(t.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
