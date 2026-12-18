import { PageHeader } from "@/components/dashboard/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = {
  title: "Dashboard | LifeLink BD",
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description="Your donation activity at a glance." />
      <Card>
        <CardHeader>
          <CardTitle>Welcome to LifeLink</CardTitle>
          <CardDescription>Use the menu to manage your requests and profile.</CardDescription>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Overview statistics and charts will appear here.
        </CardContent>
      </Card>
    </div>
  );
}
