"use client";
import { useEffect, useState } from "react";
import { api } from "@/app/lib/api";
import ListingCard, { ListingSkeleton } from "@/app/components/ListingCard";
import { PageHeader, EmptyState } from "@/app/components/ui/controls";
import Link from "next/link";

export default function WishlistPage() {
  const [items, setItems] = useState(null);
  useEffect(() => { api("/api/users/me/wishlist").then((d) => setItems(d.items || [])).catch(() => setItems([])); }, []);
  return (
    <div>
      <PageHeader title="My Wishlist" subtitle="Listings you saved with the heart icon." />
      {!items ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{Array.from({ length: 3 }).map((_, i) => <ListingSkeleton key={i} />)}</div>
      ) : items.length === 0 ? (
        <EmptyState title="Nothing saved yet" hint="Tap the heart on any listing to keep it here for later." action={<Link href="/browse" className="inline-flex px-5 py-2.5 rounded-xl bg-brand text-white font-bold text-sm">Browse Listings</Link>} />
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{items.map((item) => <ListingCard key={item._id} item={item} />)}</div>
      )}
    </div>
  );
}
