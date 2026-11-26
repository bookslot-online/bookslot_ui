import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { AuthBackdrop } from "@/components/layout/AuthBackdrop";

export const instant = false;

export default function LoginPage() {
  return (
    <AuthBackdrop>
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
        <Suspense fallback={<p className="text-sm text-muted-foreground">…</p>}>
          <LoginForm />
        </Suspense>
      </main>
    </AuthBackdrop>
  );
}