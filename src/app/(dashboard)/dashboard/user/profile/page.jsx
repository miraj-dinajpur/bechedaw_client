"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, uploadImage } from "@/app/lib/api";
import { inputCls, btnPrimary, btnGhost, PageHeader, Spinner } from "@/app/components/ui/controls";

export default function ProfilePage({ sellerMode = false }) {
  const [user, setUser] = useState(null);
  const [form, setForm] = useState({ name: "", phone: "", address: "", businessName: "", businessDescription: "" });
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/api/users/me").then((d) => {
      setUser(d.user);
      setForm({ name: d.user.name || "", phone: d.user.phone || "", address: d.user.address || "", businessName: d.user.businessName || "", businessDescription: d.user.businessDescription || "" });
    }).catch(() => {});
  }, []);

  if (!user) return <Spinner label="Loading profile…" />;

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const body = { ...form };
      if (file) body.image = await uploadImage(file);
      const d = await api("/api/users/me", { method: "PATCH", body: JSON.stringify(body) });
      setUser(d.user); setFile(null);
      toast.success("Profile updated");
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  return (
    <div>
      <PageHeader title={sellerMode ? "Seller Profile" : "Profile Settings"} subtitle={`${user.email} · ${user.role}${user.role === "seller" ? ` · ${user.sellerStatus}` : ""}`} />
      <form onSubmit={submit} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-6 shadow-sm space-y-4 max-w-2xl">
        <div className="flex items-center gap-4">
          {user.image ? <img src={user.image} alt="" referrerPolicy="no-referrer" className="w-16 h-16 rounded-full object-cover" /> : <span className="w-16 h-16 rounded-full bg-brand text-white flex items-center justify-center text-xl font-bold">{user.name[0]?.toUpperCase()}</span>}
          <div><label className="text-sm font-bold block mb-1.5">Change profile photo</label><input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className={inputCls} /></div>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="text-sm font-bold block mb-1.5">Full name</label><input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} /></div>
          <div><label className="text-sm font-bold block mb-1.5">Phone</label><input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={inputCls} placeholder="+880…" /></div>
        </div>
        <div><label className="text-sm font-bold block mb-1.5">Address</label><input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className={inputCls} placeholder="City / area" /></div>
        {(sellerMode || user.role === "seller") && <>
          <div><label className="text-sm font-bold block mb-1.5">Business name</label><input value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className={inputCls} /></div>
          <div><label className="text-sm font-bold block mb-1.5">Business description</label><textarea rows={3} value={form.businessDescription} onChange={(e) => setForm({ ...form, businessDescription: e.target.value })} className={inputCls} /></div>
        </>}
        <div className="flex gap-2">
          <button disabled={busy} className={btnPrimary}>{busy ? "Saving…" : "Save Changes"}</button>
          <button type="button" onClick={() => window.location.reload()} className={btnGhost}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
