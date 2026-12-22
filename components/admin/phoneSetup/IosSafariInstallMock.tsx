import type { ReactNode } from "react";
import type { PhoneSetupArtId } from "@/lib/bookslot/phoneSetupCopy";
import type { IosSafariArtCopy } from "@/lib/i18n/phone-setup-ios-art";

const MARK = "/brand/bookslot-mark.png";
const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"] as const;

export type IosSafariScene = Extract<
  PhoneSetupArtId,
  "ios-share" | "ios-see-more" | "ios-home-screen" | "ios-add"
>;

function Tap({
  className = "",
  radius = "12px",
  children,
}: {
  className?: string;
  radius?: string;
  children: ReactNode;
}) {
  return (
    <div className={`ios-safari-tap ${className}`} style={{ borderRadius: radius }}>
      <span className="ios-safari-tap-ring" aria-hidden />
      {children}
    </div>
  );
}

function IconShare() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <path d="M12 3v11" />
      <path d="M8 7l4-4 4 4" />
      <path d="M6 12v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6" />
    </svg>
  );
}

function IconCopy() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <rect x="8" y="8" width="11" height="13" rx="2" />
      <path d="M6 16H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function IconMic() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <rect x="9" y="4" width="6" height="11" rx="3" />
      <path d="M7 12a5 5 0 0 0 10 0M12 17v3" />
    </svg>
  );
}

function IconTabs() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <rect x="4" y="7" width="12" height="12" rx="2" />
      <path d="M8 7V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-2" />
    </svg>
  );
}

function IconPlusSquare() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M12 8v8M8 12h8" />
    </svg>
  );
}

function IconChevronDown() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph ios-safari-chevron-down" aria-hidden>
      <path d="M7 9.5l5 5 5-5" />
    </svg>
  );
}

function IconBookmark() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <path d="M7 4h10v16l-5-3-5 3V4Z" />
    </svg>
  );
}

function IconGlasses() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <circle cx="7.5" cy="13" r="3.5" />
      <circle cx="16.5" cy="13" r="3.5" />
      <path d="M11 13h2" />
    </svg>
  );
}

function IconStar() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <path d="M12 4l2.2 4.6L19 9.2l-3.5 3.4.8 4.9L12 15.3 7.7 17.5l.8-4.9L5 9.2l4.8-.6L12 4Z" />
    </svg>
  );
}

function IconBook() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <path d="M5 5h11a3 3 0 0 1 3 3v11H8a3 3 0 0 0-3 3V5Z" />
      <path d="M8 5v14" />
    </svg>
  );
}

function IconNote() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <rect x="5" y="4" width="14" height="16" rx="2" />
      <path d="M8 9h8M8 13h6" />
    </svg>
  );
}

function IconSearch() {
  return (
    <svg viewBox="0 0 24 24" className="ios-safari-glyph" aria-hidden>
      <circle cx="11" cy="11" r="6" />
      <path d="M16 16l4 4" />
    </svg>
  );
}

function StatusBar() {
  return (
    <div className="ios-safari-status">
      <span>08:51</span>
      <span className="ios-safari-island" />
      <span className="ios-safari-status-end">5G</span>
    </div>
  );
}

function LoginPage({ copy }: { copy: IosSafariArtCopy }) {
  return (
    <div className="ios-safari-page">
      <div className="ios-safari-nav">
        <span className="ios-safari-brand">
          <img src={MARK} alt="" />
          Bookslot
        </span>
        <span className="ios-safari-avatar" />
      </div>
      <div className="ios-safari-card">
        <p className="ios-safari-kicker">BOOKSLOT.ONLINE</p>
        <h3>{copy.signIn}</h3>
        <label>{copy.emailOrPhone}</label>
        <div className="ios-safari-field">{copy.emailOrPhone}</div>
        <label>{copy.password}</label>
        <div className="ios-safari-field ios-safari-field-pass" />
      </div>
    </div>
  );
}

function AddressBar({ highlight }: { highlight: boolean }) {
  const bar = (
    <div className="ios-safari-omnibox">
      <span className="ios-safari-hamburger">☰</span>
      <span className="ios-safari-host">bookslot.online</span>
      <span className="ios-safari-reload" />
    </div>
  );
  return (
    <div className="ios-safari-toolbar">
      <span className="ios-safari-nav-btn" />
      {highlight ? <Tap radius="22px">{bar}</Tap> : bar}
      <span className="ios-safari-tabs-btn" />
    </div>
  );
}

function MenuRow({
  icon,
  label,
  danger,
  chevron,
}: {
  icon: ReactNode;
  label: string;
  danger?: boolean;
  chevron?: boolean;
}) {
  return (
    <div className={`ios-safari-menu-row ${danger ? "is-danger" : ""}`}>
      <span className="ios-safari-menu-icon">{icon}</span>
      <span className="ios-safari-menu-label">{label}</span>
      {chevron ? <span className="ios-safari-chevron">›</span> : null}
    </div>
  );
}

function ShareMenu({ copy }: { copy: IosSafariArtCopy }) {
  return (
    <div className="ios-safari-menu">
      <Tap radius="14px" className="ios-safari-menu-hit">
        <MenuRow icon={<IconShare />} label={copy.share} />
      </Tap>
      <MenuRow icon={<IconCopy />} label={copy.copy} />
      <MenuRow icon={<IconMic />} label={copy.voiceSearch} />
      <MenuRow icon={<IconTabs />} label={copy.switchTabGroups} chevron />
      <MenuRow icon={<IconTabs />} label={copy.moveToTabGroup} chevron />
      <MenuRow icon={<span className="ios-safari-x">✕</span>} label={copy.closeTab} danger />
    </div>
  );
}

