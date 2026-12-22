"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, CheckCircle2, CircleDollarSign, FilePlus2, HandHeart, UsersRound } from "lucide-react";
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
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";

interface StatsData {
  totalUsers: number;
  totalFunding: number;
  totalRequests: number;
}

interface ChartPoint {
  label: string;
  count: number;
}

interface MeStats {
  myRequests: number;
  myPending: number;
  myDonations: number;
  completedDonations: number;
}

export function DashboardOverview() {
  const { user } = useAuth();
  const isManager = user?.role === "admin" || user?.role === "volunteer";
  const [stats, setStats] = useState<StatsData | null>(null);
  const [meStats, setMeStats] = useState<MeStats | null>(null);
  const [chart, setChart] = useState<ChartPoint[]>([]);
  const [range, setRange] = useState("daily");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      try {
        if (isManager) {
          const [statsResponse, chartResponse] = await Promise.all([
            apiFetch<StatsData>("/api/stats"),
            apiFetch<ChartPoint[]>(`/api/stats/requests-chart?range=${range}`),
          ]);
          if (cancelled) return;
          setStats(statsResponse.data);
          setChart(chartResponse.data);
        } else {
          const meResponse = await apiFetch<MeStats>("/api/stats/me");
          if (cancelled) return;
          setMeStats(meResponse.data);
        }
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
  }, [range, isManager, user]);

  const cards = isManager
    ? [
        {
          label: "Total donors",
          value: stats?.totalUsers ?? 0,
          icon: UsersRound,
          hint: "Registered donors",
        },
        {
          label: "Total requests",
          value: stats?.totalRequests ?? 0,
          icon: Activity,
          hint: "All donation requests",
        },
        {
          label: "Total funding",
          value: `৳${(stats?.totalFunding ?? 0).toLocaleString("en-BD")}`,
          icon: CircleDollarSign,
          hint: "Successful contributions",
        },
      ]
    : [
        {
          label: "My requests",
          value: meStats?.myRequests ?? 0,
          icon: Activity,
          hint: `${meStats?.myPending ?? 0} pending`,
        },
        {
          label: "My donations",
          value: meStats?.myDonations ?? 0,
          icon: HandHeart,
          hint: "Requests you volunteered for",
        },
        {
          label: "Completed donations",
          value: meStats?.completedDonations ?? 0,
          icon: CheckCircle2,
          hint: "Donations marked done",
        },
      ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome back, ${user?.name?.split(" ")[0] ?? "donor"}`}
        description="Here is what is happening across the OneDrop community."
        actions={
          <LinkButton href="/dashboard/create-request">
            <FilePlus2 className="size-4" />
            New request
          </LinkButton>
        }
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
                  <div className="font-heading text-3xl tracking-tight text-foreground">{card.value}</div>
                )}
                <p className="mt-1 text-xs text-muted-foreground">{card.hint}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {isManager ? (
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle>Donation requests trend</CardTitle>
              <CardDescription>Requests created over time.</CardDescription>
            </div>
            <Select value={range} onValueChange={(value) => setRange(value ?? "daily")}>
              <SelectTrigger className="w-36">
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
                No requests yet. Create the first one!
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick actions</CardTitle>
            <CardDescription>Jump into the most common tasks.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <LinkButton href="/dashboard/my-requests">My requests</LinkButton>
            <LinkButton variant="outline" href="/donation-requests">
              Find requests
            </LinkButton>
            {user?.role === "admin" || user?.role === "volunteer" ? (
              <LinkButton variant="secondary" href="/dashboard/requests">
                Manage all
              </LinkButton>
            ) : null}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Your account</CardTitle>
            <CardDescription>Role and verification snapshot.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Role</span>
              <Badge className="capitalize">{user?.role}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Blood group</span>
              <Badge variant="secondary">{user?.bloodGroup}</Badge>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Location</span>
              <span className="truncate text-right">
                {user?.upazila}, {user?.district}
              </span>
            </div>
            <Link className="inline-block text-sm font-medium text-primary underline-offset-4 hover:underline" href="/dashboard/profile">
              Edit profile
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
