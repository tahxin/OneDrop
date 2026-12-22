"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail, PhoneCall } from "lucide-react";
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
}

export function ContactSection() {
  const [content, setContent] = useState<PublicContent>({});
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch<PublicContent>("/api/site-contents", { auth: false })
      .then((response) => setContent(response.data))
      .catch(() => undefined);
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
    <section id="contact" className="container-page py-16 sm:py-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="max-w-md">
          <p className="text-sm font-medium text-primary">Contact Us</p>
          <h2 className="mt-3 font-heading text-4xl leading-[1.05] tracking-tight sm:text-5xl">
            Talk to the OneDrop team.
          </h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Questions about donating, requesting blood, or partnering with us? Send a message and we
            will get back to you.
          </p>
          <div className="mt-6 space-y-3 text-sm">
            <a
              className="flex items-center gap-3 font-medium text-foreground hover:text-primary"
              href={`tel:${(content.contactPhone ?? "+880 1700 000000").replace(/[^+\d]/g, "")}`}
            >
              <PhoneCall className="size-4 text-primary" />
              {content.contactPhone ?? "+880 1700 000000"}
            </a>
            <a
              className="flex items-center gap-3 break-all font-medium text-foreground hover:text-primary"
              href={`mailto:${content.contactEmail ?? "hello@onedrop.example"}`}
            >
              <Mail className="size-4 text-primary" />
              {content.contactEmail ?? "hello@onedrop.example"}
            </a>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Send us a message</CardTitle>
            <CardDescription>All fields are required.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="home-contact-name">Your name</Label>
                  <Input
                    id="home-contact-name"
                    required
                    minLength={2}
                    maxLength={80}
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="home-contact-email">Email</Label>
                  <Input
                    id="home-contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="home-contact-message">Message</Label>
                <Textarea
                  id="home-contact-message"
                  required
                  minLength={5}
                  maxLength={2000}
                  rows={5}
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
    </section>
  );
}