function AppTile({ tint, glyph, label }: { tint: string; glyph: string; label: string }) {
  return (
    <div className="ios-safari-app">
      <span className="ios-safari-app-icon" style={{ background: tint }}>
        {glyph}
      </span>
      <span>{label}</span>
    </div>
  );
}

function ActionTile({
  icon,
  label,
  highlight,
}: {
  icon: ReactNode;
  label: string;
  highlight?: boolean;
}) {
  const glyph = <span className="ios-safari-action-icon">{icon}</span>;
  return (
    <div className="ios-safari-action">
      {highlight ? (
        <Tap radius="12px" className="ios-safari-action-tap">
          {glyph}
        </Tap>
      ) : (
        glyph
      )}
      <span>{label}</span>
    </div>
  );
}

function SheetHeader({ copy }: { copy: IosSafariArtCopy }) {
  return (
    <div className="ios-safari-sheet-head">
      <img src={MARK} alt="" className="ios-safari-sheet-mark" />
      <div>
        <p>Bookslot</p>
        <p>bookslot.online</p>
      </div>
      <span className="ios-safari-options">
        {copy.options} <span>›</span>
      </span>
    </div>
  );
}

function ContactsRow() {
  return (
    <div className="ios-safari-people">
      {Array.from({ length: 4 }, (_, i) => (
        <span key={i} className="ios-safari-person" />
      ))}
    </div>
  );
}

function ShareSheet({
  copy,
  expanded,
  highlightSeeMore,
  highlightHome,
}: {
  copy: IosSafariArtCopy;
  expanded: boolean;
  highlightSeeMore?: boolean;
  highlightHome?: boolean;
}) {
  return (
    <div className={`ios-safari-sheet ${expanded ? "is-expanded" : ""}`}>
      <SheetHeader copy={copy} />
      <ContactsRow />
      <div className="ios-safari-apps">
        <AppTile tint="#2f7dff" glyph="↑" label={copy.airdrop} />
        <AppTile tint="#34c759" glyph="💬" label={copy.messages} />
        <AppTile tint="#1d9bf0" glyph="✉️" label={copy.mail} />
        <AppTile tint="#ffd60a" glyph="☰" label={copy.notes} />
      </div>
      <div className="ios-safari-actions">
        <ActionTile icon={<IconCopy />} label={copy.copy} />
        <ActionTile icon={<IconBookmark />} label={copy.addBookmarkFolder} />
        <ActionTile icon={<IconGlasses />} label={copy.addToReadingList} />
        <ActionTile
          icon={
            <span className={`ios-safari-more-arrow ${expanded ? "is-up" : ""}`}>
              <IconChevronDown />
            </span>
          }
          label={expanded ? copy.showLess : copy.seeMore}
          highlight={highlightSeeMore}
        />
      </div>
      {expanded ? (
        <div className="ios-safari-list">
          <div className="ios-safari-list-row">
            <IconBook />
            {copy.addBookmarkTo}
          </div>
          <div className="ios-safari-list-row">
            <IconStar />
            {copy.addToFavorites}
          </div>
          <div className="ios-safari-list-row">
            <IconNote />
            {copy.addToQuickNote}
          </div>
          <div className="ios-safari-list-row">
            <IconSearch />
            {copy.findOnPage}
          </div>
          {highlightHome ? (
            <Tap radius="14px" className="ios-safari-list-hit">
              <div className="ios-safari-list-row">
                <IconPlusSquare />
                {copy.addToHome}
              </div>
            </Tap>
          ) : (
            <div className="ios-safari-list-row">
              <IconPlusSquare />
              {copy.addToHome}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

function AddScene({ copy }: { copy: IosSafariArtCopy }) {
  return (
    <div className="ios-safari-add">
      <div className="ios-safari-add-bar">
        <span className="ios-safari-close">✕</span>
        <span className="ios-safari-add-title">{copy.addToHome}</span>
        <Tap radius="16px">
          <span className="ios-safari-add-cta">{copy.add}</span>
        </Tap>
      </div>
      <div className="ios-safari-add-site">
        <img src={MARK} alt="" />
        <div>
          <p>Bookslot</p>
          <p>https://www.bookslot.online/admin/cale…</p>
        </div>
      </div>
      <div className="ios-safari-toggle-row">
        <span>{copy.openAsWebApp}</span>
        <span className="ios-safari-toggle" />
      </div>
      <p className="ios-safari-hint">{copy.openAsWebAppHint}</p>
      <div className="ios-safari-keyboard">
        <p className="ios-safari-quoted">“Bookslot”</p>
        {KEYS.map((row) => (
          <div key={row} className="ios-safari-keys">
            {row.split("").map((key) => (
              <span key={key}>{key}</span>
            ))}
          </div>
        ))}
        <div className="ios-safari-keys ios-safari-keys-meta">
          <span>123</span>
          <span className="ios-safari-space" />
          <span className="ios-safari-go">✓</span>
        </div>
      </div>
    </div>
  );
}

export function IosSafariInstallMock({ scene, copy }: { scene: IosSafariScene; copy: IosSafariArtCopy }) {
  return (
    <div className="ios-safari-mock" aria-hidden>
      <div className="ios-safari-phone" data-scene={scene} key={scene}>
        <StatusBar />
        {scene === "ios-add" ? (
          <AddScene copy={copy} />
        ) : (
          <>
            <LoginPage copy={copy} />
            {scene === "ios-share" ? <ShareMenu copy={copy} /> : null}
            {scene === "ios-see-more" ? <ShareSheet copy={copy} expanded={false} highlightSeeMore /> : null}
            {scene === "ios-home-screen" ? <ShareSheet copy={copy} expanded highlightHome /> : null}
            {scene === "ios-share" ? <AddressBar highlight={false} /> : null}
          </>
        )}
      </div>
    </div>
  );
}
