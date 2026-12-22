"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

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
import { bloodGroups, districts, getUpazilas } from "@/lib/locations";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading, signUp } = useAuth();
  const rawRedirect = searchParams.get("redirect") ?? "/dashboard";
  const redirect =
    rawRedirect.startsWith("/") && !rawRedirect.startsWith("//") ? rawRedirect : "/dashboard";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [bloodGroup, setBloodGroup] = useState("O+");
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [avatar, setAvatar] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(redirect);
  }, [loading, user, redirect, router]);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (!district || !upazila) {
      toast.error("Please select your district and upazila");
      return;
    }

    setSubmitting(true);
    try {
      await signUp({ name, email, password, bloodGroup, district, upazila, avatar });
      toast.success("Account created. Welcome to OneDrop!");
      router.replace(redirect);
    } catch (error) {
      toast.error(messageFrom(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader className="space-y-2">
        <p className="text-sm font-medium text-primary">Create your profile</p>
        <CardTitle className="font-heading text-4xl font-normal tracking-tight">
          Join the donor network
        </CardTitle>
        <CardDescription className="max-w-lg text-[0.9375rem] leading-6">
          Your details help nearby requesters find a matching donor.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-5" onSubmit={handleSubmit}>
          <AvatarUploader name={name} value={avatar} onChange={setAvatar} />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="register-name">Full name</Label>
              <Input
                id="register-name"
                required
                minLength={2}
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Your name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-email">Email</Label>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-password">Password</Label>
              <Input
                id="register-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-confirm">Confirm password</Label>
              <Input
                id="register-confirm"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                placeholder="Repeat your password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="register-blood">Blood group</Label>
              <Select
                value={bloodGroup}
                onValueChange={(value) => setBloodGroup(value ?? "O+")}
              >
                <SelectTrigger id="register-blood">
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
              <Label htmlFor="register-district">District</Label>
              <Select
                value={district}
                onValueChange={(value) => {
                  setDistrict(value ?? "");
                  setUpazila("");
                }}
              >
                <SelectTrigger id="register-district">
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
              <Label htmlFor="register-upazila">Upazila</Label>
              <Select
                value={upazila}
                onValueChange={(value) => setUpazila(value ?? "")}
                disabled={!district}
              >
                <SelectTrigger id="register-upazila">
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

          <Button type="submit" className="w-full" disabled={submitting || loading}>
            {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
            Create account
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            Already registered?{" "}
            <Link
              className="font-medium text-primary hover:underline"
              href={redirect !== "/dashboard" ? `/login?redirect=${encodeURIComponent(redirect)}` : "/login"}
            >
              Sign in
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
