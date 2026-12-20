import { Suspense } from "react";

import { DonationSearchView } from "@/components/donations/donation-search-view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Donation requests | OneDrop",
};

export default function DonationRequestsPage() {
  return (
    <main className="container-page flex-1 py-10">
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
        <DonationSearchView />
      </Suspense>
    </main>
  );
}
