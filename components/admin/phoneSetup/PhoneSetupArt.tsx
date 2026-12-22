import type { ReactElement, ReactNode } from "react";
import type { PhoneSetupArtId } from "@/lib/bookslot/phoneSetupCopy";
import type { AppLocale } from "@/lib/i18n/locales";
import { iosSafariArtCopy } from "@/lib/i18n/phone-setup-ios-art";
import { IosSafariInstallMock, type IosSafariScene } from "./IosSafariInstallMock";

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
      <Finger x={118} y={86} />
    </Frame>
  );
}

function ChromeSheet({ children }: { children: ReactNode }) {
  return (
    <div
      className="mx-auto flex h-[160px] w-[240px] flex-col overflow-hidden rounded-[20px] bg-zinc-900 text-zinc-100 shadow-lg"
      aria-hidden
    >
      {children}
    </div>
  );
}

function MenuArt() {
  return (
    <ChromeSheet>
      <div className="flex items-center justify-between px-3 py-2.5">
        <div className="h-2 w-16 rounded-full bg-zinc-700" />
        <div className="flex flex-col items-center gap-[3px] rounded-full bg-zinc-800 px-2 py-1.5">
          <span className="h-[3px] w-[3px] rounded-full bg-zinc-100" />
          <span className="h-[3px] w-[3px] rounded-full bg-zinc-100" />
          <span className="h-[3px] w-[3px] rounded-full bg-zinc-100" />
        </div>
      </div>
      <div className="mx-2 flex-1 rounded-t-xl bg-zinc-800 p-3">
        <div className="mb-2.5 h-2 w-20 rounded-full bg-zinc-600" />
        <div className="mb-2.5 h-2 w-28 rounded-full bg-zinc-700" />
        <div className="h-2 w-24 rounded-full bg-zinc-700" />
      </div>
    </ChromeSheet>
  );
}

function AddToHomeArt() {
  return (
    <ChromeSheet>
      <div className="flex-1" />
      <div className="rounded-t-2xl bg-zinc-800 px-3 py-3">
        <div className="mx-auto mb-3 h-1 w-8 rounded-full bg-zinc-600" />
        <div className="flex items-center gap-2 rounded-xl bg-zinc-700/80 px-2 py-2">
          <div className="grid h-7 w-7 place-items-center rounded-md bg-zinc-600">
            <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden>
              <path
                d="M6 1.5v9M1.5 6h9"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="h-2 flex-1 rounded-full bg-zinc-400" />
        </div>
      </div>
    </ChromeSheet>
  );
}

function ConfirmArt() {
  return (
    <ChromeSheet>
      <div className="m-auto w-[180px] rounded-2xl bg-zinc-800 p-3">
        <div className="mb-3 h-2 w-24 rounded-full bg-zinc-600" />
        <div className="mb-4 h-2 w-32 rounded-full bg-zinc-700" />
        <div className="flex justify-end gap-2">
          <div className="h-6 w-12 rounded-full bg-zinc-700" />
          <div className="h-6 w-12 rounded-full bg-blue-500" />
        </div>
      </div>
    </ChromeSheet>
  );
}

const HOME_ICON_COUNT = 8;
const BOOKSLOT_HOME_INDEX = 1;
const BOOKSLOT_MARK_SRC = "/brand/bookslot-mark.png";

function DoneLoopArt({ notifyTitle, notifyDetail }: { notifyTitle: string; notifyDetail: string }) {
  return (
    <div className="phone-setup-done" aria-hidden>
      <div className="phone-setup-done-aura" />
      <div className="phone-setup-done-phone">
        <div className="phone-setup-done-island" />
        <div className="phone-setup-done-home">
          <div className="phone-setup-done-grid">
            {Array.from({ length: HOME_ICON_COUNT }, (_, index) =>
              index === BOOKSLOT_HOME_INDEX ? (
                <div key="bookslot" className="phone-setup-done-slot">
                  <span className="phone-setup-done-mark-wrap">
                    <img src={BOOKSLOT_MARK_SRC} alt="" className="phone-setup-done-mark" />
                  </span>
                  <span className="phone-setup-done-caption">Bookslot</span>
                </div>
              ) : (
                <div key={index} className="phone-setup-done-slot">
                  <span className="phone-setup-done-dummy" />
                  <span className="phone-setup-done-caption-bar" />
                </div>
              ),
            )}
          </div>
        </div>
        <div className="phone-setup-done-lock">
          <p className="phone-setup-done-clock">09:41</p>
          <div className="phone-setup-done-banner">
            <img src={BOOKSLOT_MARK_SRC} alt="" className="phone-setup-done-banner-icon" />
            <div className="phone-setup-done-banner-copy">
              <p className="phone-setup-done-banner-title">{notifyTitle}</p>
              <p className="phone-setup-done-banner-detail">{notifyDetail}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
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
      <Finger x={128} y={112} />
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

const IOS_SCENES: IosSafariScene[] = ["ios-share", "ios-see-more", "ios-home-screen", "ios-add"];

function isIosSafariScene(id: PhoneSetupArtId): id is IosSafariScene {
  return IOS_SCENES.includes(id as IosSafariScene);
}

const ART: Partial<Record<PhoneSetupArtId, () => ReactElement>> = {
  phones: PhonesArt,
  share: ShareArt,
  menu: MenuArt,
  "add-to-home": AddToHomeArt,
  confirm: ConfirmArt,
  allow: AllowArt,
  safari: SafariArt,
  chrome: ChromeArt,
};

export function PhoneSetupArt({
  id,
  locale = "en",
  doneNotifyTitle,
  doneNotifyDetail,
}: {
  id: PhoneSetupArtId;
  locale?: AppLocale;
  doneNotifyTitle?: string;
  doneNotifyDetail?: string;
}) {
  if (id === "icon") {
    return (
      <DoneLoopArt
        notifyTitle={doneNotifyTitle ?? "New booking"}
        notifyDetail={doneNotifyDetail ?? "14:30"}
      />
    );
  }
  if (isIosSafariScene(id)) {
    return <IosSafariInstallMock key={`${locale}-${id}`} scene={id} copy={iosSafariArtCopy(locale)} />;
  }
  const Art = ART[id];
  if (!Art) return null;
  return <Art />;
}
