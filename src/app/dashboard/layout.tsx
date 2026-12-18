"use client";

import { ProtectedRoute } from "@/components/auth/protected-route";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();

  return (
    <ProtectedRoute>
      <main className="container-page grid flex-1 gap-8 py-8 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Dashboard
            </p>
            {user ? (
              <Badge variant="secondary" className="mt-2 capitalize">
                {user.role}
              </Badge>
            ) : null}
          </div>
          <DashboardNav />
        </aside>
        <div className="min-w-0 space-y-6">{children}</div>
      </main>
    </ProtectedRoute>
  );
}
