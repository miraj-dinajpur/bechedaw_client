"use client";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { api, uploadImage } from "@/app/lib/api";
import { inputCls, btnPrimary, badgeCls, Spinner } from "@/app/components/ui/controls";
import { Store, FileUp, CheckCircle2, Clock3, XCircle } from "lucide-react";

export default function SellerApplicationForm() {
  const [existing, setExisting] = useState(undefined);
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [docFile, setDocFile] = useState(null);
  const [docUrl, setDocUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api("/api/seller-applications/my").then((d) => setExisting(d.item || null)).catch(() => setExisting(null));
    api("/api/users/me").then((d) => { setBusinessName(d.user?.businessName || ""); setBusinessDescription(d.user?.businessDescription || ""); }).catch(() => {});
  }, []);

  if (existing === undefined) return <Spinner label="Checking your application…" />;

  if (existing) {
    const st = existing.status;
    const Icon = st === "approved" ? CheckCircle2 : st === "rejected" ? XCircle : Clock3;
    const color = st === "approved" ? "text-brand" : st === "rejected" ? "text-red-500" : "text-amber-500";
    return (
      <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-8 text-center shadow-sm">
        <Icon size={44} className={`mx-auto ${color}`} />
        <h2 className="font-display text-2xl font-extrabold mt-4 capitalize">Application {st}</h2>
        <div className="mt-2"><span className={badgeCls(st)}>{st}</span></div>
        <p className="text-sm opacity-65 mt-3 max-w-md mx-auto">
          {st === "approved" && "You are an approved seller — head to your seller dashboard to create listings."}
          {st === "pending" && "An admin is reviewing your application. You'll be notified here and in your dashboard when a decision is made."}
          {st === "rejected" && "Your application was rejected this time. You can submit a fresh application below with more detail."}
        </p>
        <p className="text-sm mt-4"><b>Business:</b> {existing.businessName}</p>
        {st === "rejected" && <button onClick={() => setExisting(null)} className={`${btnPrimary} mt-5`}>Apply again</button>}
        {st === "approved" && <a href="/dashboard/seller" className={`${btnPrimary} mt-5 inline-flex`}>Go to Seller Dashboard</a>}
      </div>
    );
  }

  const onDoc = async (f) => {
    if (!f) return;
    setDocFile(f); setUploading(true);
    try { const url = await uploadImage(f); setDocUrl(url); toast.success("Document uploaded"); }
    catch (e) { toast.error(e.message); }
    setUploading(false);
  };

  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await api("/api/seller-applications", { method: "POST", body: JSON.stringify({ businessName, businessDescription, nidOrDocument: docUrl }) });
      toast.success("Application submitted! Our admin team will review it.");
      const d = await api("/api/seller-applications/my").catch(() => ({}));
      setExisting(d.item || { status: "pending", businessName });
    } catch (err) { toast.error(err.message); }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-6 shadow-sm space-y-4">
      <h2 className="font-display text-xl font-extrabold flex items-center gap-2"><Store className="text-brand" /> Seller Application</h2>
      <div><label className="text-sm font-bold block mb-1.5">Business / shop name *</label><input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} className={inputCls} placeholder="e.g. Rahim's Electronics Corner" /></div>
      <div><label className="text-sm font-bold block mb-1.5">Business description</label><textarea rows={4} value={businessDescription} onChange={(e) => setBusinessDescription(e.target.value)} className={inputCls} placeholder="What do you plan to sell? Condition, delivery areas, experience…" /></div>
      <div>
        <label className="text-sm font-bold block mb-1.5">NID / document (optional but recommended)</label>
        {docUrl ? (
          <div className="flex items-center gap-3"><span className="text-sm font-semibold text-brand inline-flex items-center gap-1.5"><CheckCircle2 size={16} /> Document uploaded</span><button type="button" onClick={() => { setDocUrl(""); setDocFile(null); }} className="text-xs font-bold text-red-500 hover:underline">Remove</button></div>
        ) : (
          <label className="flex items-center gap-2 rounded-xl border border-dashed border-neutral-300 dark:border-white/20 px-4 py-3.5 text-sm cursor-pointer hover:border-brand">
            <FileUp size={17} className="text-brand" /> {uploading ? "Uploading…" : docFile ? docFile.name : "Upload NID or business document"}
            <input type="file" accept="image/*,.pdf" className="hidden" onChange={(e) => onDoc(e.target.files?.[0])} />
          </label>
        )}
      </div>
      <button disabled={busy || uploading} className={`${btnPrimary} w-full !py-3`}>{busy ? "Submitting…" : "Submit Application"}</button>
      <p className="text-xs opacity-55 text-center">An admin reviews every application. Approved sellers can immediately create listings.</p>
    </form>
  );
}
