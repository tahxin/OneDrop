import { EditRequestPage } from "@/components/donations/edit-request-page";

export const metadata = {
  title: "Edit donation request | OneDrop",
};

export const instant = false;

export default async function EditDonationRequestPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditRequestPage id={id} />;
}
