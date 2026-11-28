import { ClaimClient } from "@/components/claim/ClaimClient";
import { AuthBackdrop } from "@/components/layout/AuthBackdrop";

export const instant = false;

export default function ClaimPage() {
  return (
    <AuthBackdrop>
      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-16">
        <ClaimClient />
      </main>
    </AuthBackdrop>
  );
}
