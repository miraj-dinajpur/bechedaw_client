"use client";
import { use } from "react";
import OrderDetailsView from "@/app/components/OrderDetailsView";

export default function SellerSaleDetailPage({ params }) {
  const { id } = use(params);
  return <OrderDetailsView orderId={id} backHref="/dashboard/seller/sales" backLabel="Back to My Sales" />;
}
