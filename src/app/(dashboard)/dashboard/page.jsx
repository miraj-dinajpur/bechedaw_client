"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/app/lib/auth-client";
import { Spinner } from "@/app/components/ui/controls";

export default function DashboardIndex() {
  const { data: session } = useSession();
  const router = useRouter();
  useEffect(() => {
    const role = session?.user?.role;
    if (role === "admin") router.replace("/dashboard/admin");
    else if (role === "seller") router.replace("/dashboard/seller");
    else if (role) router.replace("/dashboard/user");
  }, [session?.user?.role]); // eslint-disable-line
  return <Spinner label="Opening your dashboard…" />;
}
