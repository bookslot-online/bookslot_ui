export function AdminModulePlaceholder({ title, apiHint }: { title: string; apiHint?: string }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {apiHint && <p className="text-sm text-foreground/70">{apiHint}</p>}
      <div className="glass-panel rounded-2xl p-6 text-sm text-foreground/75">
        Modul připraven v navigaci — backend a tabulky podle Canonical schema v1.
      </div>
    </div>
  );
}