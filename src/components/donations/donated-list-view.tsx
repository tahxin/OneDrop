"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { RequestCard } from "@/components/donations/request-card";
import { RequestDetailsDialog } from "@/components/donations/request-details-dialog";
import { messageFrom } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetchRaw } from "@/lib/api";
import type { DonationRequest } from "@/lib/types";

interface ListResponse {
  items: DonationRequest[];
  total: number;
  page: number;
  totalPages: number;
}

export function DonatedListView() {
  const [items, setItems] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [selected, setSelected] = useState<DonationRequest | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const response = await apiFetchRaw<ListResponse>(
          `/api/donation-requests/donated-by-me?page=${page}&limit=10`,
        );
        setItems(response.items);
        setTotal(response.total);
        setTotalPages(response.totalPages);
      } catch (error) {
        toast.error(messageFrom(error));
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [page]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="My donations"
        description="Requests where you volunteered as the donor."
      />
      {loading ? (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 2 }).map((_, index) => (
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
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSelected(request);
                    setDetailsOpen(true);
                  }}
                >
                  View details
                </Button>
              }
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-border/80 p-10 text-center text-muted-foreground">
          You haven&apos;t confirmed any donations yet.
        </div>
      )}

      <PaginationBar page={page} total={total} totalPages={totalPages} onPageChange={setPage} />

      <RequestDetailsDialog request={selected} open={detailsOpen} onOpenChange={setDetailsOpen} />
    </div>
  );
}
