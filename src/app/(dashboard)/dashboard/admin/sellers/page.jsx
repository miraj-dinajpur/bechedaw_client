"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { PageHeader, Spinner, EmptyState, badgeCls, btnGhost } from "@/app/components/ui/controls";
import { Check, X, ExternalLink } from "lucide-react";

export default function AdminSellersPage() {
  const [apps, setApps] = useState(null);
  const [sellers, setSellers] = useState([]);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    const [a, s] = await Promise.all([
      api("/api/admin/applications?status=pending").catch(() => ({})),
      api("/api/admin/sellers").catch(() => ({})),
    ]);
    setApps(a.items || []); setSellers(s.items || []);
  }, []);
  useEffect(() => { load(); }, [load]);

  const review = async (app, action) => {
    setBusyId(app._id);
    try { await api(`/api/admin/applications/${app._id}/review`, { method: "PATCH", body: JSON.stringify({ action }) }); toast.success(action === "approve" ? "Seller approved" : "Application rejected"); load(); }
    catch (e) { toast.error(e.message); }
    setBusyId("");
  };

  const banToggle = async (u) => {
    try { await api(`/api/admin/users/${u._id}/ban`, { method: "PATCH", body: JSON.stringify({ banned: !u.isBanned }) }); toast.success(u.isBanned ? "Seller restored" : "Seller suspended"); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (!apps) return <Spinner />;
  return (
    <div>
      <PageHeader title="Manage Sellers" subtitle="Review pending seller applications and oversee approved sellers." />

      <h2 className="font-display text-xl font-extrabold mb-3">Pending Applications ({apps.length})</h2>
      {apps.length === 0 ? <EmptyState title="No pending applications" hint="New seller applications will appear here for review." /> : (
        <div className="space-y-4 mb-10">
          {apps.map((a) => (
            <div key={a._id} className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-display font-extrabold text-lg">{a.businessName}</p>
                  <p className="text-sm opacity-65">{a.applicant?.name} · {a.applicant?.email}</p>
                  <p className="text-sm opacity-65 mt-1">{a.businessDescription || "No description provided."}</p>
                  {a.nidOrDocument && <a href={a.nidOrDocument} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-bold text-brand hover:underline mt-2">View submitted document <ExternalLink size={13} /></a>}
                </div>
                <span className={badgeCls(a.status)}>{a.status}</span>
              </div>
              <div className="flex gap-2 mt-4">
                <button disabled={busyId === a._id} onClick={() => review(a, "approve")} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-brand text-white font-bold text-sm disabled:opacity-50 hover:bg-brand-dark"><Check size={15} /> Approve Seller</button>
                <button disabled={busyId === a._id} onClick={() => review(a, "reject")} className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-red-600 text-white font-bold text-sm disabled:opacity-50 hover:bg-red-700"><X size={15} /> Reject</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="font-display text-xl font-extrabold mb-3">All Seller Accounts ({sellers.length})</h2>
      {sellers.length === 0 ? <EmptyState title="No seller accounts yet" hint="Approved and pending sellers will be listed here." /> : (
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[620px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide opacity-55 border-b border-neutral-100 dark:border-white/10"><th className="px-5 py-3.5">Seller</th><th className="px-3 py-3.5">Business</th><th className="px-3 py-3.5">Status</th><th className="px-3 py-3.5">Account</th><th className="px-5 py-3.5 text-right">Action</th></tr></thead>
            <tbody>
              {sellers.map((u) => (
                <tr key={u._id} className="border-b border-neutral-100 dark:border-white/5 last:border-0">
                  <td className="px-5 py-3"><p className="font-bold">{u.name}</p><p className="text-xs opacity-55">{u.email}</p></td>
                  <td className="px-3 py-3 font-semibold">{u.businessName || "—"}</td>
                  <td className="px-3 py-3"><span className={badgeCls(u.sellerStatus)}>{u.sellerStatus}</span></td>
                  <td className="px-3 py-3">{u.isBanned ? <span className="text-red-600 font-bold">Banned</span> : <span className="text-brand font-bold">Active</span>}</td>
                  <td className="px-5 py-3 text-right flex gap-1.5 justify-end">
                    <button onClick={() => banToggle(u)} className={`px-3.5 py-2 rounded-lg font-bold text-xs ${u.isBanned ? "bg-brand text-white" : "bg-red-50 dark:bg-red-900/30 text-red-600"}`}>{u.isBanned ? "Restore" : "Suspend"}</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
