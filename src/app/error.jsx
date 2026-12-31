"use client";
import Link from "next/link";
import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import { btnPrimary, btnGhost } from "@/app/components/ui/controls";

export default function ErrorPage({ error, reset }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <AlertTriangle size={52} className="mx-auto text-amber-500" />
      <h1 className="font-display text-3xl font-extrabold mt-5">Something went wrong</h1>
      <p className="opacity-65 text-sm mt-2">An unexpected error occurred. Your account and orders are safe — you can retry, or head back home.</p>
      <div className="flex gap-3 justify-center mt-7">
        <button onClick={() => reset()} className={btnPrimary}>Try Again</button>
        <Link href="/" className={btnGhost}>Go Home</Link>
      </div>
    </div>
  );
}
