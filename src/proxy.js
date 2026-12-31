import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth, ensureMongoConnected } from "./app/lib/auth";

const ROLE_HOME = { admin: "/dashboard/admin", seller: "/dashboard/seller", user: "/dashboard/user" };

export async function proxy(request) {
  await ensureMongoConnected();
  let session = null;
  try { session = await auth.api.getSession({ headers: await headers() }); } catch { session = null; }
  const user = session?.user;
  const pathname = request.nextUrl.pathname;
  if (user && (pathname === "/login" || pathname === "/signup")) {
    return NextResponse.redirect(new URL(ROLE_HOME[user.role] || "/dashboard/user", request.url));
  }
  if (!user) {
    if (pathname === "/login" || pathname === "/signup") return NextResponse.next();
    return NextResponse.redirect(new URL("/login", request.url));
  }
  const need = pathname.startsWith("/dashboard/admin") ? "admin"
    : pathname.startsWith("/dashboard/seller") ? "seller"
    : pathname.startsWith("/dashboard/user") ? "user" : null;
  if (need && user.role !== need) return NextResponse.redirect(new URL(ROLE_HOME[user.role] || "/login", request.url));
  if (pathname === "/become-seller" && user.role === "seller") return NextResponse.redirect(new URL("/dashboard/seller", request.url));
  if (pathname === "/become-seller" && user.role === "admin") return NextResponse.redirect(new URL("/dashboard/admin", request.url));
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/payment-success", "/payment-cancel", "/login", "/signup", "/become-seller"],
};
