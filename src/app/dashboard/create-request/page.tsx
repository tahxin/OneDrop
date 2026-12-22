import { redirect } from "next/navigation";

export const instant = false;

export default function LegacyCreateRequestPage() {
  redirect("/dashboard/create-donation-request");
}
