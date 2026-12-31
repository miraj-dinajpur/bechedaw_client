"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { PageHeader, Spinner, EmptyState, inputCls, btnPrimary, btnGhost } from "@/app/components/ui/controls";
import { Plus, Pencil, Trash2, X, Check } from "lucide-react";

export default function AdminCategoriesPage() {
  const [items, setItems] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", image: "" });
  const [editingId, setEditingId] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try { const c = await api("/api/categories"); setItems(c.items || []); }
    catch { setItems([]); }
  }, []);
  // Admin list: reuse public endpoint but it hides inactive for non-admins; admins see all via same route handler (role check inside)
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      if (editingId) await api(`/api/categories/${editingId}`, { method: "PATCH", body: JSON.stringify(form) });
      else await api("/api/categories", { method: "POST", body: JSON.stringify(form) });
      toast.success(editingId ? "Category updated" : "Category created");
      setForm({ name: "", description: "", image: "" }); setEditingId(null); load();
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  const toggleActive = async (c) => {
    try { await api(`/api/categories/${c._id}`, { method: "PATCH", body: JSON.stringify({ isActive: c.isActive === false }) }); load(); }
    catch (e) { toast.error(e.message); }
  };
  const remove = async (c) => {
    if (!confirm(`Delete category "${c.name}"? This is blocked while listings use it.`)) return;
    try { await api(`/api/categories/${c._id}`, { method: "DELETE" }); toast.success("Category deleted"); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (!items) return <Spinner />;
  return (
    <div>
      <PageHeader title="Manage Categories" subtitle="Full CRUD. Categories with listings cannot be deleted." />
      <div className="grid lg:grid-cols-[340px_1fr] gap-5 items-start">
        <form onSubmit={submit} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm space-y-3">
          <h2 className="font-display font-extrabold">{editingId ? "Edit Category" : "New Category"}</h2>
          <div><label className="text-sm font-bold block mb-1.5">Name *</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} placeholder="e.g. Electronics" /></div>
          <div><label className="text-sm font-bold block mb-1.5">Description</label><textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputCls} /></div>
          <div><label className="text-sm font-bold block mb-1.5">Image URL (optional)</label><input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} className={inputCls} placeholder="https://…" /></div>
          <div className="flex gap-2">
            <button disabled={busy} className={btnPrimary}>{busy ? "Saving…" : editingId ? "Save Changes" : <><Plus size={15} /> Add Category</>}</button>
            {editingId && <button type="button" onClick={() => { setEditingId(null); setForm({ name: "", description: "", image: "" }); }} className={btnGhost}><X size={14} /> Cancel</button>}
          </div>
        </form>
        {items.length === 0 ? <EmptyState title="No categories" hint="Create the first category with the form." /> : (
          <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 shadow-sm overflow-hidden">
            {items.map((c) => (
              <div key={c._id} className="flex items-center gap-3 px-5 py-3.5 border-b border-neutral-100 dark:border-white/10 last:border-0">
                {c.image ? <img src={c.image} alt="" referrerPolicy="no-referrer" className="w-11 h-11 rounded-xl object-cover" /> : <span className="w-11 h-11 rounded-xl bg-brand/12 bg-brand/10 text-brand flex items-center justify-center font-display font-extrabold">{c.name[0]}</span>}
                <div className="min-w-0 flex-1"><p className="font-bold truncate">{c.name} {!c.isActive && <span className="text-xs text-red-500 font-bold">(inactive)</span>}</p><p className="text-xs opacity-55 truncate">{c.description}</p></div>
                <button onClick={() => toggleActive(c)} className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-neutral-200 dark:border-white/15 font-bold text-xs hover:border-brand">{c.isActive === false ? <><Check size={13} /> Activate</> : "Deactivate"}</button>
                <button onClick={() => { setEditingId(c._id); setForm({ name: c.name, description: c.description || "", image: c.image || "" }); }} className="w-9 h-9 rounded-lg border border-neutral-200 dark:border-white/15 flex items-center justify-center hover:text-brand hover:border-brand" title="Edit"><Pencil size={14} /></button>
                <button onClick={() => remove(c)} className="w-9 h-9 rounded-lg border border-red-200 text-red-500 flex items-center justify-center hover:bg-red-50" title="Delete"><Trash2 size={14} /></button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
