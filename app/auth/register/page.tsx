import Link from "next/link";
import { AuthBackdrop } from "@/components/layout/AuthBackdrop";

export default function RegisterPage() {
  return (
    <AuthBackdrop>
      <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-12">
        <div className="glass-panel-strong rounded-[1.75rem] p-8">
          <p className="section-label">bookslot · staff</p>
          <h1 className="section-title mt-2">Registrace staff</h1>
          <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted-foreground">
            <li>
              Zavolej <code className="text-xs">POST /api/auth/register</code> na beauty_server s ověřeným e-mailem a telefonem (stejný
              bookslot registrační flow jako produkce).
            </li>
            <li>Po registraci nastav v Mongo <code className="text-xs">parameters.workspaceId</code> = id salonu (např. <code className="text-xs">ws_oksananails</code>).</li>
            <li>Přiřaď roli <code className="text-xs">SALON_OWNER</code> nebo <code className="text-xs">STAFF</code>.</li>
          </ol>
          <p className="mt-6 text-sm">
            <strong>Lokálně (dev):</strong> použij seed uživatele{" "}
            <code className="text-xs">bookslot_owner</code> / <code className="text-xs">demo123</code> — viz README.
          </p>
          <Link href="/auth/login" className="btn-secondary focus-ring mt-8 inline-flex">
            Zpět na přihlášení
          </Link>
        </div>
      </main>
    </AuthBackdrop>
  );
}