import { Badge } from "@/components/ui/badge";
import type { DonationStatus } from "@/lib/types";

const styles: Record<DonationStatus, { label: string; variant: "secondary" | "default" | "outline" | "destructive" }> = {
  pending: { label: "Pending", variant: "secondary" },
  inprogress: { label: "In progress", variant: "default" },
  done: { label: "Completed", variant: "outline" },
  canceled: { label: "Canceled", variant: "destructive" },
};

export function StatusBadge({ status }: { status: DonationStatus }) {
  const style = styles[status] ?? styles.pending;
  return <Badge variant={style.variant}>{style.label}</Badge>;
}
