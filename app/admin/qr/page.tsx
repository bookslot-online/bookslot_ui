import { redirect } from "next/navigation";

export default function QrRedirectPage() {
  redirect("/admin/integrations");
}