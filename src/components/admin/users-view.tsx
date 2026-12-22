"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { PageHeader } from "@/components/dashboard/page-header";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetchRaw } from "@/lib/api";
import type { User, UserStatus } from "@/lib/types";

interface ListResponse {
  items: User[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function UsersView() {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<"all" | UserStatus>("all");
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [busyId, setBusyId] = useState("");

  const load = useCallback(
    async (nextPage = page) => {
      setLoading(true);
      try {
        const params = new URLSearchParams({ page: String(nextPage), limit: "20" });
        if (statusFilter !== "all") params.set("status", statusFilter);
        const response = await apiFetchRaw<ListResponse>(
          `/api/admin/users?${params.toString()}`,
        );
        setUsers(response.items);
        setTotal(response.total);
        setTotalPages(response.totalPages);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Users could not be loaded");
      } finally {
        setLoading(false);
      }
    },
    [page, statusFilter],
  );

  useEffect(() => {
    void load(page);
  }, [load, page]);

  async function update(userId: string, field: "role" | "status", value: string) {
    setBusyId(userId);
    try {
      await apiFetchRaw(`/api/admin/users/${userId}/${field}`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: value }),
      });
      toast.success(`User ${field} updated`);
      await load(page);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    } finally {
      setBusyId("");
    }
  }

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="space-y-6">
        <PageHeader
          title="All users"
          description="Change roles and block accounts that violate platform rules."
          actions={
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter((value as "all" | UserStatus) ?? "all");
                setPage(1);
              }}
            >
              <SelectTrigger className="w-40" aria-label="Filter users by status">
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="blocked">Blocked</SelectItem>
              </SelectContent>
            </Select>
          }
        />
        <Card className="overflow-hidden">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : users.length ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Blood group</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const isSelf = user.id === currentUser?.id;
                  const isBusy = busyId === user.id;
                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="size-8">
                            {user.avatar ? <AvatarImage src={user.avatar} alt={user.name} /> : null}
                            <AvatarFallback>{user.name.slice(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="truncate font-medium">{user.name}</div>
                            <div className="truncate text-xs text-muted-foreground">
                              {user.email}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {user.upazila}, {user.district}
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{user.bloodGroup}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className="capitalize">
                          {user.role}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={user.status === "active" ? "default" : "destructive"}
                          className="capitalize"
                        >
                          {user.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="whitespace-normal">
                        <div className="flex flex-wrap justify-end gap-1.5">
                          {user.status === "active" ? (
                            <Button
                              size="xs"
                              variant="destructive"
                              disabled={isSelf || isBusy}
                              onClick={() => void update(user.id, "status", "blocked")}
                            >
                              Block
                            </Button>
                          ) : (
                            <Button
                              size="xs"
                              variant="secondary"
                              disabled={isSelf || isBusy}
                              onClick={() => void update(user.id, "status", "active")}
                            >
                              Unblock
                            </Button>
                          )}
                          {user.role === "donor" ? (
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={isSelf || isBusy}
                              onClick={() => void update(user.id, "role", "volunteer")}
                            >
                              Make Volunteer
                            </Button>
                          ) : null}
                          {user.role !== "admin" ? (
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={isSelf || isBusy}
                              onClick={() => void update(user.id, "role", "admin")}
                            >
                              Make Admin
                            </Button>
                          ) : null}
                          {user.role !== "donor" ? (
                            <Button
                              size="xs"
                              variant="ghost"
                              disabled={isSelf || isBusy}
                              onClick={() => void update(user.id, "role", "donor")}
                            >
                              Make Donor
                            </Button>
                          ) : null}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          ) : (
            <div className="p-10 text-center text-muted-foreground">
              No users match this filter.
            </div>
          )}
          {!loading ? (
            <PaginationBar
              page={page}
              total={total}
              totalPages={totalPages}
              onPageChange={setPage}
            />
          ) : null}
        </Card>
      </div>
    </ProtectedRoute>
  );
}
