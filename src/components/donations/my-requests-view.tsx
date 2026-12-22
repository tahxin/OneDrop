"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { RequestsTable } from "@/components/donations/requests-table";
import { messageFrom } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetchRaw } from "@/lib/api";
import type { DonationRequest } from "@/lib/types";

interface ListResponse {
  items: DonationRequest[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function MyRequestsView() {
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<DonationRequest | null>(null);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (filter !== "all") params.set("status", filter);
      const response = await apiFetchRaw<ListResponse>(
        `/api/donation-requests/mine?${params.toString()}`,
      );
      setItems(response.items);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setLoading(false);
    }
  }, [filter, page]);

  useEffect(() => {
    void load();
  }, [load]);

  async function changeStatus(request: DonationRequest, status: "done" | "canceled") {
    setBusyId(request.id);
    try {
      await apiFetchRaw(`/api/donation-requests/${request.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success("Request status updated");
      await load();
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setBusyId("");
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusyId(deleting.id);
    try {
      await apiFetchRaw(`/api/donation-requests/${deleting.id}`, { method: "DELETE" });
      toast.success("Request deleted");
      setDeleting(null);
      await load();
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My donation requests"
        description="Track, edit and close requests you created."
        actions={
          <Select
            value={filter}
            onValueChange={(value) => {
              setFilter(value ?? "all");
              setPage(1);
            }}
          >
            <SelectTrigger className="w-40" aria-label="Filter by status">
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
        }
      />

      <Card className="overflow-hidden">
        {loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-12 w-full" />
            ))}
          </div>
        ) : items.length ? (
          <RequestsTable
            requests={items}
            variant="donor"
            busyId={busyId}
            onStatusChange={(request, status) => void changeStatus(request, status)}
            onDelete={setDeleting}
          />
        ) : (
          <div className="p-10 text-center text-muted-foreground">
            No requests found for this filter.
          </div>
        )}
      </Card>

      <PaginationBar page={page} total={total} totalPages={totalPages} onPageChange={setPage} />

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this request?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. The request will disappear for donors.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>
              Keep request
            </Button>
            <Button
              variant="destructive"
              disabled={Boolean(busyId)}
              onClick={() => void confirmDelete()}
            >
              Delete request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
