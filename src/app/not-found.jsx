import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-24 text-center">
      <Compass size={54} className="mx-auto text-brand" />
      <h1 className="font-display text-6xl font-extrabold mt-5">404</h1>
      <p className="mt-3 opacity-70 text-sm">This page wandered off. The marketplace is still full of good finds though.</p>
      <Link href="/" className="inline-flex mt-7 px-6 py-3 rounded-xl bg-brand hover:bg-brand-dark text-white font-bold text-sm">Back to Home</Link>
    </div>
  );
}
