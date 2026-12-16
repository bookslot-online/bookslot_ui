import type { ReactElement, ReactNode } from "react";
import type { PhoneSetupArtId } from "@/lib/bookslot/phoneSetupCopy";

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 240 180"
      width="240"
      height="180"
      className="mx-auto h-[160px] w-auto"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

function Finger({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M8 28c0-8 4-14 10-14s10 6 10 14v22c0 6-4 10-10 10s-10-4-10-10V28Z" fill="currentColor" stroke="none" opacity="0.18" />
      <path d="M18 14v36" />
      <path d="M12 8l6-6 6 6" />
    </g>
  );
}

function PhoneOutline({ x = 70, y = 8, w = 100, h = 164 }: { x?: number; y?: number; w?: number; h?: number }) {
  return <rect x={x} y={y} width={w} height={h} rx="18" />;
}

function ShareArt() {
  return (
    <Frame>
      <rect x="28" y="118" width="184" height="44" rx="12" />
      <rect x="96" y="128" width="22" height="22" rx="4" />
      <path d="M107 144V132" />
      <path d="M101 136l6-6 6 6" />
      <circle cx="107" cy="96" r="10" fill="currentColor" stroke="none" opacity="0.2" />
      <path d="M107 108v-8" />
      <Finger x="118" y="86" />
    </Frame>
  );
}

function MenuArt() {
  return (
    <Frame>
      <PhoneOutline />
      <rect x="82" y="20" width="76" height="10" rx="5" opacity="0.35" />
      <circle cx="152" cy="44" r="3.5" fill="currentColor" stroke="none" />
      <circle cx="152" cy="56" r="3.5" fill="currentColor" stroke="none" />
      <circle cx="152" cy="68" r="3.5" fill="currentColor" stroke="none" />
      <circle cx="152" cy="56" r="16" opacity="0.45" />
      <Finger x="158" y="48" />
    </Frame>
  );
}

function AddToHomeArt() {
  return (
    <Frame>
      <rect x="36" y="28" width="168" height="124" rx="16" />
      <rect x="52" y="48" width="136" height="36" rx="10" opacity="0.35" />
      <rect x="52" y="96" width="136" height="36" rx="10" />
      <rect x="64" y="104" width="20" height="20" rx="5" />
      <path d="M74 109v10" />
      <path d="M69 114h10" />
      <path d="M92 114h72" opacity="0.45" />
      <Finger x="150" y="92" />
    </Frame>
  );
}

function ConfirmArt() {
  return (
    <Frame>
      <rect x="36" y="28" width="168" height="124" rx="16" />
      <rect x="48" y="40" width="144" height="28" rx="8" opacity="0.28" />
      <rect x="132" y="44" width="52" height="20" rx="10" fill="currentColor" stroke="none" />
      <circle cx="158" cy="54" r="16" opacity="0.45" />
      <Finger x="164" y="48" />
    </Frame>
  );
}

function IconArt() {
  return (
    <Frame>
      <rect x="48" y="28" width="40" height="40" rx="10" opacity="0.35" />
      <rect x="100" y="28" width="40" height="40" rx="10" />
      <rect x="152" y="28" width="40" height="40" rx="10" opacity="0.35" />
      <rect x="48" y="80" width="40" height="40" rx="10" opacity="0.35" />
      <rect x="100" y="80" width="40" height="40" rx="10" opacity="0.35" />
      <rect x="152" y="80" width="40" height="40" rx="10" opacity="0.35" />
      <circle cx="120" cy="48" r="8" fill="currentColor" stroke="none" />
      <path d="M112 56h16" />
      <circle cx="120" cy="48" r="22" opacity="0.45" />
      <Finger x="132" y="44" />
    </Frame>
  );
}

function AllowArt() {
  return (
    <Frame>
      <rect x="44" y="24" width="152" height="132" rx="18" />
      <rect x="64" y="44" width="112" height="10" rx="5" opacity="0.35" />
      <rect x="64" y="64" width="88" height="8" rx="4" opacity="0.22" />
      <rect x="64" y="118" width="112" height="22" rx="11" fill="currentColor" stroke="none" />
      <circle cx="120" cy="129" r="16" opacity="0.45" />
      <Finger x="128" y="112" />
    </Frame>
  );
}

function SafariArt() {
  return (
    <Frame>
      <PhoneOutline />
      <circle cx="120" cy="88" r="28" />
      <path d="M120 68l10 32-32-10 22-22Z" fill="currentColor" stroke="none" opacity="0.35" />
      <path d="M110 98l10-32" />
    </Frame>
  );
}

function ChromeArt() {
  return (
    <Frame>
      <PhoneOutline />
      <circle cx="120" cy="88" r="28" />
      <circle cx="120" cy="88" r="10" />
      <path d="M120 60a28 28 0 0 1 24 14H120" />
    </Frame>
  );
}

function PhonesArt() {
  return (
    <Frame>
      <rect x="36" y="28" width="72" height="124" rx="14" />
      <rect x="132" y="28" width="72" height="124" rx="14" />
      <rect x="54" y="40" width="36" height="8" rx="4" opacity="0.35" />
      <rect x="150" y="40" width="36" height="8" rx="4" opacity="0.35" />
    </Frame>
  );
}

const ART: Record<PhoneSetupArtId, () => ReactElement> = {
  phones: PhonesArt,
  share: ShareArt,
  menu: MenuArt,
  "add-to-home": AddToHomeArt,
  confirm: ConfirmArt,
  icon: IconArt,
  allow: AllowArt,
  safari: SafariArt,
  chrome: ChromeArt,
};

export function PhoneSetupArt({ id }: { id: PhoneSetupArtId }) {
  const Art = ART[id];
  return <Art />;
}
