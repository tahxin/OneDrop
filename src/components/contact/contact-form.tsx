"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail, MapPin, PhoneCall } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, apiFetchRaw } from "@/lib/api";

interface PublicContent {
  contactPhone?: string;
  contactEmail?: string;
  aboutText?: string;
}

export function ContactForm() {
  const [content, setContent] = useState<PublicContent>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const response = await apiFetch<PublicContent>("/api/site-contents", { auth: false });
        setContent(response.data);
      } catch {
        toast.error("Contact details could not be loaded");
      }
    }
    void load();
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await apiFetchRaw("/api/contact", {
        method: "POST",
        body: JSON.stringify({ name, email, message }),
        auth: false,
      });
      toast.success("Thanks! Your message reached the OneDrop team.");
      setName("");
      setEmail("");
      setMessage("");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Message could not be sent");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="container-page flex-1 space-y-8 py-10 sm:py-12">
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-primary">Get in touch</p>
        <h1 className="mt-3 font-heading text-4xl leading-[1.05] tracking-tight sm:text-5xl">
          Contact OneDrop
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
          Ask a question, report an issue, or suggest how we can improve the donation network.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <Card className="h-fit">
          <CardHeader>
            <CardTitle>Reach us directly</CardTitle>
            <CardDescription>
              {content.aboutText ??
                "Our team reviews messages and responds as soon as possible."}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
                        <a className="flex items-center gap-3 hover:text-foreground" href={"tel:" + (content.contactPhone ?? "+8801700000000").replace(/[^+\d]/g, "")}>
              <PhoneCall className="size-4 text-primary" />
              {content.contactPhone ?? "+880 1700 000000"}
            </a>
            <a className="flex items-center gap-3 break-all hover:text-foreground" href={"mailto:" + (content.contactEmail ?? "hello@onedrop.example")}>
              <Mail className="size-4 text-primary" />
              {content.contactEmail ?? "hello@onedrop.example"}
            </a>
            <p className="flex items-start gap-3 text-muted-foreground">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              Bangladesh - Community-run voluntary donation platform
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Send a message</CardTitle>
            <CardDescription>All fields are required.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="contact-name">Your name</Label>
                  <Input
                    id="contact-name"
                    required
                    minLength={2}
                    maxLength={80}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-message">Message</Label>
                <Textarea
                  id="contact-message"
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={6}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  placeholder="How can we help?"
                />
              </div>
              <Button type="submit" disabled={submitting}>
                {submitting ? <Loader2 className="size-4 animate-spin" /> : null}
                Send message
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
