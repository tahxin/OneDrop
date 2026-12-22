import { ManageRequestsView } from "@/components/donations/manage-requests-view";

export const metadata = {
  title: "Manage requests | OneDrop",
};

export const instant = false;

export default function ManageRequestsPage() {
  return <ManageRequestsView />;
}
