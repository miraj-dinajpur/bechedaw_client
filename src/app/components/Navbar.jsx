"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { signOut, useSession } from "@/app/lib/auth-client";
import { clearJwt } from "@/app/lib/api";
import { useTheme } from "./ThemeProvider";
import { Menu, X, Search, ChevronDown, LayoutDashboard, Package, ShoppingBag, Settings, LogOut, Sun, Moon, Tag } from "lucide-react";
import { toast } from "sonner";

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 shrink-0">
      <span className="w-9 h-9 rounded-xl bg-brand text-white flex items-center justify-center font-extrabold text-lg shadow-sm"><Tag size={19} /></span>
      <span className="font-display font-extrabold text-lg leading-none">Bechedaw<span className="text-brand">.com</span>
        <span className="block text-[10px] font-semibold tracking-wide opacity-60">BUY · SELL · COMMUNITY</span>
      </span>
    </Link>
  );
}
const dashFor = (role) => role === "admin" ? "/dashboard/admin" : role === "seller" ? "/dashboard/seller" : "/dashboard/user";
export default function Navbar() {
  const { data: session } = useSession();
  const user = session?.user;
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const [q, setQ] = useState("");
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => { setOpen(false); setDrop(false); }, [pathname]);
  const links = [["Home", "/"], ["Browse Listings", "/browse"], ["Categories", "/categories"], ["About Us", "/about"], ["Contact", "/contact"]];
  const submitSearch = (e) => { e.preventDefault(); router.push(q.trim() ? `/browse?search=${encodeURIComponent(q.trim())}` : "/browse"); setOpen(false); };
  const logout = async () => { clearJwt(); await signOut(); toast.success("Logged out"); router.push("/login"); };
  return (
    <header className="sticky top-0 z-40 bg-paper/90 dark:bg-[#0b1020]/90 backdrop-blur border-b border-neutral-200 dark:border-white/10">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
        <Logo />
        <nav className="hidden lg:flex items-center gap-1 ml-2">
          {links.map(([label, href]) => (
            <Link key={href} href={href} className={`px-3 py-2 rounded-lg text-sm font-semibold hover:text-brand ${pathname === href ? "text-brand" : "opacity-80"}`}>{label}</Link>
          ))}
        </nav>
        <form onSubmit={submitSearch} className="hidden md:flex flex-1 max-w-sm ml-auto relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full rounded-full border border-neutral-300 dark:border-white/15 bg-white dark:bg-white/5 pl-9 pr-4 py-2 text-sm" />
        </form>
        <div className="ml-auto md:ml-0 flex items-center gap-2">
          <button onClick={toggle} aria-label="Toggle theme" className="w-9 h-9 rounded-full border border-neutral-300 dark:border-white/15 flex items-center justify-center hover:text-brand">{theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}</button>
          {!user ? <>
            <Link href="/login" className="hidden sm:inline-flex px-4 py-2 rounded-xl border border-neutral-300 dark:border-white/15 text-sm font-bold hover:border-brand hover:text-brand">Login</Link>
            <Link href="/signup" className="px-4 py-2 rounded-xl bg-brand hover:bg-brand-dark text-white text-sm font-bold">Register</Link>
          </> : (
            <div className="relative">
              <button onClick={() => setDrop(!drop)} className="flex items-center gap-2 rounded-full border border-neutral-300 dark:border-white/15 pl-1 pr-2 py-1">
                {user.image ? <img src={user.image} alt="" referrerPolicy="no-referrer" className="w-8 h-8 rounded-full object-cover" /> : <span className="w-8 h-8 rounded-full bg-brand text-white flex items-center justify-center text-sm font-bold">{(user.name || "U")[0].toUpperCase()}</span>}
                <ChevronDown size={15} className="opacity-60" />
              </button>
              {drop && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white dark:bg-[#1a1433] border border-neutral-200 dark:border-white/10 shadow-xl p-2 text-sm z-50">
                  <div className="px-3 py-2 border-b border-neutral-100 dark:border-white/10 mb-1">
                    <p className="font-bold truncate">{user.name}</p>
                    <p className="text-xs opacity-60 truncate">{user.email}</p>
                    <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wide bg-brand/10 text-brand-dark dark:text-indigo-300 px-2 py-0.5 rounded-full">{user.role}{user.role === "seller" ? ` · ${user.sellerStatus}` : ""}</span>
                  </div>
                  <Link href={dashFor(user.role)} className="flex gap-2 items-center px-3 py-2 rounded-lg hover:bg-brand/10"><LayoutDashboard size={16} /> Dashboard</Link>
                  {user.role === "seller" && <Link href="/dashboard/seller/listings" className="flex gap-2 items-center px-3 py-2 rounded-lg hover:bg-brand/10"><Package size={16} /> My Listings</Link>}
                  {user.role !== "admin" && <Link href={user.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders"} className="flex gap-2 items-center px-3 py-2 rounded-lg hover:bg-brand/10"><ShoppingBag size={16} /> My Orders</Link>}
                  <Link href={dashFor(user.role) + "/profile"} className="flex gap-2 items-center px-3 py-2 rounded-lg hover:bg-brand/10"><Settings size={16} /> Profile Settings</Link>
                  <button onClick={logout} className="w-full flex gap-2 items-center px-3 py-2 rounded-lg hover:bg-red-50 hover:text-red-600 text-left"><LogOut size={16} /> Logout</button>
                </div>
              )}
            </div>
          )}
          <button className="lg:hidden w-9 h-9 flex items-center justify-center" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-neutral-200 dark:border-white/10 px-4 py-3 space-y-1 bg-paper dark:bg-[#0b1020]">
          <form onSubmit={submitSearch} className="relative mb-2 md:hidden">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…" className="w-full rounded-full border border-neutral-300 dark:border-white/15 bg-white dark:bg-white/5 pl-9 pr-4 py-2 text-sm" />
          </form>
          {links.map(([label, href]) => <Link key={href} href={href} className="block px-3 py-2.5 rounded-lg font-semibold hover:bg-brand/10">{label}</Link>)}
          {!user && <div className="flex gap-2 pt-2"><Link href="/login" className="flex-1 text-center px-4 py-2.5 rounded-xl border border-neutral-300 font-bold">Login</Link><Link href="/signup" className="flex-1 text-center px-4 py-2.5 rounded-xl bg-brand text-white font-bold">Register</Link></div>}
        </div>
      )}
    </header>
  );
}
