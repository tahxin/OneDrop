import { ContactInbox } from "@/components/admin/contact-inbox";

export const metadata = {
  title: "Messages | OneDrop",
};

export const instant = false;

export default function ContactsPage() {
  return <ContactInbox />;
}
