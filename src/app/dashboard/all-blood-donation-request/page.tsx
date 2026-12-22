import { ManageRequestsView } from "@/components/donations/manage-requests-view";

export const metadata = {
  title: "All blood donation requests | OneDrop",
};

export const instant = false;

export default function AllBloodDonationRequestPage() {
  return <ManageRequestsView />;
}
