"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { PageHeader, Spinner, EmptyState } from "@/app/components/ui/controls";
import { Star, Trash2 } from "lucide-react";

export default function AdminReviewsPage() {
  const [items, setItems] = useState(null);
  const load = () => api("/api/admin/reviews").then((d) => setItems(d.items || [])).catch(() => setItems([]));
  useEffect(() => { load(); }, []);
  const remove = async (r) => {
    if (!confirm("Remove this review? Use only for abusive or fraudulent content.")) return;
    try { await api(`/api/admin/reviews/${r._id}`, { method: "DELETE" }); toast.success("Review removed"); load(); }
    catch (e) { toast.error(e.message); }
  };
  if (!items) return <Spinner />;
  return (
    <div>
      <PageHeader title="Manage Reviews" subtitle="Remove abusive or fraudulent reviews." />
      {items.length === 0 ? <EmptyState title="No reviews yet" hint="Buyer reviews for delivered orders will appear here." /> : (
        <div className="grid md:grid-cols-2 gap-4">
          {items.map((r) => (
            <div key={r._id} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
              <div className="flex items-center gap-1 text-accent">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={15} fill={i < r.rating ? "currentColor" : "none"} className={i < r.rating ? "" : "opacity-30"} />)}<b className="ml-1.5 text-sm">{r.rating}/5</b>
                <button onClick={() => remove(r)} className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/30 text-red-600 font-bold text-xs"><Trash2 size={13} /> Remove</button>
              </div>
              <p className="text-sm opacity-75 mt-2 leading-relaxed">{r.comment || "No comment"}</p>
              <p className="text-xs opacity-50 mt-3">Order #{String(r.orderId).slice(-8).toUpperCase()} · {new Date(r.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
