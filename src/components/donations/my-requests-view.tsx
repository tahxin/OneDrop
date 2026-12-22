"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { EditRequestDialog } from "@/components/donations/edit-request-dialog";
import { RequestCard } from "@/components/donations/request-card";
import { RequestDetailsDialog } from "@/components/donations/request-details-dialog";
import { messageFrom } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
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
  const [selected, setSelected] = useState<DonationRequest | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editing, setEditing] = useState<DonationRequest | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [deleting, setDeleting] = useState<DonationRequest | null>(null);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (filter !== "all") params.set("status", filter);
      const response = await apiFetchRaw<ListResponse>(`/api/donation-requests/mine?${params.toString()}`);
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

  async function changeStatus(request: DonationRequest, status: "inprogress" | "done" | "canceled") {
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
            <SelectTrigger className="w-40">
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
                  {request.status !== "done" && request.status !== "canceled" ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setEditing(request);
                        setEditOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                  ) : null}
                  {request.status === "pending" ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={busyId === request.id}
                      onClick={() => void changeStatus(request, "inprogress")}
                    >
                      Mark in progress
                    </Button>
                  ) : null}
                  {request.status === "inprogress" ? (
                    <Button
                      size="sm"
                      disabled={busyId === request.id}
                      onClick={() => void changeStatus(request, "done")}
                    >
                      Mark done
                    </Button>
                  ) : null}
                  {request.status === "pending" || request.status === "inprogress" ? (
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busyId === request.id}
                      onClick={() => void changeStatus(request, "canceled")}
                    >
                      Cancel
                    </Button>
                  ) : null}
                  {busyId === request.id ? <Loader2 className="size-4 animate-spin" /> : null}
                  <Button size="sm" variant="ghost" onClick={() => setDeleting(request)}>
                    Delete
                  </Button>
                </>
              }
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border/80 p-10 text-center text-muted-foreground">
          No requests found for this filter.
        </div>
      )}

      <PaginationBar page={page} total={total} totalPages={totalPages} onPageChange={setPage} />

      <RequestDetailsDialog
        request={selected}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
      />
      <EditRequestDialog
        request={editing}
        open={editOpen}
        onOpenChange={setEditOpen}
        onSaved={() => void load()}
      />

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
            <Button variant="destructive" disabled={Boolean(busyId)} onClick={() => void confirmDelete()}>
              Delete request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
