import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { btnPrimary } from "@/app/components/ui/controls";

export default function UnauthorizedPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <span className="mx-auto w-16 h-16 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 flex items-center justify-center"><ShieldAlert size={30} /></span>
      <h1 className="font-display text-4xl font-extrabold mt-6">Access denied</h1>
      <p className="opacity-65 mt-3 text-sm leading-relaxed">This page is for a different role. If you think this is a mistake, sign in with the correct account or head back home.</p>
      <div className="flex gap-3 justify-center mt-7">
        <Link href="/" className={btnPrimary}>Go Home</Link>
        <Link href="/login" className="px-5 py-2.5 rounded-xl border border-neutral-300 dark:border-white/15 font-bold text-sm">Sign In</Link>
      </div>
    </div>
  );
}
