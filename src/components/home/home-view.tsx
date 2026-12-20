"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Clock3,
  Droplets,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LinkButton } from "@/components/ui/link-button";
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
import { apiFetch } from "@/lib/api";
import { bloodGroups, districts } from "@/lib/locations";
import type { PublicDonation } from "@/lib/types";

interface SiteContents {
  heroTitle?: string;
  heroSubtitle?: string;
  featuredItems?: string[];
  aboutText?: string;
}

const fallbackContent: Required<SiteContents> = {
  heroTitle: "Give blood. Give hope.",
  heroSubtitle:
    "OneDrop connects voluntary donors with people who need blood across Bangladesh.",
  featuredItems: ["Verified donors near you", "Fast emergency requests", "Simple donation tracking"],
  aboutText:
    "OneDrop is a community-powered platform making blood donation simpler, safer and more connected.",
};

export function HomeView() {
  const router = useRouter();
  const [content, setContent] = useState<Required<SiteContents>>(fallbackContent);
  const [district, setDistrict] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [requests, setRequests] = useState<PublicDonation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<SiteContents>("/api/site-contents", { auth: false }),
      apiFetch<PublicDonation[]>("/api/donation-requests/public", { auth: false }),
    ])
      .then(([contentsResponse, requestsResponse]) => {
        setContent({
          heroTitle: contentsResponse.data.heroTitle ?? fallbackContent.heroTitle,
          heroSubtitle: contentsResponse.data.heroSubtitle ?? fallbackContent.heroSubtitle,
          featuredItems: contentsResponse.data.featuredItems ?? fallbackContent.featuredItems,
          aboutText: contentsResponse.data.aboutText ?? fallbackContent.aboutText,
        });
        setRequests(requestsResponse.data);
      })
      .catch(() => {
        toast.error("Some content could not be loaded. Showing defaults.");
      })
      .finally(() => setLoading(false));
  }, []);

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (district) params.set("district", district);
    if (bloodGroup) params.set("bloodGroup", bloodGroup);
    router.push(`/donation-requests${params.size ? `?${params.toString()}` : ""}`);
  }

  return (
    <main className="flex-1">
      <section className="relative overflow-hidden border-b border-border/70 bg-gradient-to-b from-primary/10 via-background to-background">
        <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-primary/15 blur-3xl" />
        <div className="container-page relative grid gap-10 py-16 lg:grid-cols-2 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col justify-center"
          >
            <Badge className="w-fit gap-1.5 bg-secondary text-secondary-foreground">
              <Droplets className="size-3.5" />
              Voluntary blood donation network
            </Badge>
            <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              {content.heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">{content.heroSubtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton size="lg" href="/register">
                Join as a donor <ArrowRight className="size-4" />
              </LinkButton>
              <LinkButton size="lg" variant="outline" href="/search">
                <Search className="size-4" />
                Search donors
              </LinkButton>
              <LinkButton size="lg" variant="ghost" href="/dashboard/create-request">
                Request blood
              </LinkButton>
            </div>
            <ul className="mt-8 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              {content.featuredItems.map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <BadgeCheck className="size-4 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.12 }}
          >
            <Card className="shadow-xl shadow-primary/5">
              <CardHeader>
                <CardTitle>Find a donation request</CardTitle>
                <CardDescription>Search by location and blood group.</CardDescription>
              </CardHeader>
              <CardContent>
                <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSearch}>
                  <div className="space-y-2">
                    <Label htmlFor="home-district">District</Label>
                    <Select value={district} onValueChange={(value) => setDistrict(value ?? "")}>
                      <SelectTrigger id="home-district">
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
                    <Label htmlFor="home-blood">Blood group</Label>
                    <Select
                      value={bloodGroup}
                      onValueChange={(value) => setBloodGroup(value ?? "")}
                    >
                      <SelectTrigger id="home-blood">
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
                  <Button type="submit" className="sm:col-span-2">
                    <Search className="size-4" />
                    Search requests
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <section className="container-page py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl">Urgent requests</h2>
            <p className="mt-2 text-muted-foreground">People near you who need blood right now.</p>
          </div>
          <LinkButton variant="outline" href="/donation-requests">
            View all requests <ArrowRight className="size-4" />
          </LinkButton>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-44 w-full rounded-xl" />
            ))
          ) : requests.length ? (
            requests.slice(0, 6).map((request) => (
              <Card key={request.id} className="transition hover:-translate-y-0.5 hover:shadow-lg">
                <CardHeader>
                  <div className="flex items-center justify-between gap-3">
                    <Badge variant="secondary">{request.bloodGroup}</Badge>
                    <span className="text-xs text-muted-foreground">{request.date}</span>
                  </div>
                  <CardTitle className="text-xl">{request.recipientName}</CardTitle>
                  <CardDescription>
                    <MapPin className="mr-1 inline size-3.5" />
                    {request.upazila}, {request.district}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Clock3 className="size-4" /> {request.time}
                  </span>
                  <LinkButton size="sm" variant="ghost" href="/donation-requests">
                    View details
                  </LinkButton>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="md:col-span-2 lg:col-span-3">
              <CardContent className="py-10 text-center text-muted-foreground">
                No urgent requests at the moment. Check back soon.
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <section className="border-y border-border/70 bg-card/50 py-16">
        <div className="container-page grid gap-8 lg:grid-cols-3">
          <div>
            <h2 className="text-3xl">How OneDrop works</h2>
            <p className="mt-3 text-muted-foreground">{content.aboutText}</p>
          </div>
          {[
            { icon: ShieldCheck, title: "Create your donor profile", body: "Share your blood group and location so nearby requests can find you." },
            { icon: Search, title: "Find a matching request", body: "Filter urgent requests by district, upazila and blood group." },
            { icon: HeartPulse, title: "Donate and track", body: "Volunteer or requester updates the status from donation to completion." },
          ].map((step, index) => (
            <Card key={step.title}>
              <CardHeader>
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <step.icon className="size-5" />
                </span>
                <CardTitle className="mt-3 text-lg">
                  {index + 1}. {step.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-sm text-muted-foreground">{step.body}</CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
