"use client";

export default function CashierPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Pokladna</h1>
      <div className="glass-panel rounded-2xl p-6 text-sm">
        <p>Dnešní tržba (mock): <strong>4 250 Kč</strong></p>
        <p className="mt-2 text-foreground/70">Hotovost / karta — bez online plateb v MVP.</p>
      </div>
    </div>
  );
}