"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity, CircleDollarSign, UsersRound } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { RequestsTable } from "@/components/donations/requests-table";
import { messageFrom, useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LinkButton } from "@/components/ui/link-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, apiFetchRaw } from "@/lib/api";
import type { DonationRequest } from "@/lib/types";

interface StatsData {
  totalUsers: number;
  totalFunding: number;
  totalRequests: number;
}

interface ChartPoint {
  label: string;
  count: number;
}

interface RecentResponse {
  items: DonationRequest[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export function DashboardOverview() {
  const { user } = useAuth();
  const isManager = user?.role === "admin" || user?.role === "volunteer";

  if (isManager) {
    return <ManagerDashboard />;
  }

  return <DonorDashboard />;
}

function ManagerDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<StatsData | null>(null);
  const [chart, setChart] = useState<ChartPoint[]>([]);
  const [range, setRange] = useState("daily");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        const [statsResponse, chartResponse] = await Promise.all([
          apiFetch<StatsData>("/api/stats"),
          apiFetch<ChartPoint[]>(`/api/stats/requests-chart?range=${range}`),
        ]);
        if (cancelled) return;
        setStats(statsResponse.data);
        setChart(chartResponse.data);
      } catch {
        if (!cancelled) toast.error("Dashboard statistics could not be loaded");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();

    return () => {
      cancelled = true;
    };
  }, [range, user]);

  const cards = [
    {
      label: "Total donors",
      value: stats?.totalUsers ?? 0,
      icon: UsersRound,
      hint: "Registered donors",
    },
    {
      label: "Total funding",
      value: `৳${(stats?.totalFunding ?? 0).toLocaleString("en-BD")}`,
      icon: CircleDollarSign,
      hint: "Successful contributions",
    },
    {
      label: "Total requests",
      value: stats?.totalRequests ?? 0,
      icon: Activity,
      hint: "All blood donation requests",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "there"}`}
        description="Here is what is happening across the OneDrop community."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card, index) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: index * 0.06 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {card.label}
                </CardTitle>
                <card.icon className="size-4 text-primary" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-9 w-24" />
                ) : (
                  <div className="font-heading text-3xl tracking-tight text-foreground">
                    {card.value}
                  </div>
                )}
                <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Donation requests trend</CardTitle>
            <CardDescription>Requests created over time.</CardDescription>
          </div>
          <Select value={range} onValueChange={(value) => setRange(value ?? "daily")}>
            <SelectTrigger className="w-36" aria-label="Chart range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-64 w-full" />
          ) : chart.length ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={chart} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="label" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: "var(--muted)" }} />
                <Bar dataKey="count" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-64 items-center justify-center text-sm text-muted-foreground">
              No requests yet.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function DonorDashboard() {
  const { user } = useAuth();
  const [recent, setRecent] = useState<DonationRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [deleting, setDeleting] = useState<DonationRequest | null>(null);

  const loadRecent = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiFetchRaw<RecentResponse>("/api/donation-requests/mine?page=1&limit=3");
      setRecent(response.items);
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    void loadRecent();
  }, [user, loadRecent]);

  async function changeStatus(request: DonationRequest, status: "done" | "canceled") {
    setBusyId(request.id);
    try {
      await apiFetchRaw(`/api/donation-requests/${request.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      toast.success("Request status updated");
      await loadRecent();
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
      await loadRecent();
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "donor"}`}
        description="Thank you for helping people in need of blood."
        actions={
          <LinkButton href="/dashboard/create-donation-request">New request</LinkButton>
        }
      />

      {loading ? (
        <div className="space-y-2">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      ) : recent.length ? (
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-heading text-2xl tracking-tight">Recent donation requests</h2>
              <p className="text-sm text-muted-foreground">
                Your latest three requests, in one place.
              </p>
            </div>
          </div>
          <Card className="overflow-hidden">
            <RequestsTable
              requests={recent}
              variant="donor"
              busyId={busyId}
              onStatusChange={(request, status) => void changeStatus(request, status)}
              onDelete={setDeleting}
            />
          </Card>
          <div className="flex justify-end">
            <LinkButton href="/dashboard/my-donation-requests">View my all request</LinkButton>
          </div>
        </section>
      ) : (
        <Card>
          <CardHeader className="space-y-1.5">
            <CardTitle>No donation requests yet</CardTitle>
            <CardDescription>
              When you create a donation request it will appear here. Start one now to get help
              from nearby donors.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <LinkButton href="/dashboard/my-donation-requests" variant="outline">
              Go to My Donation Requests
            </LinkButton>
          </CardContent>
        </Card>
      )}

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
