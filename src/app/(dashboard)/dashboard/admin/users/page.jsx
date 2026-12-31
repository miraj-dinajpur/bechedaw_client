"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { api } from "@/app/lib/api";
import { PageHeader, Spinner, EmptyState, inputCls } from "@/app/components/ui/controls";
import { Search, Ban, CheckCircle2, Store } from "lucide-react";

export default function AdminUsersPage() {
  const [items, setItems] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  const load = useCallback(async () => {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (role) q.set("role", role);
    try { const d = await api(`/api/admin/users?${q.toString()}`); setItems(d.items || []); } catch { setItems([]); }
  }, [search, role]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const banToggle = async (u) => {
    try { await api(`/api/admin/users/${u._id}/ban`, { method: "PATCH", body: JSON.stringify({ banned: !u.isBanned }) }); toast.success(u.isBanned ? "User unbanned" : "User banned"); load(); }
    catch (e) { toast.error(e.message); }
  };
  const promote = async (u) => {
    if (!confirm(`Promote ${u.name} to an approved seller?`)) return;
    try { await api(`/api/admin/users/${u._id}/promote-seller`, { method: "PATCH", body: "{}" }); toast.success("Promoted to approved seller"); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (!items) return <Spinner />;
  return (
    <div>
      <PageHeader title="Manage Users" subtitle="Search, ban/unban and promote users. Banned users lose API access immediately." />
      <div className="flex flex-wrap gap-3 mb-5">
        <div className="relative flex-1 min-w-[220px]"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email…" className={`${inputCls} pl-10 bg-white dark:bg-white/5`} /></div>
        <select value={role} onChange={(e) => setRole(e.target.value)} className={`${inputCls} !w-auto bg-white dark:bg-white/5`}>
          <option value="">All roles</option><option value="user">Buyers</option><option value="seller">Sellers</option><option value="admin">Admins</option>
        </select>
      </div>
      {items.length === 0 ? <EmptyState title="No users found" hint="Try another search term." /> : (
        <div className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[680px]">
            <thead><tr className="text-left text-xs uppercase tracking-wide opacity-55 border-b border-neutral-100 dark:border-white/10"><th className="px-5 py-3.5">User</th><th className="px-3 py-3.5">Role</th><th className="px-3 py-3.5">Status</th><th className="px-3 py-3.5">Joined</th><th className="px-5 py-3.5 text-right">Actions</th></tr></thead>
            <tbody>
              {items.map((u) => (
                <tr key={u._id} className="border-b border-neutral-100 dark:border-white/5 last:border-0">
                  <td className="px-5 py-3"><div className="flex items-center gap-3">{u.image ? <img src={u.image} alt="" referrerPolicy="no-referrer" className="w-9 h-9 rounded-full object-cover" /> : <span className="w-9 h-9 rounded-full bg-brand/15 text-brand-dark dark:text-indigo-300 flex items-center justify-center font-bold">{u.name?.[0]?.toUpperCase()}</span>}<div><p className="font-bold">{u.name}</p><p className="text-xs opacity-55">{u.email}</p></div></div></td>
                  <td className="px-3 py-3 capitalize font-semibold">{u.role}{u.role === "seller" ? ` · ${u.sellerStatus}` : ""}</td>
                  <td className="px-3 py-3">{u.isBanned ? <span className="text-red-600 font-bold">Banned</span> : <span className="text-brand font-bold">Active</span>}</td>
                  <td className="px-3 py-3 opacity-65">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
                  <td className="px-5 py-3"><div className="flex gap-1.5 justify-end">
                    {u.role === "user" && <button onClick={() => promote(u)} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-brand/10 text-brand-dark dark:text-indigo-300 font-bold text-xs hover:bg-brand/20"><Store size={13} /> Promote to Seller</button>}
                    <button onClick={() => banToggle(u)} className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-bold text-xs ${u.isBanned ? "bg-brand text-white" : "bg-red-50 dark:bg-red-900/30 text-red-600"}`}>{u.isBanned ? <><CheckCircle2 size={13} /> Unban</> : <><Ban size={13} /> Ban</>}</button>
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
