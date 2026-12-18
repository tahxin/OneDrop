import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { StatusBadge } from "@/components/donations/status-badge";
import type { DonationRequest } from "@/lib/types";

interface RequestDetailsDialogProps {
  request: DonationRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RequestDetailsDialog({ request, open, onOpenChange }: RequestDetailsDialogProps) {
  if (!request) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Donation request details</DialogTitle>
          <DialogDescription>
            Requested by {request.requesterName} · {request.requesterEmail}
          </DialogDescription>
        </DialogHeader>

        <dl className="grid gap-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Status</dt>
            <dd><StatusBadge status={request.status} /></dd>
          </div>
          <Separator />
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Recipient</dt>
            <dd className="text-right font-medium">{request.recipientName}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Blood group</dt>
            <dd className="font-medium">{request.bloodGroup}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Location</dt>
            <dd className="text-right">{request.recipientUpazila}, {request.recipientDistrict}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Hospital</dt>
            <dd className="text-right">{request.hospitalName}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Full address</dt>
            <dd className="max-w-64 text-right">{request.fullAddress}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Date and time</dt>
            <dd className="text-right">{request.donationDate} · {request.donationTime}</dd>
          </div>
          <Separator />
          <div>
            <dt className="text-muted-foreground">Message</dt>
            <dd className="mt-1 whitespace-pre-wrap">{request.requestMessage}</dd>
          </div>
          {request.donorName ? (
            <>
              <Separator />
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Donor</dt>
                <dd className="text-right font-medium">{request.donorName}</dd>
              </div>
            </>
          ) : null}
        </dl>
      </DialogContent>
    </Dialog>
  );
}
