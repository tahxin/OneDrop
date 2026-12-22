import { CreateRequestForm } from "@/components/donations/create-request-form";

export const metadata = {
  title: "Create donation request | OneDrop",
};

export const instant = false;

export default function CreateDonationRequestPage() {
  return <CreateRequestForm />;
}
