"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <main className="container-page grid flex-1 gap-8 py-8 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10 lg:py-10">
        <aside className="space-y-5 lg:border-r lg:border-border/70 lg:pr-8">
          <div className="space-y-2">
            <p className="font-heading text-2xl tracking-tight text-foreground">Dashboard</p>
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
        </aside>
        <div className="min-w-0 space-y-6">{children}</div>
      </main>
    </ProtectedRoute>
  );
}
