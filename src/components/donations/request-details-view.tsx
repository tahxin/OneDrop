"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Droplets, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { StatusBadge } from "@/components/donations/status-badge";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import type { DonationRequest } from "@/lib/types";

interface RequestDetailsViewProps {
  id: string;
}

export function RequestDetailsView({ id }: RequestDetailsViewProps) {
  return (
    <ProtectedRoute>
      <RequestDetailsContent id={id} />
    </ProtectedRoute>
  );
}

function RequestDetailsContent({ id }: RequestDetailsViewProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [donateOpen, setDonateOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const response = await apiFetch<DonationRequest>(`/api/donation-requests/${id}`);
        if (!cancelled) setRequest(response.data);
      } catch (loadError) {
        if (!cancelled) setError(messageFrom(loadError));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function confirmDonation(event: React.FormEvent) {
    event.preventDefault();
    if (!request) return;
    setConfirming(true);
    try {
      const response = await apiFetch<DonationRequest>(`/api/donation-requests/${request.id}/donate`, {
        method: "POST",
      });
      setRequest(response.data);
      setDonateOpen(false);
      toast.success("Thank you! You are now listed as the donor for this request.");
    } catch (donateError) {
      toast.error(messageFrom(donateError));
    } finally {
      setConfirming(false);
    }
  }

  if (loading) {
    return (
      <main className="container-page flex-1 space-y-6 py-10">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-80 w-full rounded-2xl" />
      </main>
    );
  }

  if (!request) {
    return (
      <main className="container-page flex-1 space-y-6 py-10">
        <Card>
          <CardContent className="space-y-4 py-12 text-center">
            <p className="text-muted-foreground">
              {error || "This donation request could not be found."}
            </p>
            <Button variant="outline" onClick={() => router.push("/donation-requests")}>
              Back to donation requests
            </Button>
          </CardContent>
        </Card>
      </main>
    );
  }

  const isOwner = request.requesterId === user?.id;
  const canDonate = request.status === "pending" && !isOwner;

  return (
    <main className="container-page flex-1 space-y-6 py-10">
      <Link
        href="/donation-requests"
        className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to donation requests
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-primary">
            <Droplets className="size-4" />
            Blood donation request
          </p>
          <h1 className="mt-2 font-heading text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            {request.recipientName}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Requested by {request.requesterName} · {request.requesterEmail}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)]">
        <Card>
          <CardHeader>
            <CardTitle>Donation request details</CardTitle>
            <CardDescription>All information provided when this request was created.</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <Detail label="Requester name" value={request.requesterName} />
              <Detail label="Requester email" value={request.requesterEmail} />
              <Detail label="Recipient name" value={request.recipientName} />
              <Detail label="Blood group" value={request.bloodGroup} />
              <Detail label="Recipient district" value={request.recipientDistrict} />
              <Detail label="Recipient upazila" value={request.recipientUpazila} />
              <Detail label="Hospital name" value={request.hospitalName} />
              <Detail label="Full address" value={request.fullAddress} />
              <Detail label="Donation date" value={request.donationDate} />
              <Detail label="Donation time" value={request.donationTime} />
              <div className="sm:col-span-2">
                <dt className="text-muted-foreground">Request message</dt>
                <dd className="mt-1 whitespace-pre-wrap font-medium">{request.requestMessage}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Want to donate?</CardTitle>
            <CardDescription>
              Confirm your details to take responsibility for this donation request.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {request.status === "inprogress" && request.donorName ? (
              <div className="rounded-lg border border-border/80 bg-muted/40 p-3 text-sm">
                <p className="text-muted-foreground">Assigned donor</p>
                <p className="mt-1 font-medium">{request.donorName}</p>
                <p className="text-xs text-muted-foreground">{request.donorEmail}</p>
              </div>
            ) : null}
            <Button className="w-full" disabled={!canDonate} onClick={() => setDonateOpen(true)}>
              Donate
            </Button>
            {isOwner ? (
              <p className="text-xs text-muted-foreground">
                You cannot donate to your own request. Share it with other donors instead.
              </p>
            ) : request.status !== "pending" ? (
              <p className="text-xs text-muted-foreground">
                This request is no longer pending.
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Selecting Donate opens a confirmation form with your name and email.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

      <Separator />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Confirming changes the request status from pending to in progress.
        </p>
        <Link className="text-sm font-medium text-primary hover:underline" href="/dashboard/donations">
          View my donations
        </Link>
      </div>

      <Dialog open={donateOpen} onOpenChange={setDonateOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm donation</DialogTitle>
            <DialogDescription>
              Your name and email will be shared with the requester as the assigned donor.
            </DialogDescription>
          </DialogHeader>
          <form className="space-y-4" onSubmit={confirmDonation}>
            <div className="space-y-2">
              <Label htmlFor="donate-name">Donor name</Label>
              <Input id="donate-name" value={user?.name ?? ""} readOnly />
            </div>
            <div className="space-y-2">
              <Label htmlFor="donate-email">Donor email</Label>
              <Input id="donate-email" value={user?.email ?? ""} readOnly />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setDonateOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={confirming}>
                {confirming ? <Loader2 className="size-4 animate-spin" /> : null}
                Confirm donation
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </main>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-medium">{value}</dd>
    </div>
  );
}
