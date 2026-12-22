import { DonatedListView } from "@/components/donations/donated-list-view";

export const metadata = {
  title: "My donations | OneDrop",
};

export const instant = false;

export default function DonationsPage() {
  return <DonatedListView />;
}
