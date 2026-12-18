import type { ReactNode } from "react";
import { CalendarDays, Clock3, Droplets, Hospital, MapPin } from "lucide-react";

import { StatusBadge } from "@/components/donations/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DonationRequest } from "@/lib/types";

interface RequestCardProps {
  request: DonationRequest;
  footer?: ReactNode;
}

export function RequestCard({ request, footer }: RequestCardProps) {
  return (
    <Card className="h-full">
      <CardHeader className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusBadge status={request.status} />
          <span className="flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Droplets className="size-3.5" />
            {request.bloodGroup}
          </span>
        </div>
        <CardTitle className="text-lg">{request.recipientName}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm text-muted-foreground">
        <p className="flex items-start gap-2">
          <Hospital className="mt-0.5 size-4 shrink-0" />
          {request.hospitalName}
        </p>
        <p className="flex items-start gap-2">
          <MapPin className="mt-0.5 size-4 shrink-0" />
          {request.recipientUpazila}, {request.recipientDistrict}
        </p>
        <div className="flex flex-wrap gap-4 pt-1">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-4" />
            {request.donationDate}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock3 className="size-4" />
            {request.donationTime}
          </span>
        </div>
        {footer ? <div className="flex flex-wrap gap-2 pt-3">{footer}</div> : null}
      </CardContent>
    </Card>
  );
}
