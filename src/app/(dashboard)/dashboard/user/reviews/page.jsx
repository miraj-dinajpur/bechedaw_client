"use client";
import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
import { PageHeader, Spinner, EmptyState } from "@/app/components/ui/controls";
import { Star } from "lucide-react";

export default function MyReviewsPage() {
  const [items, setItems] = useState(null);
  useEffect(() => { api("/api/reviews/my").then((d) => setItems(d.items || [])).catch(() => setItems([])); }, []);
  if (!items) return <Spinner />;
  return (
    <div>
      <PageHeader title="My Reviews" subtitle="Reviews can only be left once, after an order is delivered." />
      {items.length === 0 ? <EmptyState title="No reviews yet" hint="Delivered purchases can be reviewed from the order details page." /> : (
        <div className="grid md:grid-cols-2 gap-4">
          {items.map((r) => (
            <div key={r._id} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
              <div className="flex items-center gap-1 text-accent">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={16} fill={i < r.rating ? "currentColor" : "none"} className={i < r.rating ? "" : "opacity-30"} />)}<b className="ml-1.5 text-sm">{r.rating}/5</b></div>
              <p className="text-sm opacity-75 mt-2 leading-relaxed">{r.comment || "No comment given."}</p>
              <p className="text-xs opacity-50 mt-3">{new Date(r.createdAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
