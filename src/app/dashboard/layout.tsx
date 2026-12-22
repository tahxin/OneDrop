"use client";

import Link from "next/link";
import { Droplets, LogOut } from "lucide-react";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, signOut } = useAuth();

  async function handleSignOut() {
    await signOut();
    window.location.replace("/");
  }

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full flex-col lg:flex-row">
        <aside className="border-b border-border/80 bg-card/40 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
          <div className="space-y-5 p-4 lg:p-5">
            <Link href="/" className="flex items-center gap-2.5 text-foreground">
              <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                <Droplets className="size-4" />
              </span>
              <span className="font-heading text-2xl leading-none tracking-tight">OneDrop</span>
            </Link>
            <div className="space-y-2">
              <p className="font-heading text-xl tracking-tight text-foreground">Dashboard</p>
              {user ? (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="truncate">{user.name}</span>
                  <Badge variant="secondary" className="capitalize">
                    {user.role}
                  </Badge>
                </div>
              ) : null}
            </div>
            <DashboardNav />
            <div className="space-y-1 border-t border-border/70 pt-4">
              <Link
                href="/"
                className="block rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                Back to site
              </Link>
              <Button
                type="button"
                variant="ghost"
                className="w-full justify-start"
                onClick={() => void handleSignOut()}
              >
                <LogOut className="size-4" />
                Logout
              </Button>
            </div>
          </div>
        </aside>
        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-[1400px] space-y-6">{children}</div>
        </main>
      </div>
    </ProtectedRoute>
  );
}
