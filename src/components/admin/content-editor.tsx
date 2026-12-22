"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { PageHeader } from "@/components/dashboard/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, apiFetchRaw } from "@/lib/api";

type SiteContents = Record<string, string | string[]>;

const stringKeys = [
  { key: "heroTitle", label: "Hero title" },
  { key: "heroSubtitle", label: "Hero subtitle" },
  { key: "aboutText", label: "About text" },
  { key: "contactPhone", label: "Contact phone" },
  { key: "contactEmail", label: "Contact email" },
];

export function ContentEditor() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const response = await apiFetch<SiteContents>("/api/admin/site-contents");
        const next: Record<string, string> = {};
        for (const [key, value] of Object.entries(response.data)) {
          next[key] = Array.isArray(value) ? value.join("\n") : value;
        }
        setValues(next);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Content could not be loaded");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      for (const [key, value] of Object.entries(values)) {
        const payloadValue =
          key === "featuredItems"
            ? value
                .split("\n")
                .map((item) => item.trim())
                .filter(Boolean)
            : value.trim();
        await apiFetchRaw(`/api/admin/site-contents/${key}`, {
          method: "PATCH",
          body: JSON.stringify({ value: payloadValue }),
        });
      }
      toast.success("Site content updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Save failed");
    } finally {
      setSaving(false);
    }
  }

  return (
    <ProtectedRoute roles={["admin"]}>
      <div className="space-y-6">
        <PageHeader
          title="Site content"
          description="Edit the text shown in the homepage hero and contact sections."
        />
        <Card className="max-w-3xl">
          <CardHeader>
            <CardTitle>Editable content</CardTitle>
            <CardDescription>Changes appear on the public pages after a refresh.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading content...</p>
            ) : (
              <form className="space-y-4" onSubmit={handleSubmit}>
                {stringKeys.map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label htmlFor={`content-${field.key}`}>{field.label}</Label>
                    {field.key === "aboutText" || field.key === "heroSubtitle" ? (
                      <Textarea
                        id={`content-${field.key}`}
                        rows={3}
                        value={values[field.key] ?? ""}
                        onChange={(event) =>
                          setValues((current) => ({
                            ...current,
                            [field.key]: event.target.value,
                          }))
                        }
                      />
                    ) : (
                      <Input
                        id={`content-${field.key}`}
                        value={values[field.key] ?? ""}
                        onChange={(event) =>
                          setValues((current) => ({
                            ...current,
                            [field.key]: event.target.value,
                          }))
                        }
                      />
                    )}
                  </div>
                ))}
                <div className="space-y-2">
                  <Label htmlFor="content-featured">Featured items (one per line)</Label>
                  <Textarea
                    id="content-featured"
                    rows={4}
                    value={values.featuredItems ?? ""}
                    onChange={(event) =>
                      setValues((current) => ({
                        ...current,
                        featuredItems: event.target.value,
                      }))
                    }
                  />
                </div>
                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="size-4 animate-spin" /> : null}
                  Save content
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
