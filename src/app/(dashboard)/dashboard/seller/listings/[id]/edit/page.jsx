"use client";
import { use } from "react";
import ListingForm from "@/app/components/seller/ListingForm";
import { PageHeader } from "@/app/components/ui/controls";

export default function EditListingPage({ params }) {
  const { id } = use(params);
  return (
    <div>
      <PageHeader title="Edit Listing" subtitle="Editing a live listing sends it back for admin re-approval." />
      <ListingForm listingId={id} />
    </div>
  );
}
