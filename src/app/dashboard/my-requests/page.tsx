import { redirect } from "next/navigation";

export const instant = false;

export default function LegacyMyRequestsPage() {
  redirect("/dashboard/my-donation-requests");
}
