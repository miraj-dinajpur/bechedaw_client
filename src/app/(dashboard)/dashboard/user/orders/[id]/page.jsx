"use client";
import { use } from "react";
import OrderDetailsView from "@/app/components/OrderDetailsView";

export default function OrderDetailPage({ params }) {
  const { id } = use(params);
  return <OrderDetailsView orderId={id} backHref="/dashboard/user/orders" backLabel="Back to My Orders" />;
}
