import { Suspense } from "react";

import { PaymentResult } from "@/components/funds/payment-result";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Payment confirmed | LifeLink BD",
};

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<Skeleton className="mx-auto my-14 h-80 w-full max-w-lg rounded-xl" />}>
      <PaymentResult outcome="success" />
    </Suspense>
  );
}
