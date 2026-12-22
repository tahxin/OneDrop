"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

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
import { Textarea } from "@/components/ui/textarea";
import { apiFetch } from "@/lib/api";
import { bloodGroups, districts, getUpazilas } from "@/lib/locations";
import type { DonationRequest } from "@/lib/types";

export function CreateRequestForm() {
  const router = useRouter();
  const { user } = useAuth();
  const [recipientName, setRecipientName] = useState("");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [hospitalName, setHospitalName] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup ?? "O+");
  const [donationDate, setDonationDate] = useState("");
  const [donationTime, setDonationTime] = useState("");
  const [requestMessage, setRequestMessage] = useState("");
  const [minDate, setMinDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setMinDate(new Date().toISOString().slice(0, 10));
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!district || !upazila) {
      toast.error("Please select a district and upazila");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch<DonationRequest>("/api/donation-requests", {
        method: "POST",
        body: JSON.stringify({
          recipientName,
          recipientDistrict: district,
          recipientUpazila: upazila,
          hospitalName,
          fullAddress,
          bloodGroup,
          donationDate,
          donationTime,
          requestMessage,
        }),
      });
      toast.success("Donation request submitted");
      router.push("/dashboard/my-donation-requests");
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Create a donation request"
        description="Share the details donors need to help."
      />
      <Card className="max-w-4xl">
        <CardHeader>
          <CardTitle>Request details</CardTitle>
          <CardDescription>Fields marked by the form are required.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="requester-name">Requester name</Label>
                <Input id="requester-name" value={user?.name ?? ""} readOnly />
              </div>
              <div className="space-y-2">
                <Label htmlFor="requester-email">Requester email</Label>
                <Input id="requester-email" value={user?.email ?? ""} readOnly />
              </div>
              <div className="space-y-2">
                <Label htmlFor="recipient-name">Recipient name</Label>
                <Input
                  id="recipient-name"
                  required
                  minLength={2}
                  value={recipientName}
                  onChange={(event) => setRecipientName(event.target.value)}
                  placeholder="Patient or recipient name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="request-blood">Blood group</Label>
                <Select
                  value={bloodGroup}
                  onValueChange={(value) => setBloodGroup(value ?? "O+")}
                >
                  <SelectTrigger id="request-blood">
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
                <Label htmlFor="request-district">Recipient district</Label>
                <Select
                  value={district}
                  onValueChange={(value) => {
                    setDistrict(value ?? "");
                    setUpazila("");
                  }}
                >
                  <SelectTrigger id="request-district">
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
                <Label htmlFor="request-upazila">Recipient upazila</Label>
                <Select
                  value={upazila}
                  onValueChange={(value) => setUpazila(value ?? "")}
                  disabled={!district}
                >
                  <SelectTrigger id="request-upazila">
                    <SelectValue placeholder={district ? "Select upazila" : "Choose a district first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {getUpazilas(district).map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="hospital">Hospital name</Label>
                <Input
                  id="hospital"
                  required
                  minLength={2}
                  value={hospitalName}
                  onChange={(event) => setHospitalName(event.target.value)}
                  placeholder="Hospital or medical centre"
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="full-address">Full address</Label>
                <Input
                  id="full-address"
                  required
                  minLength={4}
                  value={fullAddress}
                  onChange={(event) => setFullAddress(event.target.value)}
                  placeholder="Ward, road, house or detailed location"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="donation-date">Donation date</Label>
                <Input
                  id="donation-date"
                  type="date"
                  required
                  min={minDate}
                  value={donationDate}
                  onChange={(event) => setDonationDate(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="donation-time">Donation time</Label>
                <Input
                  id="donation-time"
                  type="time"
                  required
                  value={donationTime}
                  onChange={(event) => setDonationTime(event.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="request-message">Request message</Label>
                <Textarea
                  id="request-message"
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  value={requestMessage}
                  onChange={(event) => setRequestMessage(event.target.value)}
                  placeholder="Explain the need and any important details"
                />
              </div>
            </div>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
              Submit request
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
