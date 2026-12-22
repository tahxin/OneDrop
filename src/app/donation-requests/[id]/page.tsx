import { RequestDetailsView } from "@/components/donations/request-details-view";

export const metadata = {
  title: "Donation request details | OneDrop",
};

export const instant = false;

export default async function DonationRequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <RequestDetailsView id={id} />;
}
