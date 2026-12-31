"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { PageHeader, Spinner, EmptyState, badgeCls, inputCls } from "@/app/components/ui/controls";
import { CONDITION_LABEL } from "@/app/components/ListingCard";
import { Check, X, Star, Trash2, Search } from "lucide-react";

export default function AdminListingsPage() {
  const [items, setItems] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const load = useCallback(async () => {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (status) q.set("status", status);
    try { const d = await api(`/api/admin/listings?${q.toString()}`); setItems(d.items || []); } catch { setItems([]); }
  }, [search, status]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const setStatusAction = async (it, patch, msg) => {
    try { await api(`/api/admin/listings/${it._id}/status`, { method: "PATCH", body: JSON.stringify(patch) }); toast.success(msg); load(); }
    catch (e) { toast.error(e.message); }
  };
  const remove = async (it) => {
    if (!confirm(`Remove "${it.title}" from the marketplace?`)) return;
    try { await api(`/api/admin/listings/${it._id}`, { method: "DELETE" }); toast.success("Listing removed"); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (!items) return <Spinner />;
  return (
    <div>
      <PageHeader title="Manage Listings" subtitle="Approve pending listings, feature favourites, remove anything inappropriate." />
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search listings…" className={`${inputCls} pl-10 bg-white dark:bg-white/5`} /></div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={`${inputCls} !w-auto bg-white dark:bg-white/5`}>
          <option value="">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="sold">Sold</option><option value="active">Active</option>
        </select>
      </div>
      {items.length === 0 ? <EmptyState title="No listings found" hint="Try another filter." /> : (
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[760px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide opacity-55 border-b border-neutral-100 dark:border-white/10"><th className="px-5 py-3.5">Listing</th><th className="px-3 py-3.5">Price</th><th className="px-3 py-3.5">Condition</th><th className="px-3 py-3.5">Views</th><th className="px-3 py-3.5">Status</th><th className="px-5 py-3.5 text-right">Actions</th></tr></thead>
            <tbody>
              {items.map((it) => (
                <tr key={it._id} className="border-b border-neutral-100 dark:border-white/5 last:border-0">
                  <td className="px-5 py-3"><div className="flex items-center gap-3">{it.images?.[0] && <img src={it.images[0]} alt="" referrerPolicy="no-referrer" className="w-14 h-11 rounded-lg object-cover" />}<div><Link href={`/listings/${it._id}`} className="font-bold hover:text-brand line-clamp-1 max-w-[220px] block">{it.title}</Link><p className="text-xs opacity-55">{it.categoryName} · {it.location}</p></div></div></td>
                  <td className="px-3 py-3 font-bold">${Number(it.price).toLocaleString()}</td>
                  <td className="px-3 py-3">{CONDITION_LABEL[it.condition] || it.condition}</td>
                  <td className="px-3 py-3">{it.views || 0}</td>
                  <td className="px-3 py-3"><span className={badgeCls(it.status)}>{it.status}</span>{it.isFeatured && <span className="ml-1.5 text-accent"><Star size={13} fill="currentColor" className="inline" /></span>}</td>
                  <td className="px-5 py-3"><div className="flex gap-1.5 justify-end flex-wrap">
                    {it.status === "pending" && <>
                      <button onClick={() => setStatusAction(it, { status: "approved" }, "Listing approved")} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-brand text-white font-bold text-xs"><Check size={13} /> Approve</button>
                      <button onClick={() => setStatusAction(it, { status: "rejected" }, "Listing rejected")} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 font-bold text-xs"><X size={13} /> Reject</button>
                    </>}
                    {["approved", "active"].includes(it.status) && <button onClick={() => setStatusAction(it, { isFeatured: !it.isFeatured }, it.isFeatured ? "Removed from featured" : "Featured on homepage")} className={`inline-flex items-center gap-1 px-3 py-2 rounded-lg font-bold text-xs ${it.isFeatured ? "bg-accent text-indigo-950" : "bg-accent/20 text-amber-700 dark:text-amber-300"}`}><Star size={13} /> {it.isFeatured ? "Unfeature" : "Feature"}</button>}
                    <button onClick={() => remove(it)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-red-200 text-red-600 font-bold text-xs hover:bg-red-50"><Trash2 size={13} /> Remove</button>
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
