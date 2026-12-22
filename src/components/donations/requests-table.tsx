"use client";

import { Loader2 } from "lucide-react";

import { StatusBadge } from "@/components/donations/status-badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { DonationRequest } from "@/lib/types";

export type RequestsTableVariant = "donor" | "admin" | "volunteer";

interface RequestsTableProps {
  requests: DonationRequest[];
  variant: RequestsTableVariant;
  busyId?: string;
  onStatusChange: (
    request: DonationRequest,
    status: "done" | "canceled",
  ) => void;
  onDelete?: (request: DonationRequest) => void;
}

export function RequestsTable({
  requests,
  variant,
  busyId = "",
  onStatusChange,
  onDelete,
}: RequestsTableProps) {
  const canManage = variant !== "volunteer";

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Recipient</TableHead>
          <TableHead>Location</TableHead>
          <TableHead>Date</TableHead>
          <TableHead>Time</TableHead>
          <TableHead>Blood group</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Donor info</TableHead>
          <TableHead className="text-right">Actions</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests.map((request) => {
          const isBusy = busyId === request.id;
          return (
            <TableRow key={request.id} data-request-id={request.id}>
              <TableCell className="font-medium">{request.recipientName}</TableCell>
              <TableCell>
                {request.recipientUpazila}, {request.recipientDistrict}
              </TableCell>
              <TableCell>{request.donationDate}</TableCell>
              <TableCell>{request.donationTime}</TableCell>
              <TableCell className="font-semibold text-primary">{request.bloodGroup}</TableCell>
              <TableCell>
                <StatusBadge status={request.status} />
              </TableCell>
              <TableCell className="whitespace-normal">
                {request.status === "inprogress" && request.donorName ? (
                  <div className="text-xs leading-5">
                    <div className="font-medium text-foreground">{request.donorName}</div>
                    <div className="text-muted-foreground">{request.donorEmail}</div>
                  </div>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="whitespace-normal">
                <div className="flex flex-wrap justify-end gap-1.5">
                  {canManage ? (
                    <>
                      <LinkButton
                        size="xs"
                        variant="outline"
                        href={`/donation-requests/${request.id}`}
                      >
                        View
                      </LinkButton>
                      <LinkButton
                        size="xs"
                        variant="ghost"
                        href={`/dashboard/edit-donation-request/${request.id}`}
                      >
                        Edit
                      </LinkButton>
                    </>
                  ) : null}
                  {request.status === "inprogress" ? (
                    <>
                      <Button
                        size="xs"
                        disabled={isBusy}
                        onClick={() => onStatusChange(request, "done")}
                      >
                        Done
                      </Button>
                      <Button
                        size="xs"
                        variant="destructive"
                        disabled={isBusy}
                        onClick={() => onStatusChange(request, "canceled")}
                      >
                        Cancel
                      </Button>
                    </>
                  ) : null}
                  {canManage && onDelete ? (
                    <Button
                      size="xs"
                      variant="ghost"
                      onClick={() => onDelete(request)}
                    >
                      Delete
                    </Button>
                  ) : null}
                  {isBusy ? <Loader2 className="size-4 animate-spin self-center" /> : null}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
