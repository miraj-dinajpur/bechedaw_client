import ListingForm from "@/app/components/seller/ListingForm";
import { PageHeader } from "@/app/components/ui/controls";

export default function CreateListingPage() {
  return (
    <div>
      <PageHeader title="Create Listing" subtitle="Filled correctly, listings get approved faster. It starts as Pending." />
      <ListingForm />
    </div>
  );
}
