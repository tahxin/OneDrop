import { UsersView } from "@/components/admin/users-view";

export const metadata = {
  title: "Users | OneDrop",
};

export const instant = false;

export default function UsersPage() {
  return <UsersView />;
}
