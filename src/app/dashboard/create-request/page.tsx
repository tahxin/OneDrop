import { CreateRequestForm } from "@/components/donations/create-request-form";

export const metadata = {
  title: "New request | OneDrop",
};

export const instant = false;

export default function CreateRequestPage() {
  return <CreateRequestForm />;
}
