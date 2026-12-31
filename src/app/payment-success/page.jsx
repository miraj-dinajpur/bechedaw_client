"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "@/app/lib/api";
import { useSession } from "@/app/lib/auth-client";
import { btnPrimary, btnGhost } from "@/app/components/ui/controls";
import { CheckCircle2, Loader2, AlertTriangle, RotateCcw } from "lucide-react";

function Inner() {
  const params = useSearchParams();
  const { data: session } = useSession();
  const ordersBase = session?.user?.role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders";
  const sessionId = params.get("session_id");
  const [state, setState] = useState("verifying"); // verifying | success | error
  const [message, setMessage] = useState("");
  const [orderId, setOrderId] = useState("");
  const triedRef = useRef(false);

  const verify = async () => {
    if (!sessionId) { setState("error"); setMessage("Missing Stripe session id in the return URL."); return; }
    setState("verifying");
    try {
      const d = await api("/api/payments/checkout-verify", { method: "POST", body: JSON.stringify({ sessionId }) });
      setOrderId(d.orderId || ""); setState("success"); setMessage(d.message || "Payment verified successfully");
    } catch (e) { setState("error"); setMessage(e.message || "Verification failed"); }
  };

  useEffect(() => {
    if (triedRef.current) return; // StrictMode-safe: verify once on mount
    triedRef.current = true;
    verify();
  }, []); // eslint-disable-line

  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center">
      {state === "verifying" && (
        <>
          <Loader2 size={52} className="mx-auto animate-spin text-brand" />
          <h1 className="font-display text-3xl font-extrabold mt-5">Verifying your payment…</h1>
          <p className="opacity-65 text-sm mt-2">Our server is confirming with Stripe before marking your order paid. Please don&apos;t close this tab.</p>
        </>
      )}
      {state === "success" && (
        <>
          <CheckCircle2 size={64} className="mx-auto text-brand" />
          <h1 className="font-display text-3xl font-extrabold mt-5">Payment successful!</h1>
          <p className="opacity-70 text-sm mt-2">{message}. The seller has been notified and will ship your item soon.</p>
          <div className="flex gap-3 justify-center mt-7 flex-wrap">
            <Link href={orderId ? `${ordersBase}/${orderId}` : ordersBase} className={btnPrimary}>Track my order</Link>
            <Link href="/browse" className={btnGhost}>Continue shopping</Link>
          </div>
        </>
      )}
      {state === "error" && (
        <>
          <AlertTriangle size={56} className="mx-auto text-amber-500" />
          <h1 className="font-display text-3xl font-extrabold mt-5">We couldn&apos;t verify yet</h1>
          <p className="opacity-70 text-sm mt-2">{message} Your login is safe — nothing was charged incorrectly. If you completed payment, retry verification; it is safe to run more than once.</p>
          <div className="flex gap-3 justify-center mt-7 flex-wrap">
            <button onClick={verify} className={`${btnPrimary}`}><RotateCcw size={16} /> Retry verification</button>
            <Link href={ordersBase} className={btnGhost}>My Orders</Link>
          </div>
        </>
      )}
    </div>
  );
}
export default function PaymentSuccessPage() {
  return <Suspense fallback={<div className="py-24 text-center font-bold">Loading…</div>}><Inner /></Suspense>;
}
