import { ContentEditor } from "@/components/admin/content-editor";

export const metadata = {
  title: "Site content | OneDrop",
};

export const instant = false;

export default function ContentPage() {
  return <ContentEditor />;
}
