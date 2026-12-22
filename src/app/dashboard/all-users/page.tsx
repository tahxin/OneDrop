import { UsersView } from "@/components/admin/users-view";

export const metadata = {
  title: "All users | OneDrop",
};

export const instant = false;

export default function AllUsersPage() {
  return <UsersView />;
}
