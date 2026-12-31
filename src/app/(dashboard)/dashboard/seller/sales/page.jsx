"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { PageHeader, badgeCls, Spinner, EmptyState, btnGhost } from "@/app/components/ui/controls";
import { Truck, Eye } from "lucide-react";

export default function SellerSalesPage() {
  const [orders, setOrders] = useState(null);
  const load = () => api("/api/orders/seller/incoming").then((d) => setOrders(d.items || [])).catch(() => setOrders([]));
  useEffect(() => { load(); }, []);

  const ship = async (o) => {
    try { await api(`/api/orders/seller/${o._id}/ship`, { method: "PATCH", body: "{}" }); toast.success("Marked as shipped — buyer notified"); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (!orders) return <Spinner label="Loading your sales…" />;
  return (
    <div>
      <PageHeader title="My Sales" subtitle="Orders placed on your listings. Ship paid (confirmed) orders promptly." />
      {orders.length === 0 ? <EmptyState title="No sales yet" hint="Once a buyer pays for your listing, the order appears here." /> : (
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[680px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide opacity-55 border-b border-neutral-100 dark:border-white/10">
              <th className="px-5 py-3.5">Item</th><th className="px-3 py-3.5">Buyer</th><th className="px-3 py-3.5">Amount</th><th className="px-3 py-3.5">Payment</th><th className="px-3 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Actions</th>
            </tr></thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id} className="border-b border-neutral-100 dark:border-white/5 last:border-0">
                  <td className="px-5 py-3"><div className="flex items-center gap-3">{o.listingImage && <img src={o.listingImage} alt="" referrerPolicy="no-referrer" className="w-14 h-11 rounded-lg object-cover" />}<div><p className="font-bold line-clamp-1 max-w-[200px]">{o.listingTitle}</p><p className="text-xs opacity-55">#{String(o._id).slice(-8).toUpperCase()} · {new Date(o.createdAt).toLocaleDateString()}</p></div></div></td>
                  <td className="px-3 py-3">{o.buyer?.name || o.buyerId}<span className="block text-xs opacity-55">{o.buyer?.email}</span></td>
                  <td className="px-3 py-3 font-bold">${Number(o.amount).toLocaleString()}</td>
                  <td className="px-3 py-3"><span className={badgeCls(o.paymentStatus)}>{o.paymentStatus}</span></td>
                  <td className="px-3 py-3"><span className={badgeCls(o.status)}>{o.status}</span></td>
                  <td className="px-5 py-3"><div className="flex gap-1.5 justify-end">
                    {o.status === "confirmed" && <button onClick={() => ship(o)} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand text-white font-bold text-xs hover:bg-brand-dark"><Truck size={14} /> Ship</button>}
                    <Link href={`/dashboard/seller/sales/${o._id}`} className={`${btnGhost} !py-2 !px-3 !text-xs`}><Eye size={14} /> Details</Link>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
