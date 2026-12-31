"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { api, uploadImage } from "@/app/lib/api";
import { inputCls, btnPrimary, btnGhost, Spinner } from "@/app/components/ui/controls";
import { X, ImagePlus } from "lucide-react";

export default function ListingForm({ listingId }) {
  const router = useRouter();
  const editing = !!listingId;
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({ title: "", description: "", categoryId: "", condition: "used", price: "", location: "" });
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(editing);

  useEffect(() => {
    api("/api/categories", { public: true }).then((d) => setCategories(d.items || [])).catch(() => {});
    if (editing) {
      api(`/api/listings/${listingId}`).then((d) => {
        const it = d.item;
        setForm({ title: it.title, description: it.description, categoryId: it.categoryId, condition: it.condition, price: it.price, location: it.location });
        setImages(it.images || []);
      }).catch((e) => toast.error(e.message)).finally(() => setLoading(false));
    }
  }, [listingId]); // eslint-disable-line

  const addFiles = async (files) => {
    const list = [...files].slice(0, 6 - images.length);
    if (!list.length) return;
    setUploading(true);
    const urls = [];
    for (const f of list) {
      try { urls.push(await uploadImage(f)); } catch (e) { toast.error(`Upload failed: ${e.message}`); }
    }
    setImages((prev) => [...prev, ...urls].slice(0, 6));
    setUploading(false);
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!images.length) return toast.error("Add at least one image");
    if (!form.categoryId) return toast.error("Please select a category");
    setBusy(true);
    try {
      const body = { ...form, price: Number(form.price), images };
      if (editing) {
        await api(`/api/listings/seller/${listingId}`, { method: "PUT", body: JSON.stringify(body) });
        toast.success("Listing updated — sent back for admin re-approval");
      } else {
        await api("/api/listings", { method: "POST", body: JSON.stringify(body) });
        toast.success("Listing submitted! It will go live after admin approval.");
      }
      router.push("/dashboard/seller/listings");
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  if (loading) return <Spinner label="Loading listing…" />;

  return (
    <form onSubmit={submit} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-6 shadow-sm space-y-4 max-w-3xl">
      <div><label className="text-sm font-bold block mb-1.5">Title *</label><input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className={inputCls} placeholder="e.g. iPhone 12 Pro — 256GB, battery 91%" /></div>
      <div><label className="text-sm font-bold block mb-1.5">Description *</label><textarea required rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} placeholder="Condition details, what's included, reason for selling…" /></div>
      <div className="grid sm:grid-cols-2 gap-4">
        <div><label className="text-sm font-bold block mb-1.5">Category *</label>
          <select required value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} className={inputCls}>
            <option value="">Select category</option>
            {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
        <div><label className="text-sm font-bold block mb-1.5">Condition *</label>
          <select value={form.condition} onChange={(e) => setForm({ ...form, condition: e.target.value })} className={inputCls}>
            <option value="new">Brand New</option><option value="like-new">Like New</option><option value="used">Used</option><option value="refurbished">Refurbished</option>
          </select>
        </div>
        <div><label className="text-sm font-bold block mb-1.5">Price ($) *</label><input required type="number" min="1" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className={inputCls} placeholder="e.g. 250" /></div>
        <div><label className="text-sm font-bold block mb-1.5">Location *</label><input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className={inputCls} placeholder="e.g. Dhaka — Mirpur" /></div>
      </div>
      <div>
        <label className="text-sm font-bold block mb-1.5">Images * (up to 6)</label>
        <div className="flex flex-wrap gap-3">
          {images.map((src, i) => (
            <div key={i} className="relative w-28 h-24 rounded-2xl overflow-hidden border border-neutral-200">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
              <button type="button" onClick={() => setImages(images.filter((_, j) => j !== i))} className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/70 text-white flex items-center justify-center" aria-label="Remove image"><X size={13} /></button>
            </div>
          ))}
          {images.length < 6 && (
            <label className="w-28 h-24 rounded-2xl border-2 border-dashed border-neutral-300 dark:border-white/20 flex flex-col items-center justify-center gap-1 text-xs font-bold cursor-pointer hover:border-brand hover:text-brand">
              <ImagePlus size={20} /> {uploading ? "Uploading…" : "Add photo"}
              <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => addFiles([...(e.target.files || [])])} />
            </label>
          )}
        </div>
        <p className="text-xs opacity-55 mt-2">Photos are compressed in your browser, then stored securely. First photo is the cover.</p>
      </div>
      <div className="flex gap-2 pt-1">
        <button disabled={busy || uploading} className={btnPrimary}>{busy ? "Saving…" : editing ? "Save Changes" : "Submit for Approval"}</button>
        <Link href="/dashboard/seller/listings" className={btnGhost}>Cancel</Link>
      </div>
      {!editing && <p className="text-xs opacity-55">New listings start as <b>Pending</b> and appear on the marketplace after admin approval. Editing a live listing sends it back for re-approval.</p>}
    </form>
  );
}
