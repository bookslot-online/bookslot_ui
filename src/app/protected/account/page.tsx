// app/protected/account/page.tsx
"use client"

import { AccountUserInfoForm } from "./AccountUserInfoForm"
import { AccountDeliveryForm } from "./AccountDeliveryForm"

export default function AccountUserPage() {
    return (
        <div className="grid gap-6 lg:grid-cols-2 lg:items-start lg:gap-8">
            <AccountUserInfoForm />
            <AccountDeliveryForm />
        </div>
    )
}
