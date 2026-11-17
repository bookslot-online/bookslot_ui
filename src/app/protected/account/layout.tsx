import { ReactNode } from "react"
import { AccountLayoutClient } from "./AccountLayoutClient"

export default async function AccountLayout({ children }: { children: ReactNode }) {
    return <AccountLayoutClient>{children}</AccountLayoutClient>
}