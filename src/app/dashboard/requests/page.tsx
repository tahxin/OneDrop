import { redirect } from "next/navigation";

export const instant = false;

export default function LegacyManageRequestsPage() {
  redirect("/dashboard/all-blood-donation-request");
}
