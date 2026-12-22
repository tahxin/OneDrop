import { Suspense } from "react";

import { RegisterForm } from "@/components/auth/register-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Register | OneDrop",
};

export default function RegisterPage() {
  return (
    <main className="container-page flex flex-1 items-center justify-center py-12">
      <Suspense fallback={<Skeleton className="h-[40rem] w-full max-w-2xl rounded-2xl" />}>
        <RegisterForm />
      </Suspense>
    </main>
  );
}
