"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { PageHeader } from "@/components/dashboard/page-header";
import { useAuth } from "@/components/providers/auth-provider";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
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
import type { Role, User, UserStatus } from "@/lib/types";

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
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  async function load(nextPage = page) {
    setLoading(true);
    try {
      const response = await apiFetchRaw<ListResponse>(`/api/admin/users?page=${nextPage}&limit=20`);
      setUsers(response.items);
      setTotal(response.total);
      setTotalPages(response.totalPages);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Users could not be loaded");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load(page);
  }, [page]);

  async function update(userId: string, field: "role" | "status", value: string) {
    try {
      await apiFetchRaw(`/api/admin/users/${userId}/${field}`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: value }),
      });
      toast.success(`User ${field} updated`);
      await load(page);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Update failed");
    }
  }

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="space-y-6">
        <PageHeader
          title="User management"
          description="Change roles and block accounts that violate platform rules."
        />
        <Card className="overflow-hidden">
          {loading ? (
            <div className="space-y-2 p-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton key={index} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Blood</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => {
                  const isSelf = user.id === currentUser?.id;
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
                        <Select
                          value={user.role}
                          disabled={isSelf}
                          onValueChange={(value) => void update(user.id, "role", value ?? "donor")}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(["donor", "volunteer", "admin"] as Role[]).map((role) => (
                              <SelectItem key={role} value={role} className="capitalize">
                                {role}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={user.status}
                          disabled={isSelf}
                          onValueChange={(value) =>
                            void update(user.id, "status", value ?? "active")
                          }
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {(["active", "blocked"] as UserStatus[]).map((status) => (
                              <SelectItem key={status} value={status} className="capitalize">
                                {status}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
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
