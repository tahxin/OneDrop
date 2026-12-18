import { Suspense } from "react";

import { DonationSearchView } from "@/components/donations/donation-search-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Donation requests | LifeLink BD",
};

export default function DonationRequestsPage() {
  return (
    <main className="container-page flex-1 py-10">
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <DonationSearchView />
      </Suspense>
    </main>
  );
}
