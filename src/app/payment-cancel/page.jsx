"use client";
import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";
import { btnPrimary, btnGhost } from "@/app/components/ui/controls";

function Inner() {
  const params = useSearchParams();
  const orderId = params.get("orderId");
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      <XCircle size={60} className="mx-auto text-red-500" />
      <h1 className="font-display text-3xl font-extrabold mt-5">Checkout cancelled</h1>
      <p className="opacity-70 text-sm mt-2 leading-relaxed">No payment was taken and your account is untouched. Your order is still <b>pending / unpaid</b> — you can reopen it from My Orders, or simply browse more listings.</p>
      <div className="flex gap-3 justify-center mt-7 flex-wrap">
        <Link href={orderId ? `/dashboard/user/orders/${orderId}` : "/dashboard/user/orders"} className={btnPrimary}>View my order</Link>
        <Link href="/browse" className={btnGhost}>Back to browsing</Link>
      </div>
    </div>
  );
}
export default function PaymentCancelPage() {
  return <Suspense fallback={<div className="py-24 text-center font-bold">Loading…</div>}><Inner /></Suspense>;
}
