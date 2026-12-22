import { MyRequestsView } from "@/components/donations/my-requests-view";

export const metadata = {
  title: "My requests | OneDrop",
};

export const instant = false;

export default function MyRequestsPage() {
  return <MyRequestsView />;
}
