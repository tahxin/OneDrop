"use client";

import { useState } from "react";
import Image from "next/image";
import { Search, Droplets, MapPin, UserRound } from "lucide-react";
import { toast } from "sonner";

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
import { apiFetch } from "@/lib/api";
import { bloodGroups, districts, getUpazilas } from "@/lib/locations";

type DonorResult = {
  id: string;
  name: string;
  avatar: string;
  bloodGroup: string;
  district: string;
  upazila: string;
};

export function DonorSearchView() {
  const [district, setDistrict] = useState("");
  const [upazila, setUpazila] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [results, setResults] = useState<DonorResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  async function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!bloodGroup && !district && !upazila) {
      toast.error("Select at least one filter before searching.");
      return;
    }

    const params = new URLSearchParams();
    if (bloodGroup) params.set("bloodGroup", bloodGroup);
    if (district) params.set("district", district);
    if (upazila) params.set("upazila", upazila);

    setLoading(true);
    setHasSearched(true);
    try {
      const response = await apiFetch<DonorResult[]>(`/api/donors/search?${params.toString()}`, {
        auth: false,
      });
      setResults(response.data);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not search donors");
      setResults([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container-page max-w-6xl space-y-8 py-10 sm:py-12">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-primary">Find donors</p>
        <h1 className="mt-3 font-heading text-4xl leading-[1.05] tracking-tight sm:text-5xl">
          Search blood donors
        </h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          Choose a blood group and location to find active OneDrop donors who are available to help.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search donors</CardTitle>
          <CardDescription>
            Results appear after you search. Select blood group, district, upazila, or any combination.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-4 md:grid-cols-4" onSubmit={handleSearch}>
            <div className="space-y-2">
              <Label htmlFor="bloodGroup">Blood group</Label>
              <Select value={bloodGroup} onValueChange={(value) => setBloodGroup(value ?? "")}>
                <SelectTrigger id="bloodGroup">
                  <SelectValue placeholder="Select blood group" />
                </SelectTrigger>
                <SelectContent>
                  {bloodGroups.map((group) => (
                    <SelectItem key={group} value={group}>
                      {group}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="district">District</Label>
              <Select
                value={district}
                onValueChange={(value) => {
                  setDistrict(value ?? "");
                  setUpazila("");
                }}
              >
                <SelectTrigger id="district">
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
              <Label htmlFor="upazila">Upazila</Label>
              <Select value={upazila} onValueChange={(value) => setUpazila(value ?? "")}>
                <SelectTrigger id="upazila">
                  <SelectValue placeholder="Select upazila" />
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

            <div className="flex items-end">
              <Button type="submit" className="w-full" disabled={loading}>
                <Search className="size-4" />
                {loading ? "Searching..." : "Search"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold">Donor results</h2>
          {hasSearched ? <Badge variant="secondary">{results.length} found</Badge> : null}
        </div>

        {!hasSearched ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              Use the search form above to find donors. No donor data is shown before searching.
            </CardContent>
          </Card>
        ) : null}

        {hasSearched && !loading && results.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center text-muted-foreground">
              No active donors matched your search. Try a nearby district or a different blood group.
            </CardContent>
          </Card>
        ) : null}

        {hasSearched && results.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((donor) => (
              <Card key={donor.id}>
                <CardContent className="flex items-start gap-4 pt-6">
                  <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary/10 text-primary">
                    {donor.avatar ? (
                      <Image
                        src={donor.avatar}
                        alt={donor.name}
                        width={48}
                        height={48}
                        unoptimized
                        className="size-full object-cover"
                      />
                    ) : (
                      <UserRound className="size-5" />
                    )}
                  </div>
                  <div className="min-w-0 space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold">{donor.name || "OneDrop donor"}</p>
                      <Badge>{donor.bloodGroup || "Unknown"}</Badge>
                    </div>
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <MapPin className="size-4 shrink-0" />
                      <span className="truncate">
                        {[donor.upazila, donor.district].filter(Boolean).join(", ") || "Location not set"}
                      </span>
                    </p>
                    <p className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Droplets className="size-3.5 shrink-0" />
                      Active donor profile
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
