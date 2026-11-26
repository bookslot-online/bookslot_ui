import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { AuthBackdrop } from "@/components/layout/AuthBackdrop";

export const instant = false;

export default function ResetPasswordPage() {
  return (
    <AuthBackdrop>
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
        <Suspense fallback={<p className="text-sm text-muted-foreground">…</p>}>
          <ResetPasswordForm />
        </Suspense>
      </main>
    </AuthBackdrop>
  );
}
