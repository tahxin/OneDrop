"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { messageFrom } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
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

interface EditRequestDialogProps {
  request: DonationRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}

export function EditRequestDialog({
  request,
  open,
  onOpenChange,
  onSaved,
}: EditRequestDialogProps) {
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
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!request) return;
    setForm({
      recipientName: request.recipientName,
      bloodGroup: request.bloodGroup,
      recipientDistrict: request.recipientDistrict,
      recipientUpazila: request.recipientUpazila,
      hospitalName: request.hospitalName,
      fullAddress: request.fullAddress,
      donationDate: request.donationDate,
      donationTime: request.donationTime,
      requestMessage: request.requestMessage,
    });
  }, [request]);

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
      onOpenChange(false);
      onSaved();
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit donation request</DialogTitle>
          <DialogDescription>Update the details donors will see.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="edit-recipient">Recipient name</Label>
            <Input
              id="edit-recipient"
              required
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
            <Label htmlFor="edit-district">District</Label>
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
            <Label htmlFor="edit-upazila">Upazila</Label>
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
            <Label htmlFor="edit-hospital">Hospital</Label>
            <Input
              id="edit-hospital"
              required
              value={form.hospitalName}
              onChange={(event) => update("hospitalName", event.target.value)}
            />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="edit-address">Full address</Label>
            <Input
              id="edit-address"
              required
              value={form.fullAddress}
              onChange={(event) => update("fullAddress", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-date">Date</Label>
            <Input
              id="edit-date"
              type="date"
              required
              value={form.donationDate}
              onChange={(event) => update("donationDate", event.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-time">Time</Label>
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
              rows={3}
              value={form.requestMessage}
              onChange={(event) => update("requestMessage", event.target.value)}
            />
          </div>
          <DialogFooter className="sm:col-span-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
