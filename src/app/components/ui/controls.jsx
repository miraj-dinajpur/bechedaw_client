"use client";
export const inputCls = "w-full rounded-xl border border-neutral-300 bg-white dark:bg-white/5 dark:border-white/15 px-3.5 py-2.5 text-sm placeholder:opacity-50";
export const btnPrimary = "bg-brand hover:bg-brand-dark text-white font-bold px-5 py-2.5 rounded-xl text-sm disabled:opacity-50 inline-flex items-center justify-center gap-2 transition-colors shadow-sm";
export const btnGhost = "border border-neutral-300 hover:border-brand hover:text-brand dark:border-white/20 font-bold px-5 py-2.5 rounded-xl text-sm disabled:opacity-50 inline-flex items-center justify-center gap-2 transition-colors bg-white/60 dark:bg-transparent";
export const btnDanger = "bg-red-600 hover:bg-red-700 text-white font-bold px-4 py-2 rounded-xl text-sm disabled:opacity-50 inline-flex items-center justify-center gap-2";
export const badgeCls = (s) => ({
  pending: "bg-accent/20 text-amber-800 dark:text-amber-300",
  approved: "bg-brand/15 text-brand-dark dark:text-indigo-300",
  active: "bg-brand/15 text-brand-dark dark:text-indigo-300",
  confirmed: "bg-brand/15 text-brand-dark dark:text-indigo-300",
  shipped: "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300",
  delivered: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300",
  paid: "bg-brand/15 text-brand-dark dark:text-indigo-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  cancelled: "bg-neutral-200 text-neutral-600 dark:bg-white/10 dark:text-neutral-300",
  failed: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  refunded: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  unpaid: "bg-neutral-200 text-neutral-600 dark:bg-white/10 dark:text-neutral-300",
  sold: "bg-neutral-800 text-white dark:bg-white dark:text-neutral-900",
}[(s||"").toLowerCase()] || "bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300") + " px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wide inline-flex";

export function Spinner({ label = "Loading…" }) {
  return <div className="flex items-center justify-center gap-3 py-14"><span className="w-6 h-6 border-[3px] border-brand/25 border-t-brand rounded-full animate-spin" /><span className="font-bold text-sm opacity-70">{label}</span></div>;
}
export function EmptyState({ title, hint, action }) {
  return <div className="text-center py-16 px-4 rounded-3xl border-2 border-dashed border-brand/30 bg-white/50 dark:bg-white/5"><h3 className="font-display text-2xl font-extrabold">{title}</h3><p className="opacity-70 mt-2 text-sm">{hint}</p>{action && <div className="mt-5">{action}</div>}</div>;
}
export function StatCard({ label, value, sub }) {
  return <div className="rounded-2xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-5 shadow-sm"><p className="text-[11px] uppercase tracking-[0.14em] opacity-60 font-bold">{label}</p><p className="font-display text-3xl font-extrabold mt-1.5">{value}</p>{sub && <p className="text-xs opacity-60 mt-1">{sub}</p>}</div>;
}
export function PageHeader({ title, subtitle, action }) {
  return <div className="flex flex-wrap items-end justify-between gap-3 mb-6"><div><h1 className="font-display text-3xl font-extrabold">{title}</h1>{subtitle && <p className="opacity-70 mt-1 text-sm">{subtitle}</p>}</div>{action}</div>;
}
