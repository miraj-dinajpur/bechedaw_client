import SellerApplicationForm from "@/app/components/SellerApplicationForm";
import { PageHeader } from "@/app/components/ui/controls";

export default function BecomeSellerDashboardPage() {
  return (
    <div>
      <PageHeader title="Become a Seller" subtitle="Submit an application — an admin approves sellers before they can list products." />
      <div className="max-w-2xl"><SellerApplicationForm /></div>
    </div>
  );
}
