import { MyRequestsView } from "@/components/donations/my-requests-view";

export const metadata = {
  title: "My donation requests | OneDrop",
};

export const instant = false;

export default function MyDonationRequestsPage() {
  return <MyRequestsView />;
}
