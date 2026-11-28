import { Suspense } from "react";
import { BillingPageClient } from "@/components/admin/BillingPageClient";

export default function BillingPage() {
  return (
    <Suspense>
      <BillingPageClient />
    </Suspense>
  );
}
