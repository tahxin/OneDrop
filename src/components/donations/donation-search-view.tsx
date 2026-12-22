"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Droplets, MapPin, Search } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch, apiFetchRaw } from "@/lib/api";
import { bloodGroups, districts, getUpazilas } from "@/lib/locations";
import type { PublicDonation } from "@/lib/types";

export function DonationSearchView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const query = searchParams.toString();

  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [items, setItems] = useState<PublicDonation[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");

  useEffect(() => {
    setDistrict(searchParams.get("district") ?? "");
    setUpazila(searchParams.get("upazila") ?? "");
    setBloodGroup(searchParams.get("bloodGroup") ?? "");
  }, [query, searchParams]);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const response = await apiFetch<PublicDonation[]>(
          `/api/donation-requests/public${query ? `?${query}` : ""}`,
          { auth: false },
        );
        setItems(response.data);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Search failed");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [query]);

  function applyFilters(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (district) params.set("district", district);
    if (upazila) params.set("upazila", upazila);
    if (bloodGroup) params.set("bloodGroup", bloodGroup);
    router.replace(`/donation-requests${params.size ? `?${params.toString()}` : ""}`);
  }

  async function donate(id: string) {
    if (!user) {
      const target = `/donation-requests${query ? `?${query}` : ""}`;
      router.push(`/login?redirect=${encodeURIComponent(target)}`);
      return;
    }

    setBusyId(id);
    try {
      await apiFetchRaw(`/api/donation-requests/${id}/donate`, { method: "POST" });
      toast.success("You were assigned as donor. Check your dashboard.");
      router.push("/dashboard/donations");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Donation could not be recorded");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="space-y-8">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-primary">Find a request</p>
        <h1 className="mt-3 font-heading text-4xl leading-[1.05] tracking-tight sm:text-5xl">
          Find donation requests
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Browse urgent requests and volunteer to donate near you.
        </p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <form className="grid gap-4 sm:grid-cols-4" onSubmit={applyFilters}>
            <div className="space-y-2">
              <Label htmlFor="search-district">District</Label>
              <Select
                value={district}
                onValueChange={(value) => {
                  setDistrict(value ?? "");
                  setUpazila("");
                }}
              >
                <SelectTrigger id="search-district">
                  <SelectValue placeholder="All districts" />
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
              <Label htmlFor="search-upazila">Upazila</Label>
              <Select
                value={upazila}
                onValueChange={(value) => setUpazila(value ?? "")}
                disabled={!district}
              >
                <SelectTrigger id="search-upazila">
                  <SelectValue placeholder="All upazilas" />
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
            <div className="space-y-2">
              <Label htmlFor="search-blood">Blood group</Label>
              <Select
                value={bloodGroup}
                onValueChange={(value) => setBloodGroup(value ?? "")}
              >
                <SelectTrigger id="search-blood">
                  <SelectValue placeholder="Any group" />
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
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                <Search className="size-4" />
                Search
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Skeleton key={index} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : items.length ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <Card key={item.id} className="transition hover:-translate-y-0.5 hover:shadow-lg">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge className="gap-1">
                    <Droplets className="size-3" />
                    {item.bloodGroup}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{item.date}</span>
                </div>
                <CardTitle className="text-lg">{item.recipientName}</CardTitle>
                <CardDescription className="flex items-center gap-1.5">
                  <MapPin className="size-3.5" />
                  {item.upazila}, {item.district}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Preferred time: {item.time}</p>
                <Button
                  className="mt-4 w-full"
                  size="sm"
                  disabled={busyId === item.id}
                  onClick={() => void donate(item.id)}
                >
                  I can donate
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No matching urgent requests. Try a different filter.
          </CardContent>
        </Card>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Want to request blood?{" "}
        <Link className="font-medium text-primary hover:underline" href="/dashboard/create-request">
          Create a request
        </Link>
      </p>
    </div>
  );
}
