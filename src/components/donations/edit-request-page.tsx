"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { PageHeader } from "@/components/dashboard/page-header";
import { messageFrom, useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { bloodGroups, districts, getUpazilas } from "@/lib/locations";
import type { DonationRequest } from "@/lib/types";

interface EditRequestPageProps {
  id: string;
}

export function EditRequestPage({ id }: EditRequestPageProps) {
  return (
    <ProtectedRoute>
      <EditRequestContent id={id} />
    </ProtectedRoute>
  );
}

function EditRequestContent({ id }: EditRequestPageProps) {
  const router = useRouter();
  const { user } = useAuth();
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    recipientName: "",
    bloodGroup: "O+",
    recipientDistrict: "",
    recipientUpazila: "",
    hospitalName: "",
    fullAddress: "",
    donationDate: "",
    donationTime: "",
    requestMessage: "",
  });

  const backHref =
    user?.role === "admin" ? "/dashboard/all-blood-donation-request" : "/dashboard/my-donation-requests";

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const response = await apiFetch<DonationRequest>(`/api/donation-requests/${id}`);
        if (cancelled) return;
        const item = response.data;
        setRequest(item);
        setForm({
          recipientName: item.recipientName,
          bloodGroup: item.bloodGroup,
          recipientDistrict: item.recipientDistrict,
          recipientUpazila: item.recipientUpazila,
          hospitalName: item.hospitalName,
          fullAddress: item.fullAddress,
          donationDate: item.donationDate,
          donationTime: item.donationTime,
          requestMessage: item.requestMessage,
        });
      } catch (error) {
        if (!cancelled) toast.error(messageFrom(error));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!request) return;
    if (!form.recipientDistrict || !form.recipientUpazila) {
      toast.error("Please select a district and upazila");
      return;
    }
    setSaving(true);
    try {
      await apiFetch<DonationRequest>(`/api/donation-requests/${request.id}`, {
        method: "PATCH",
        body: JSON.stringify(form),
      });
      toast.success("Request updated");
      router.push(backHref);
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-96 w-full rounded-2xl" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="space-y-6">
        <PageHeader title="Edit donation request" />
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            This donation request could not be loaded.
            <div className="mt-4">
              <Link className="font-medium text-primary hover:underline" href={backHref}>
                Back to my requests
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const canEdit = user?.role === "admin" || request.requesterId === user?.id;
  if (!canEdit) {
    return (
      <div className="space-y-6">
        <PageHeader title="Edit donation request" />
        <Card>
          <CardContent className="py-10 text-center text-muted-foreground">
            You can only edit your own donation requests.
            <div className="mt-4">
              <Link className="font-medium text-primary hover:underline" href={backHref}>
                Back to my requests
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isClosed = request.status === "done" || request.status === "canceled";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Edit donation request"
        description="Update the details donors will see."
        actions={
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Back
          </Link>
        }
      />
      <Card className="max-w-4xl">
        <CardHeader>
          <CardTitle>Request details</CardTitle>
          <CardDescription>
            {isClosed
              ? "Closed requests cannot be updated."
              : "Make your changes and confirm with the update button."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="edit-requester-name">Requester name</Label>
                <Input id="edit-requester-name" value={request.requesterName} readOnly />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-requester-email">Requester email</Label>
                <Input id="edit-requester-email" value={request.requesterEmail} readOnly />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-recipient">Recipient name</Label>
                <Input
                  id="edit-recipient"
                  required
                  minLength={2}
                  value={form.recipientName}
                  onChange={(event) => update("recipientName", event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-blood">Blood group</Label>
                <Select
                  value={form.bloodGroup}
                  onValueChange={(value) => update("bloodGroup", value ?? "O+")}
                >
                  <SelectTrigger id="edit-blood">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {bloodGroups.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-district">Recipient district</Label>
                <Select
                  value={form.recipientDistrict}
                  onValueChange={(value) => {
                    update("recipientDistrict", value ?? "");
                    update("recipientUpazila", "");
                  }}
                >
                  <SelectTrigger id="edit-district">
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    {districts.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-upazila">Recipient upazila</Label>
                <Select
                  value={form.recipientUpazila}
                  onValueChange={(value) => update("recipientUpazila", value ?? "")}
                  disabled={!form.recipientDistrict}
                >
                  <SelectTrigger id="edit-upazila">
                    <SelectValue placeholder="Select upazila" />
                  </SelectTrigger>
                  <SelectContent>
                    {getUpazilas(form.recipientDistrict).map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="edit-hospital">Hospital name</Label>
                <Input
                  id="edit-hospital"
                  required
                  minLength={2}
                  value={form.hospitalName}
                  onChange={(event) => update("hospitalName", event.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="edit-address">Full address</Label>
                <Input
                  id="edit-address"
                  required
                  minLength={4}
                  value={form.fullAddress}
                  onChange={(event) => update("fullAddress", event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-date">Donation date</Label>
                <Input
                  id="edit-date"
                  type="date"
                  required
                  value={form.donationDate}
                  onChange={(event) => update("donationDate", event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-time">Donation time</Label>
                <Input
                  id="edit-time"
                  type="time"
                  required
                  value={form.donationTime}
                  onChange={(event) => update("donationTime", event.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="edit-message">Request message</Label>
                <Textarea
                  id="edit-message"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  value={form.requestMessage}
                  onChange={(event) => update("requestMessage", event.target.value)}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={saving || isClosed}>
                {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                Update donation request
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push(backHref)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
