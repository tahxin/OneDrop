"use client";

import { useEffect, useState } from "react";
import { CheckCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { PageHeader } from "@/components/dashboard/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetchRaw } from "@/lib/api";
import type { ContactMessage } from "@/lib/types";

interface ListResponse {
  items: ContactMessage[];
  total: number;
  page: number;
  totalPages: number;
}

export function ContactInbox() {
  const [items, setItems] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  async function load(nextPage = page) {
    setLoading(true);
    try {
      const response = await apiFetchRaw<ListResponse>(`/api/admin/contacts?page=${nextPage}&limit=20`);
      setItems(response.items);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Messages could not be loaded");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load(page);
  }, [page]);

  async function markRead(id: string) {
    setBusyId(id);
    try {
      await apiFetchRaw(`/api/admin/contacts/${id}/read`, { method: "PATCH" });
      await load(page);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not update message");
    } finally {
      setBusyId("");
    }
  }

  async function remove(id: string) {
    setBusyId(id);
    try {
      await apiFetchRaw(`/api/admin/contacts/${id}`, { method: "DELETE" });
      toast.success("Message deleted");
      await load(page);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not delete message");
    } finally {
      setBusyId("");
    }
  }

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="space-y-6">
        <PageHeader title="Message inbox" description="Contact form submissions from visitors." />
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-32 rounded-2xl" />
            ))}
          </div>
        ) : items.length ? (
          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.id}>
                <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
                  <div>
                    <CardTitle className="text-lg">{item.name}</CardTitle>
                    <CardDescription>
                      {item.email} · {item.createdAt.slice(0, 10)}
                    </CardDescription>
                  </div>
                  <Badge variant={item.isRead ? "outline" : "default"}>
                    {item.isRead ? "Read" : "Unread"}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="whitespace-pre-wrap text-sm">{item.message}</p>
                  <div className="flex gap-2">
                    {!item.isRead ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={busyId === item.id}
                        onClick={() => void markRead(item.id)}
                      >
                        <CheckCheck className="size-4" />
                        Mark read
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busyId === item.id}
                      onClick={() => void remove(item.id)}
                    >
                      <Trash2 className="size-4" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Card>
              <PaginationBar page={page} total={total} totalPages={totalPages} onPageChange={setPage} />
            </Card>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border/80 p-10 text-center text-muted-foreground">
            No messages yet.
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
