import { Suspense } from "react";

import { DonorSearchView } from "@/components/search/donor-search-view";

export const metadata = {
  title: "Search donors | OneDrop",
};

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">Loading search...</div>}>
      <DonorSearchView />
    </Suspense>
  );
}
