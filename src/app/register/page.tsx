import { RegisterForm } from "@/components/auth/register-form";

export const metadata = {
  title: "Register | LifeLink BD",
};

export default function RegisterPage() {
  return (
    <main className="container-page flex flex-1 items-center justify-center py-12">
      <RegisterForm />
    </main>
  );
}
