"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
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
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [avatar, setAvatar] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setBloodGroup(user.bloodGroup);
    setDistrict(user.district);
    setUpazila(user.upazila);
    setAvatar(user.avatar);
  }, [user]);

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
      toast.success("Profile updated");
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Your profile" description="Keep your donation details accurate." />
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Personal information</CardTitle>
          <CardDescription>Email and role are managed by the server.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <AvatarUploader name={name} value={avatar} onChange={setAvatar} />
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Full name</Label>
                <Input
                  id="profile-name"
                  required
                  minLength={2}
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-email">Email</Label>
                <Input id="profile-email" value={user?.email ?? ""} disabled />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-blood">Blood group</Label>
                <Select
                  value={bloodGroup}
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
                  disabled={!district}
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
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : null}
              Save changes
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
