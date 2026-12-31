"use client";
import { use } from "react";
import OrderDetailsView from "@/app/components/OrderDetailsView";

export default function SellerPurchaseDetailPage({ params }) {
  const { id } = use(params);
  return <OrderDetailsView orderId={id} backHref="/dashboard/seller/purchases" backLabel="Back to My Purchases" />;
}
