"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { PageHeader } from "@/components/dashboard/page-header";
import { RequestsTable } from "@/components/donations/requests-table";
import { messageFrom, useAuth } from "@/components/providers/auth-provider";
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
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [status, setStatus] = useState("all");
  const [district, setDistrict] = useState("all");
  const [bloodGroup, setBloodGroup] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [deleting, setDeleting] = useState<DonationRequest | null>(null);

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

  async function changeStatus(request: DonationRequest, next: "done" | "canceled") {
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
    <ProtectedRoute roles={["admin", "volunteer"]}>
      <div className="space-y-6">
        <PageHeader
          title="All blood donation requests"
          description={
            isAdmin
              ? "Manage every donation request with full donor-level controls."
              : "View and filter all donation requests and update their status."
          }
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
              <SelectTrigger aria-label="Filter by status">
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
              <SelectTrigger aria-label="Filter by district">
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
              <SelectTrigger aria-label="Filter by blood group">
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
              variant={isAdmin ? "admin" : "volunteer"}
              busyId={busyId}
              onStatusChange={(request, next) => void changeStatus(request, next)}
              onDelete={isAdmin ? setDeleting : undefined}
            />
          ) : (
            <div className="p-10 text-center text-muted-foreground">
              No requests match these filters.
            </div>
          )}
        </Card>

        <PaginationBar page={page} total={total} totalPages={totalPages} onPageChange={setPage} />

        {isAdmin ? (
          <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Delete this request?</DialogTitle>
                <DialogDescription>
                  This action cannot be undone. The request will be removed for everyone.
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
        ) : null}
      </div>
    </ProtectedRoute>
  );
}
