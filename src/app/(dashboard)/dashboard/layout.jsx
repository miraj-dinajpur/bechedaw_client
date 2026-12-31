"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/app/lib/auth-client";
import { api } from "@/app/lib/api";
import { badgeCls, Spinner } from "@/app/components/ui/controls";
import {
  LayoutDashboard, ShoppingBag, Star, Store, UserRound, Heart, Package, PlusCircle,
  CreditCard, TrendingUp, Users, Tags, ClipboardList, Banknote, MessageSquareQuote, Bell, Clock3,
} from "lucide-react";

const NAV = {
  user: [
    ["Overview", "/dashboard/user", LayoutDashboard],
    ["My Orders", "/dashboard/user/orders", ShoppingBag],
    ["My Wishlist", "/dashboard/user/wishlist", Heart],
    ["My Reviews", "/dashboard/user/reviews", Star],
    ["Become a Seller", "/dashboard/user/become-seller", Store],
    ["Profile Settings", "/dashboard/user/profile", UserRound],
  ],
  seller: [
    ["Overview", "/dashboard/seller", LayoutDashboard],
    ["My Listings", "/dashboard/seller/listings", Package],
    ["Create Listing", "/dashboard/seller/listings/create", PlusCircle],
    ["My Sales", "/dashboard/seller/sales", TrendingUp],
    ["My Purchases", "/dashboard/seller/purchases", ShoppingBag],
    ["Profile Settings", "/dashboard/seller/profile", UserRound],
  ],
  admin: [
    ["Overview", "/dashboard/admin", LayoutDashboard],
    ["Manage Users", "/dashboard/admin/users", Users],
    ["Manage Sellers", "/dashboard/admin/sellers", Store],
    ["Manage Listings", "/dashboard/admin/listings", Package],
    ["Categories", "/dashboard/admin/categories", Tags],
    ["Orders", "/dashboard/admin/orders", ClipboardList],
    ["Transactions", "/dashboard/admin/transactions", Banknote],
    ["Reviews", "/dashboard/admin/reviews", MessageSquareQuote],
    ["Profile Settings", "/dashboard/admin/profile", UserRound],
  ],
};

export default function DashboardLayout({ children }) {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const pathname = usePathname();
  const router = useRouter();
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), 7000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (timedOut && !user) window.location.replace("/login");
  }, [timedOut, user]); // eslint-disable-line
  const [me, setMe] = useState(null);
  const [notifs, setNotifs] = useState([]);
  const [showNotifs, setShowNotifs] = useState(false);

  useEffect(() => {
    if (!user) return;
    api("/api/users/me").then((d) => setMe(d.user)).catch(() => {});
    api("/api/users/notifications").then((d) => setNotifs(d.items || [])).catch(() => {});
  }, [user?._id]); // eslint-disable-line

  useEffect(() => { setShowNotifs(false); }, [pathname]);

  if (!user) return <Spinner label={timedOut ? "Session expired — redirecting to login…" : "Loading your dashboard…"} />;
  const role = me?.role || user.role;
  const nav = NAV[role] || NAV.user;
  const unread = notifs.filter((n) => !n.isRead).length;
  const markRead = async () => {
    await api("/api/users/notifications/read", { method: "PATCH", body: "{}" }).catch(() => {});
    setNotifs((ns) => ns.map((n) => ({ ...n, isRead: true })));
  };

  // Pending/rejected sellers see a status screen instead of the seller dashboard
  if (role === "seller" && me && me.sellerStatus !== "approved" && pathname.startsWith("/dashboard/seller")) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <span className="mx-auto w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-600 flex items-center justify-center"><Clock3 size={30} /></span>
        <h1 className="font-display text-3xl font-extrabold mt-6">Seller application {me.sellerStatus}</h1>
        <p className="opacity-65 text-sm mt-3 leading-relaxed max-w-md mx-auto">
          {me.sellerStatus === "pending"
            ? "Your seller application is waiting for admin review. Once approved, your seller dashboard unlocks automatically."
            : "Your seller application was rejected. You can still buy as usual, and you may submit a new application with more detail."}
        </p>
        <div className="mt-3"><span className={badgeCls(me.sellerStatus)}>{me.sellerStatus}</span></div>
        <div className="flex gap-3 justify-center mt-7 flex-wrap">
          <Link href="/dashboard/user/become-seller" className="px-5 py-2.5 rounded-xl bg-brand text-white font-bold text-sm">View application</Link>
          <Link href="/browse" className="px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-white/15 font-bold text-sm">Browse listings</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 grid lg:grid-cols-[240px_1fr] gap-6 items-start">
      <aside className="rounded-3xl bg-white dark:bg-white/5 border border-neutral-200 dark:border-white/10 p-4 lg:sticky lg:top-24 shadow-sm">
        <div className="flex items-center gap-3 px-2 pb-4 border-b border-neutral-100 dark:border-white/10">
          {me?.image || user.image ? <img src={me?.image || user.image} alt="" referrerPolicy="no-referrer" className="w-11 h-11 rounded-full object-cover" /> : <span className="w-11 h-11 rounded-full bg-brand text-white flex items-center justify-center font-bold">{(user.name || "U")[0].toUpperCase()}</span>}
          <div className="min-w-0">
            <p className="font-bold text-sm truncate">{me?.name || user.name}</p>
            <span className="text-[10px] font-extrabold uppercase tracking-wide bg-brand/10 text-brand-dark dark:text-indigo-300 px-2 py-0.5 rounded-full">{role}{role === "seller" ? ` · ${me?.sellerStatus || user.sellerStatus}` : ""}</span>
          </div>
          <div className="relative ml-auto">
            <button onClick={() => { setShowNotifs(!showNotifs); if (!showNotifs) markRead(); }} className="w-9 h-9 rounded-full border border-neutral-200 dark:border-white/15 flex items-center justify-center hover:border-brand" aria-label="Notifications">
              <Bell size={16} />
              {unread > 0 && <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{unread}</span>}
            </button>
            {showNotifs && (
              <div className="absolute right-0 mt-2 w-80 max-w-[80vw] rounded-2xl bg-white dark:bg-[#1a1433] border border-neutral-200 dark:border-white/10 shadow-xl p-3 z-50 text-left">
                <p className="font-bold text-sm px-1 pb-2">Notifications</p>
                {notifs.length ? notifs.slice(0, 8).map((n) => (
                  <div key={n._id} className="px-2 py-2 rounded-lg hover:bg-brand/5">
                    <p className="text-sm font-bold">{n.title}</p>
                    <p className="text-xs opacity-65">{n.message}</p>
                  </div>
                )) : <p className="text-sm opacity-55 px-2 py-3">No notifications yet.</p>}
              </div>
            )}
          </div>
        </div>
        <nav className="flex lg:flex-col gap-1 mt-3 overflow-x-auto pb-1 lg:pb-0">
          {nav.map(([label, href, Icon]) => {
            const active = href === "/dashboard/user" || href === "/dashboard/seller" || href === "/dashboard/admin"
              ? pathname === href : pathname.startsWith(href);
            return (
              <Link key={href} href={href} className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${active ? "bg-brand text-white shadow-sm" : "opacity-75 hover:bg-brand/10 hover:opacity-100"}`}>
                <Icon size={16} /> {label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <section className="min-w-0">{children}</section>
    </div>
  );
}
