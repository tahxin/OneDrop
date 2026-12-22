"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { PageHeader } from "@/components/dashboard/page-header";
import { RequestCard } from "@/components/donations/request-card";
import { RequestDetailsDialog } from "@/components/donations/request-details-dialog";
import { messageFrom } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PaginationBar } from "@/components/ui/pagination-bar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetchRaw } from "@/lib/api";
import { bloodGroups, districts } from "@/lib/locations";
import type { DonationRequest } from "@/lib/types";

interface ListResponse {
  items: DonationRequest[];
  total: number;
  page: number;
  totalPages: number;
}

export function ManageRequestsView() {
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [status, setStatus] = useState("all");
  const [district, setDistrict] = useState("all");
  const [bloodGroup, setBloodGroup] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [selected, setSelected] = useState<DonationRequest | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page), limit: "10" });
    if (status !== "all") params.set("status", status);
    if (district !== "all") params.set("district", district);
    if (bloodGroup !== "all") params.set("bloodGroup", bloodGroup);

    try {
      const response = await apiFetchRaw<ListResponse>(
        `/api/donation-requests/all?${params.toString()}`,
      );
      setItems(response.items);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setLoading(false);
    }
  }, [status, district, bloodGroup, page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeStatus(request: DonationRequest, next: "inprogress" | "done" | "canceled") {
    setBusyId(request.id);
    try {
      await apiFetchRaw(`/api/donation-requests/${request.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: next }),
      });
      toast.success("Status updated");
      await load();
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setBusyId("");
    }
  }

  return (
    <ProtectedRoute roles={["admin", "volunteer"]}>
      <div className="space-y-6">
        <PageHeader
          title="Manage donation requests"
          description="Filter requests and keep statuses accurate."
        />

        <Card className="p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Select
              value={status}
              onValueChange={(value) => {
                setStatus(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="inprogress">In progress</SelectItem>
                <SelectItem value="done">Completed</SelectItem>
                <SelectItem value="canceled">Canceled</SelectItem>
              </SelectContent>
            </Select>
            <Select
              value={district}
              onValueChange={(value) => {
                setDistrict(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="All districts" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All districts</SelectItem>
                {districts.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={bloodGroup}
              onValueChange={(value) => {
                setBloodGroup(value ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="All blood groups" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All blood groups</SelectItem>
                {bloodGroups.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </Card>

        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-56 rounded-2xl" />
            ))}
          </div>
        ) : items.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((request) => (
              <RequestCard
                key={request.id}
                request={request}
                footer={
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setSelected(request);
                        setDetailsOpen(true);
                      }}
                    >
                      Details
                    </Button>
                    {request.status === "pending" ? (
                      <Button
                        size="sm"
                        disabled={busyId === request.id}
                        onClick={() => void changeStatus(request, "inprogress")}
                      >
                        Start donation
                      </Button>
                    ) : null}
                    {request.status === "inprogress" ? (
                      <>
                        <Button
                          size="sm"
                          disabled={busyId === request.id}
                          onClick={() => void changeStatus(request, "done")}
                        >
                          Mark done
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={busyId === request.id}
                          onClick={() => void changeStatus(request, "canceled")}
                        >
                          Cancel
                        </Button>
                      </>
                    ) : null}
                  </>
                }
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/80 p-10 text-center text-muted-foreground">
            No requests match these filters.
          </div>
        )}

        <PaginationBar page={page} total={total} totalPages={totalPages} onPageChange={setPage} />

        <RequestDetailsDialog
          request={selected}
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
        />
      </div>
    </ProtectedRoute>
  );
}
