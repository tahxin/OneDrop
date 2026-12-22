"use client";

import { useEffect, useState } from "react";
import { Loader2, Pencil } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/dashboard/page-header";
import { messageFrom, useAuth } from "@/components/providers/auth-provider";
import { AvatarUploader } from "@/components/upload/avatar-uploader";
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
import { apiFetch } from "@/lib/api";
import { bloodGroups, districts, getUpazilas } from "@/lib/locations";
import type { User } from "@/lib/types";

export function ProfileForm() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup ?? "O+");
  const [district, setDistrict] = useState(user?.district ?? "");
  const [upazila, setUpazila] = useState(user?.upazila ?? "");
  const [avatar, setAvatar] = useState(user?.avatar ?? "");
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setBloodGroup(user.bloodGroup);
    setDistrict(user.district);
    setUpazila(user.upazila);
    setAvatar(user.avatar);
  }, [user]);

  function handleCancel() {
    if (user) {
      setName(user.name);
      setBloodGroup(user.bloodGroup);
      setDistrict(user.district);
      setUpazila(user.upazila);
      setAvatar(user.avatar);
    }
    setEditing(false);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, string> = { name, bloodGroup, district, upazila };
      if (avatar) payload.avatar = avatar;
      const response = await apiFetch<User>("/api/me", {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setUser(response.data);
      setEditing(false);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Your profile"
        description="Keep your donation details accurate."
        actions={
          editing ? null : (
            <Button type="button" variant="outline" onClick={() => setEditing(true)}>
              <Pencil className="size-4" />
              Edit
            </Button>
          )
        }
      />
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Personal information</CardTitle>
          <CardDescription>
            {editing
              ? "Update your details and save to return to the read-only view."
              : "Your profile is read-only. Click Edit above to update it."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <AvatarUploader name={name} value={avatar} onChange={setAvatar} disabled={!editing} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Full name</Label>
                <Input
                  id="profile-name"
                  required
                  minLength={2}
                  disabled={!editing}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-email">Email</Label>
                <Input id="profile-email" value={user?.email ?? ""} disabled readOnly />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-blood">Blood group</Label>
                <Select
                  value={bloodGroup}
                  disabled={!editing}
                  onValueChange={(value) => setBloodGroup(value ?? "O+")}
                >
                  <SelectTrigger id="profile-blood">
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
                <Label htmlFor="profile-district">District</Label>
                <Select
                  value={district}
                  disabled={!editing}
                  onValueChange={(value) => {
                    setDistrict(value ?? "");
                    setUpazila("");
                  }}
                >
                  <SelectTrigger id="profile-district">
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
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="profile-upazila">Upazila</Label>
                <Select
                  value={upazila}
                  onValueChange={(value) => setUpazila(value ?? "")}
                  disabled={!editing || !district}
                >
                  <SelectTrigger id="profile-upazila">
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
            </div>
            {editing ? (
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                  Save changes
                </Button>
                <Button type="button" variant="outline" onClick={handleCancel}>
                  Cancel
                </Button>
              </div>
            ) : null}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
