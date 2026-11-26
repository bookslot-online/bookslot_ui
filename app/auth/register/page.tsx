import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { AuthBackdrop } from "@/components/layout/AuthBackdrop";

export const instant = false;

export default function RegisterPage() {
  return (
    <AuthBackdrop>
      <main className="mx-auto flex w-full max-w-xl flex-1 items-center px-4 py-16">
        <Suspense fallback={<p className="text-sm text-muted-foreground">…</p>}>
          <RegisterForm />
        </Suspense>
      </main>
    </AuthBackdrop>
  );
}
