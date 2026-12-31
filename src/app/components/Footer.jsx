"use client";
import Link from "next/link";
import { Logo } from "./Navbar";
import { Mail, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";
export default function Footer() {
  return (
    <footer className="mt-20 bg-brand-dark text-indigo-50">
      <div className="max-w-7xl mx-auto px-4 py-12 grid gap-10 md:grid-cols-4">
        <div>
          <div className="[&_*]:!text-indigo-50"><Logo /></div>
          <p className="text-sm opacity-75 mt-4 leading-relaxed">The trusted community marketplace for pre-owned goods. Verified sellers, moderated listings and secure payments — declutter your home, help your neighbours.</p>
          <div className="flex gap-3 mt-5">
            <a href="#" aria-label="X" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center font-extrabold text-sm">𝕏</a>
            <a href="#" aria-label="Facebook" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center font-bold text-sm">f</a>
            <a href="#" aria-label="Instagram" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>
            </a>
            <a href="#" aria-label="YouTube" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor"><path d="M23 12s0-3.85-.5-5.7a2.9 2.9 0 0 0-2-2C18.6 4 12 4 12 4s-6.6 0-8.5.3a2.9 2.9 0 0 0-2 2C1 8.15 1 12 1 12s0 3.85.5 5.7a2.9 2.9 0 0 0 2 2c1.9.3 8.5.3 8.5.3s6.6 0 8.5-.3a2.9 2.9 0 0 0 2-2c.5-1.85.5-5.7.5-5.7zM9.8 15.5v-7l6 3.5-6 3.5z"/></svg>
            </a>
          </div>
        </div>
        <div>
          <h4 className="font-bold mb-3">Quick Links</h4>
          <ul className="space-y-2 text-sm opacity-85">
            <li><Link href="/" className="hover:underline">Home</Link></li>
            <li><Link href="/browse" className="hover:underline">Browse Listings</Link></li>
            <li><Link href="/categories" className="hover:underline">Categories</Link></li>
            <li><Link href="/become-seller" className="hover:underline">Become a Seller</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-3">Company</h4>
          <ul className="space-y-2 text-sm opacity-85">
            <li><Link href="/about" className="hover:underline">About Us</Link></li>
            <li><Link href="/contact" className="hover:underline">Contact</Link></li>
            <li><Link href="/about" className="hover:underline">Terms &amp; Privacy</Link></li>
          </ul>
          <ul className="space-y-2 text-sm mt-4 opacity-85">
            <li className="flex gap-2 items-center"><Mail size={14} /> hello@bechedaw.com</li>
            <li className="flex gap-2 items-center"><Phone size={14} /> +880 1XXX-XXXXXX</li>
            <li className="flex gap-2 items-center"><MapPin size={14} /> Dhaka, Bangladesh</li>
          </ul>
        </div>
        <div>
          <h4 className="font-bold mb-3">Newsletter</h4>
          <p className="text-sm opacity-75 mb-3">Fresh listings in your area, every Friday. No spam.</p>
          <form onSubmit={(e) => { e.preventDefault(); toast.success("Subscribed! Fresh listings every Friday."); e.target.reset(); }} className="flex gap-2">
            <input type="email" placeholder="Your email" className="flex-1 min-w-0 rounded-xl px-3 py-2.5 text-sm text-indigo-950 bg-white" />
            <button className="px-4 py-2.5 rounded-xl bg-accent text-indigo-950 font-bold text-sm hover:brightness-110">Join</button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/15 py-4 text-center text-xs opacity-70">© {new Date().getFullYear()} Bechedaw.com — Community Buy &amp; Sell Marketplace. All rights reserved.</div>
    </footer>
  );
}
