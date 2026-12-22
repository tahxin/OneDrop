"use client";

import { useRef, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buttonVariants } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";

interface AvatarUploaderProps {
  value?: string;
  onChange: (url: string) => void;
  name?: string;
  disabled?: boolean;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function AvatarUploader({
  value,
  onChange,
  name = "User",
  disabled = false,
}: AvatarUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Please choose an image smaller than 2 MB");
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error("Could not read image"));
        reader.readAsDataURL(file);
      });

      const response = await apiFetch<{ url: string }>("/api/upload/avatar", {
        method: "POST",
        body: JSON.stringify({ image: dataUrl, name }),
      });
      onChange(response.data.url);
      toast.success(response.message ?? "Avatar uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Avatar upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex items-center gap-4">
      <Avatar className="size-16">
        {value ? <AvatarImage src={value} alt="Profile preview" /> : null}
        <AvatarFallback>{initials(name) || "U"}</AvatarFallback>
      </Avatar>
      {disabled ? null : (
        <div className="space-y-2">
          <label htmlFor="avatar-upload" className={buttonVariants({ variant: "outline" })}>
            {uploading ? <Loader2 className="size-4 animate-spin" /> : <ImagePlus className="size-4" />}
            {uploading ? "Uploading..." : "Choose photo"}
          </label>
          <input
            ref={inputRef}
            id="avatar-upload"
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(event) => void handleFile(event.target.files?.[0])}
          />
          <p className="text-xs text-muted-foreground">PNG or JPG, up to 2 MB.</p>
        </div>
      )}
    </div>
  );
}
