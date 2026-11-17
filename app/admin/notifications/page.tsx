"use client";

import { MockNotifyButton } from "@/components/admin/MockNotifyButton";
import { NotificationLog } from "@/components/admin/NotificationLog";

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Notifikace</h1>
      <p className="text-sm text-foreground/70">Mock workflow — žádné reálné SMS/e-mail poplatky.</p>
      <div className="flex flex-wrap gap-2">
        <MockNotifyButton channel="email" message="Potvrzení rezervace" />
        <MockNotifyButton channel="sms" message="Připomínka termínu" />
        <MockNotifyButton channel="push" message="Nový hot slot" />
      </div>
      <NotificationLog />
    </div>
  );
}