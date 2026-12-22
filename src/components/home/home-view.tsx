"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Clock3,
  HeartPulse,
  MapPin,
  Search,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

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
      <section className="relative overflow-hidden border-b border-border/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 top-10 hidden text-primary/[0.07] lg:block"
        >
          <svg viewBox="0 0 240 320" className="h-[34rem] w-[26rem]" fill="currentColor">
            <path d="M120 10C120 10 28 138 28 206C28 264.5 69.2 308 120 308C170.8 308 212 264.5 212 206C212 138 120 10 120 10Z" />
          </svg>
        </div>
        <div className="container-page relative grid gap-12 py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="max-w-2xl"
          >
            <p className="flex items-center gap-2 text-sm font-medium text-primary">
              <span className="inline-block size-1.5 rounded-full bg-primary" />
              Voluntary blood donation across Bangladesh
            </p>
            <h1 className="mt-6 max-w-[11ch] font-heading text-[clamp(2.8rem,7vw,5.35rem)] leading-[0.95] tracking-[-0.035em] text-foreground">
              {content.heroTitle}
            </h1>
            <p className="mt-6 max-w-[34rem] text-[1.0625rem] leading-8 text-muted-foreground sm:text-lg">
              {content.heroSubtitle}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LinkButton size="lg" href="/register">
                Become a donor
                <ArrowRight className="size-4" />
              </LinkButton>
              <LinkButton size="lg" variant="outline" href="/search">
                <Search className="size-4" />
                Search donors
              </LinkButton>
              <LinkButton
                size="lg"
                variant="ghost"
                href="/dashboard/create-request"
                className="text-foreground/80"
              >
                Post a blood request
              </LinkButton>
            </div>
            <div className="mt-10 grid gap-x-8 gap-y-3 border-t border-border/80 pt-6 sm:grid-cols-2">
              {content.featuredItems.map((item) => (
                <p key={item} className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-signal/70" />
                  <span>{item}</span>
                </p>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: "easeOut" }}
            className="lg:pb-2"
          >
            <Card className="border-border/90 bg-card/95 shadow-[0_24px_60px_-32px_rgba(30,43,43,0.28)]">
              <CardHeader className="border-b border-border/70 pb-5">
                <p className="text-[0.8125rem] font-medium tracking-wide text-muted-foreground">
                  Find help nearby
                </p>
                <CardTitle className="font-heading text-[2rem] leading-none tracking-tight text-foreground font-normal">
                  Search blood requests
                </CardTitle>
                <CardDescription className="max-w-sm text-[0.9375rem] leading-6">
                  Choose a district and blood group to see who needs support right now.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-5">
                <form className="grid gap-4 sm:grid-cols-2" onSubmit={handleSearch}>
                  <div className="space-y-2">
                    <Label htmlFor="home-district">District</Label>
                    <Select value={district} onValueChange={(value) => setDistrict(value ?? "")}>
                      <SelectTrigger id="home-district" className="w-full">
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
                      <SelectTrigger id="home-blood" className="w-full">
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
                  <Button type="submit" size="lg" className="sm:col-span-2">
                    Search requests
                    <ArrowRight className="size-4" />
                  </Button>
                </form>
                <p className="mt-4 text-[0.8125rem] leading-6 text-muted-foreground">
                  Every listing is posted by a real person or volunteer in the community.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="flex flex-col gap-5 border-b border-border/80 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-primary">People who need blood now</p>
            <h2 className="mt-3 font-heading text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              Urgent requests
            </h2>
            <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">
              Recent requests from across Bangladesh. If you are a match, open the full list and
              respond through your account.
            </p>
          </div>
          <LinkButton variant="outline" href="/donation-requests" className="self-start sm:self-auto">
            View all requests
            <ArrowRight className="size-4" />
          </LinkButton>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {loading ? (
            Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-52 w-full rounded-2xl" />
            ))
          ) : requests.length ? (
            requests.slice(0, 6).map((request) => (
              <Card
                key={request.id}
                className="group transition-colors duration-150 hover:border-primary/25 hover:bg-[#fbfdfc]"
              >
                <CardHeader className="gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex min-w-12 items-center justify-center rounded-md bg-primary/[0.08] px-2.5 py-1.5 text-sm font-semibold tracking-wide text-primary">
                        {request.bloodGroup}
                      </span>
                      <span className="text-[0.8125rem] text-muted-foreground">
                        Needed on {request.date}
                      </span>
                    </div>
                  </div>
                  <div>
                    <CardTitle className="text-[1.15rem] font-semibold tracking-tight">
                      {request.recipientName}
                    </CardTitle>
                    <CardDescription className="mt-2 flex items-start gap-2 text-[0.9375rem] leading-6">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground/80" />
                      <span>
                        {request.upazila}, {request.district}
                      </span>
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-4 border-t border-border/70 pt-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <Clock3 className="size-4" />
                    {request.time}
                  </span>
                  <LinkButton
                    size="sm"
                    variant="ghost"
                    href={`/donation-requests?bloodGroup=${encodeURIComponent(request.bloodGroup)}&district=${encodeURIComponent(request.district)}&upazila=${encodeURIComponent(request.upazila)}`}
                    className="px-0 text-foreground hover:bg-transparent hover:text-primary"
                  >
                    View request
                    <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </LinkButton>
                </CardContent>
              </Card>
            ))
          ) : (
            <Card className="md:col-span-2 xl:col-span-3">
              <CardContent className="py-12 text-center text-muted-foreground">
                No urgent requests at the moment. Check back soon.
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <section className="border-y border-border/80 bg-[#eef3f2]">
        <div className="container-page grid gap-10 py-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16 lg:py-20">
          <div className="max-w-md">
            <p className="text-sm font-medium text-signal">How it works</p>
            <h2 className="mt-3 font-heading text-4xl leading-[1.05] tracking-tight sm:text-5xl">
              A simple path from request to donation.
            </h2>
            <p className="mt-5 text-base leading-8 text-muted-foreground">{content.aboutText}</p>
          </div>
          <div className="grid gap-0 border-t border-border/80">
            {[
              {
                icon: ShieldCheck,
                title: "Create your donor profile",
                body: "Share your blood group and location so nearby requests can find you.",
              },
              {
                icon: Search,
                title: "Find a matching request",
                body: "Filter urgent requests by district, upazila and blood group.",
              },
              {
                icon: HeartPulse,
                title: "Donate and track",
                body: "Volunteer or requester updates the status from donation to completion.",
              },
            ].map((step, index) => (
              <div
                key={step.title}
                className="grid gap-4 border-b border-border/80 py-6 sm:grid-cols-[auto_1fr] sm:gap-6"
              >
                <div className="flex items-start gap-4">
                  <span className="font-heading text-3xl leading-none text-primary/80">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="mt-0.5 flex size-10 items-center justify-center rounded-full bg-background text-signal ring-1 ring-border/80">
                    <step.icon className="size-[1.1rem]" />
                  </span>
                </div>
                <div>
                  <h3 className="font-sans text-lg font-semibold tracking-tight text-foreground">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-[0.9375rem] leading-7 text-muted-foreground">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
