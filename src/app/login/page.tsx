import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Sign in | LifeLink BD",
};

export default function LoginPage() {
  return (
    <main className="container-page flex flex-1 items-center justify-center py-12">
      <Suspense fallback={<Skeleton className="h-96 w-full max-w-md rounded-xl" />}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
