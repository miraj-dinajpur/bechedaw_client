"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { signUp, authClient, setAuthIndicator, useSession } from "@/app/lib/auth-client";
import { uploadImage, api } from "@/app/lib/api";
import { inputCls, btnPrimary, btnGhost } from "@/app/components/ui/controls";
import { ShoppingBag, Store, ShieldCheck } from "lucide-react";

function Form() {
  const params = useSearchParams();
  const router = useRouter();
  const { data: session } = useSession();
  const redirectedRef = useRef(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState(params.get("mode") === "sell" ? "seller" : "user");
  const [businessName, setBusinessName] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const redirect = params.get("redirect");

  useEffect(() => {
    if (session?.user && !redirectedRef.current) { redirectedRef.current = true; router.replace("/dashboard"); }
  }, [session?.user?.id]); // eslint-disable-line

  const pick = (f) => { setFile(f || null); setPreview(f ? URL.createObjectURL(f) : ""); };

  const submit = async (e) => {
    e.preventDefault();
    if (!/(?=.*[a-z])(?=.*[A-Z]).{6,}/.test(password)) return toast.error("Password needs 6+ characters with one uppercase and one lowercase letter");
    setBusy(true);
    try {
      const { error } = await signUp.email({ email, password, name, role: mode, ...(mode === "seller" ? { businessName } : {}) });
      if (error) throw new Error(error.message);
      setAuthIndicator(true);
      if (file) {
        try {
          const image = await uploadImage(file);
          await api("/api/users/me", { method: "PATCH", body: JSON.stringify({ image }) });
        } catch (err) { toast.error(`Profile image upload failed: ${err.message}`); }
      }
      if (mode === "seller") {
        toast.success("Seller account created! An admin will review and approve it shortly.");
        router.push("/dashboard/seller");
      } else {
        toast.success("Account created. Welcome to Bechedaw!");
        router.push(redirect && redirect.startsWith("/") ? redirect : "/dashboard/user");
      }
      router.refresh();
    } catch (err) { toast.error(err.message || "Sign up failed"); }
    setBusy(false);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white dark:bg-[#12211a] rounded-3xl border border-neutral-200 dark:border-white/10 p-7 shadow-sm">
        <h1 className="font-display text-3xl font-extrabold">Create your account</h1>
        <p className="text-sm opacity-70 mt-1">Buy pre-owned treasures, or sell what you no longer need.</p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <input className={inputCls} required placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
          <input className={inputCls} type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input className={inputCls} type="password" required placeholder="Password (6+, upper + lower case)" value={password} onChange={(e) => setPassword(e.target.value)} />
          <div>
            <p className="text-sm font-semibold mb-2">I want to…</p>
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setMode("user")} className={`rounded-2xl border px-3 py-3 text-sm font-bold inline-flex items-center justify-center gap-2 ${mode === "user" ? "bg-brand text-white border-brand" : "border-neutral-300 dark:border-white/15 hover:border-brand"}`}><ShoppingBag size={16} /> Buy</button>
              <button type="button" onClick={() => setMode("seller")} className={`rounded-2xl border px-3 py-3 text-sm font-bold inline-flex items-center justify-center gap-2 ${mode === "seller" ? "bg-brand text-white border-brand" : "border-neutral-300 dark:border-white/15 hover:border-brand"}`}><Store size={16} /> Sell</button>
            </div>
            {mode === "seller" && (
              <p className="flex gap-1.5 text-xs opacity-65 mt-2"><ShieldCheck size={13} className="shrink-0 mt-0.5 text-brand" /> Seller accounts start as pending — an admin approves you before listing.</p>
            )}
          </div>
          {mode === "seller" && <input className={inputCls} required placeholder="Business / shop name" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />}
          <div>
            <p className="text-sm font-semibold mb-2">Profile image (optional)</p>
            {preview ? (
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={preview} alt="Profile preview" className="w-16 h-16 rounded-full object-cover" />
                <button type="button" onClick={() => pick(null)} className={btnGhost}>Remove</button>
              </div>
            ) : (
              <input className={inputCls} type="file" accept="image/*" onChange={(e) => pick(e.target.files?.[0])} />
            )}
          </div>
          <button disabled={busy} className={`${btnPrimary} w-full !py-3`}>{busy ? "Creating account…" : mode === "seller" ? "Create Seller Account" : "Create Account"}</button>
        </form>
        <button disabled={busy} onClick={async () => { setBusy(true); await authClient.signIn.social({ provider: "google", callbackURL: `${window.location.origin}/dashboard` }); }} className="w-full mt-4 border border-neutral-300 dark:border-white/15 rounded-xl py-2.5 font-semibold text-sm hover:bg-brand/5">Continue with Google</button>
        <p className="text-sm text-center mt-5 opacity-75">Already have an account? <Link href="/login" className="text-brand font-bold">Sign In</Link></p>
      </div>
    </div>
  );
}
export default function Page() {
  return <Suspense fallback={<div className="py-20 text-center font-bold">Loading…</div>}><Form /></Suspense>;
}
