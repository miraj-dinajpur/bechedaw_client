"use client";
import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/app/lib/api";
import ListingCard, { ListingSkeleton } from "@/app/components/ListingCard";
import { EmptyState, btnGhost, inputCls } from "@/app/components/ui/controls";
import { Search, ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";

function BrowseInner() {
  const params = useSearchParams();
  const router = useRouter();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [form, setForm] = useState({
    search: params.get("search") || "",
    categoryId: params.get("categoryId") || "",
    condition: params.get("condition") || "",
    location: params.get("location") || "",
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    sort: params.get("sort") || "newest",
  });
  const page = Math.max(1, parseInt(params.get("page") || "1"));

  useEffect(() => {
    api("/api/categories", { public: true }).then((d) => setCategories(d.items || [])).catch(() => {});
    api("/api/listings/locations", { public: true }).then((d) => setLocations(d.locations || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(form)) if (v) q.set(k, v);
    q.set("page", String(page));
    q.set("limit", "12");
    api(`/api/listings?${q.toString()}`, { public: true })
      .then((d) => { setItems(d.items || []); setTotalPages(d.totalPages || 1); setTotal(d.total || 0); })
      .catch(() => { setItems([]); setTotal(0); })
      .finally(() => setLoading(false));
  }, [form, page]); // eslint-disable-line

  const apply = (patch) => {
    const next = { ...form, ...patch };
    setForm(next);
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) q.set(k, v);
    router.replace(`/browse?${q.toString()}`, { scroll: false });
  };
  const goPage = (p) => {
    const q = new URLSearchParams(params.toString());
    q.set("page", String(p));
    router.push(`/browse?${q.toString()}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold">Browse Listings</h1>
      <p className="opacity-65 mt-1 text-sm">{total} approved listing{total !== 1 ? "s" : ""} from verified community sellers.</p>

      <form onSubmit={(e) => e.preventDefault()} className="mt-7 rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
        <p className="flex items-center gap-2 font-bold text-sm mb-3"><SlidersHorizontal size={16} className="text-brand" /> Search &amp; filters</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative lg:col-span-2">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
            <input value={form.search} onChange={(e) => apply({ search: e.target.value })} placeholder="Search title or description…" className={`${inputCls} pl-10`} />
          </div>
          <select value={form.categoryId} onChange={(e) => apply({ categoryId: e.target.value })} className={inputCls}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select value={form.condition} onChange={(e) => apply({ condition: e.target.value })} className={inputCls}>
            <option value="">All conditions</option>
            <option value="new">Brand New</option><option value="like-new">Like New</option><option value="used">Used</option><option value="refurbished">Refurbished</option>
          </select>
          <select value={form.location} onChange={(e) => apply({ location: e.target.value })} className={inputCls}>
            <option value="">All locations</option>
            {locations.map((l) => <option key={l} value={l}>{l}</option>)}
          </select>
          <input value={form.minPrice} onChange={(e) => apply({ minPrice: e.target.value })} type="number" min="0" placeholder="Min price ($)" className={inputCls} />
          <input value={form.maxPrice} onChange={(e) => apply({ maxPrice: e.target.value })} type="number" min="0" placeholder="Max price ($)" className={inputCls} />
          <select value={form.sort} onChange={(e) => apply({ sort: e.target.value })} className={inputCls}>
            <option value="newest">Sort: Newest first</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="popular">Most Popular (views)</option>
          </select>
        </div>
        <button type="button" onClick={() => apply({ search: "", categoryId: "", condition: "", location: "", minPrice: "", maxPrice: "", sort: "newest" })} className={`${btnGhost} mt-4 !py-2 text-xs`}>Clear all filters</button>
      </form>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mt-8">{Array.from({ length: 8 }).map((_, i) => <ListingSkeleton key={i} />)}</div>
      ) : items.length ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 mt-8">
          {items.map((item) => <ListingCard key={item._id} item={item} />)}
        </div>
      ) : (
        <div className="mt-8"><EmptyState title="No listings match" hint="Try a different search word, wider price range or another category." /></div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          <button disabled={page <= 1} onClick={() => goPage(page - 1)} className="w-10 h-10 rounded-xl border border-neutral-300 dark:border-white/15 flex items-center justify-center disabled:opacity-40 hover:border-brand"><ChevronLeft size={17} /></button>
          {Array.from({ length: totalPages }).slice(0, 10).map((_, i) => (
            <button key={i} onClick={() => goPage(i + 1)} className={`w-10 h-10 rounded-xl font-bold text-sm ${page === i + 1 ? "bg-brand text-white" : "border border-neutral-300 dark:border-white/15 hover:border-brand"}`}>{i + 1}</button>
          ))}
          <button disabled={page >= totalPages} onClick={() => goPage(page + 1)} className="w-10 h-10 rounded-xl border border-neutral-300 dark:border-white/15 flex items-center justify-center disabled:opacity-40 hover:border-brand"><ChevronRight size={17} /></button>
          <span className="text-sm opacity-60 ml-2">Page {page} of {totalPages}</span>
        </div>
      )}
    </div>
  );
}

export default function BrowsePage() {
  return <Suspense fallback={<div className="max-w-7xl mx-auto px-4 py-16"><ListingSkeleton /></div>}><BrowseInner /></Suspense>;
}
