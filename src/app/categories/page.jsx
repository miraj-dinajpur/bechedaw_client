"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/app/lib/api";
import { ArrowRight } from "lucide-react";
import { Spinner, EmptyState } from "@/app/components/ui/controls";

export default function CategoriesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/api/categories", { public: true }).then((d) => setItems(d.items || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);
  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      <h1 className="font-display text-4xl font-extrabold">Categories</h1>
      <p className="opacity-65 mt-2 text-sm max-w-xl">Explore the community marketplace by category — from electronics and furniture to books and vehicles.</p>
      {loading ? <Spinner /> : items.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-9">
          {items.map((c) => (
            <Link key={c._id} href={`/browse?categoryId=${c._id}`} className="card-soft rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 overflow-hidden h-full flex flex-col">
              {c.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={c.image} alt={c.name} referrerPolicy="no-referrer" className="zoomable h-36 w-full object-cover" />
              ) : (
                <div className="h-36 bg-gradient-to-br from-brand to-brand-dark text-white flex items-center justify-center font-display text-5xl font-extrabold">{c.name[0]}</div>
              )}
              <div className="p-5">
                <h3 className="font-bold text-lg">{c.name}</h3>
                <p className="text-sm opacity-60 mt-1">{c.description}</p>
                <span className="inline-flex items-center gap-1.5 text-brand font-bold text-sm mt-3">Browse listings <ArrowRight size={15} /></span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState title="No categories yet" hint="Categories will appear here once an admin creates them." />
      )}
    </div>
  );
}
