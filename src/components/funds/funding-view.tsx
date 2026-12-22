"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, ShieldCheck, Wallet } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { apiFetch } from "@/lib/api";
import type { Fund } from "@/lib/types";

interface InitResponse {
  url: string;
  transactionId: string;
  mocked: boolean;
}

const quickAmounts = [100, 500, 1000, 5000];

export function FundingView() {
  const { user, loading: authLoading } = useAuth();
  const [amount, setAmount] = useState("500");
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const response = await apiFetch<Fund[]>("/api/funds", { auth: false });
        setFunds(response.data);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Funding history unavailable");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  function focusFundForm() {
    const input = document.getElementById("fund-amount") as HTMLInputElement | null;
    input?.scrollIntoView({ behavior: "smooth", block: "center" });
    input?.focus({ preventScroll: true });
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!user) {
      toast.error("Sign in before making a contribution");
      return;
    }

    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount < 10) {
      toast.error("Enter an amount of at least ৳10");
      return;
    }

    setSubmitting(true);
    try {
      const response = await apiFetch<InitResponse>("/api/funds/init", {
        method: "POST",
        body: JSON.stringify({ amount: numericAmount }),
      });
      if (response.data.mocked) {
        toast.info("Sandbox mode: continuing with the mock payment page");
      }
      window.location.assign(response.data.url);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Payment could not be started");
      setSubmitting(false);
    }
  }

  return (
    <main className="container-page flex-1 space-y-8 py-10 sm:py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-primary">Community funding</p>
          <h1 className="mt-3 font-heading text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            Support the donation network
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
            Contributions help the community keep emergency requests moving. Payments are processed
            securely through the configured payment gateway.
          </p>
        </div>
        <Button type="button" onClick={focusFundForm}>
          <Wallet className="size-4" />
          Give Fund
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="size-5 text-primary" />
              Make a contribution
            </CardTitle>
            <CardDescription>Choose an amount or enter your own.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid grid-cols-2 gap-2">
                {quickAmounts.map((value) => (
                  <Button
                    key={value}
                    type="button"
                    variant={amount === String(value) ? "default" : "outline"}
                    onClick={() => setAmount(String(value))}
                  >
                    ৳{value.toLocaleString("en-BD")}
                  </Button>
                ))}
              </div>
              <div className="space-y-2">
                <Label htmlFor="fund-amount">Amount (BDT)</Label>
                <Input
                  id="fund-amount"
                  type="number"
                  min={10}
                  step="1"
                  required
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={submitting || authLoading}>
                {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
                {user ? "Continue to payment" : "Sign in to contribute"}
              </Button>
              <p className="flex gap-2 text-xs text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                No card details are stored by OneDrop. Payments are handled by the configured gateway
                (Stripe or SSLCommerz); a mock confirmation is used only when no gateway keys are set.
              </p>
            </form>
          </CardContent>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader>
            <CardTitle>Supporters</CardTitle>
            <CardDescription>Recently confirmed contributions.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Skeleton key={index} className="h-10 w-full" />
                ))}
              </div>
            ) : funds.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Supporter</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {funds.slice(0, 20).map((fund) => (
                    <TableRow key={fund.id}>
                      <TableCell className="font-medium">{fund.userName}</TableCell>
                      <TableCell>৳{fund.amount.toLocaleString("en-BD")}</TableCell>
                      <TableCell>{fund.date.slice(0, 10)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            fund.paymentStatus === "success"
                              ? "default"
                              : fund.paymentStatus === "failed"
                                ? "destructive"
                                : "secondary"
                          }
                          className="capitalize"
                        >
                          {fund.paymentStatus}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <p className="py-10 text-center text-sm text-muted-foreground">
                No contributions yet. Be the first to support the network.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Need blood instead?{" "}
        <Link className="font-medium text-primary hover:underline" href="/donation-requests">
          Browse requests
        </Link>
      </p>
    </main>
  );
}
