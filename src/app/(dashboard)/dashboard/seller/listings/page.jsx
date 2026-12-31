"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { PageHeader, badgeCls, Spinner, EmptyState, btnGhost } from "@/app/components/ui/controls";
import { CONDITION_LABEL } from "@/app/components/ListingCard";
import { PlusCircle, Pencil, Trash2, Eye } from "lucide-react";

export default function MyListingsPage() {
  const [items, setItems] = useState(null);
  const load = () => api("/api/listings/seller/mine").then((d) => setItems(d.items || [])).catch(() => setItems([]));
  useEffect(() => { load(); }, []);

  const remove = async (it) => {
    if (!confirm(`Delete "${it.title}"? Past orders keep their records — this only removes the listing.`)) return;
    try { await api(`/api/listings/seller/${it._id}`, { method: "DELETE" }); toast.success("Listing deleted"); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (!items) return <Spinner label="Loading your listings…" />;
  return (
    <div>
      <PageHeader title="My Listings" subtitle="All your products and their moderation status." action={<Link href="/dashboard/seller/listings/create" className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-brand text-white font-bold text-sm"><PlusCircle size={16} /> Create Listing</Link>} />
      {items.length === 0 ? (
        <EmptyState title="No listings yet" hint="Create your first listing — it goes live after admin approval." action={<Link href="/dashboard/seller/listings/create" className="inline-flex px-5 py-2.5 rounded-xl bg-brand text-white font-bold text-sm">Create Listing</Link>} />
      ) : (
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide opacity-55 border-b border-neutral-100 dark:border-white/10">
              <th className="px-5 py-3.5">Listing</th><th className="px-3 py-3.5">Price</th><th className="px-3 py-3.5">Condition</th><th className="px-3 py-3.5">Views</th><th className="px-3 py-3.5">Status</th><th className="px-3 py-3.5">Created</th><th className="px-5 py-3.5 text-right">Actions</th>
            </tr></thead>
            <tbody>
              {items.map((it) => (
                <tr key={it._id} className="border-b border-neutral-100 dark:border-white/5 last:border-0">
                  <td className="px-5 py-3"><div className="flex items-center gap-3">{it.images?.[0] && <img src={it.images[0]} alt="" referrerPolicy="no-referrer" className="w-14 h-11 rounded-lg object-cover" />}<div><p className="font-bold line-clamp-1 max-w-[220px]">{it.title}</p><p className="text-xs opacity-55">{it.categoryName} · {it.location} {it.isFeatured ? "· ★ Featured" : ""}</p></div></div></td>
                  <td className="px-3 py-3 font-bold">${Number(it.price).toLocaleString()}</td>
                  <td className="px-3 py-3">{CONDITION_LABEL[it.condition] || it.condition}</td>
                  <td className="px-3 py-3">{it.views || 0}</td>
                  <td className="px-3 py-3"><span className={badgeCls(it.status)}>{it.status}</span></td>
                  <td className="px-3 py-3 opacity-65">{new Date(it.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-3"><div className="flex gap-1.5 justify-end">
                    <Link href={`/listings/${it._id}`} className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-white/15 flex items-center justify-center hover:text-brand hover:border-brand" title="View public page"><Eye size={15} /></Link>
                    <Link href={`/dashboard/seller/listings/${it._id}/edit`} className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-white/15 flex items-center justify-center hover:text-brand hover:border-brand" title="Edit"><Pencil size={15} /></Link>
                    <button onClick={() => remove(it)} className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-white/15 flex items-center justify-center text-red-500 hover:border-red-400" title="Delete"><Trash2 size={15} /></button>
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
