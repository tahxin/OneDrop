import { redirect } from "next/navigation";

export const instant = false;

export default function LegacyUsersPage() {
  redirect("/dashboard/all-users");
}
