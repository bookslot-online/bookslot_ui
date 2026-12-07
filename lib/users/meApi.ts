import { fetchJSON } from "@/lib/api";
import { getApiBase } from "@/lib/apiBase";

const API_BASE = getApiBase();

export const USERS_ME_PATH = "/api/v1/users/me";

export type SanitizedUser = {
  login: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string | null;
  active: boolean;
  roles: string[];
  locale?: string | null;
  parameters?: Record<string, unknown>;
};

export type UserMeUpdateBody = {
  firstName?: string;
  lastName?: string;
  email?: string;
  emailVerificationToken?: string;
  phone?: string;
  phoneVerificationToken?: string;
  locale?: string;
  zoneId?: string;
  parameters?: Record<string, unknown>;
};

function usersMeUrl(): string {
  return `${API_BASE}${USERS_ME_PATH}`;
}

/** Save stays disabled until GET /users/me succeeds. */
export function isAccountSaveEnabled(opts: {
  profileLoaded: boolean;
  saving: boolean;
  contactSaving: boolean;
}): boolean {
  return opts.profileLoaded && !opts.saving && !opts.contactSaving;
}

export async function fetchCurrentUser(): Promise<SanitizedUser> {
  return fetchJSON<SanitizedUser>(usersMeUrl(), undefined, true);
}

/** Server maps this as PUT `/api/v1/users/me` (same as SushiBoss). */
export async function updateCurrentUser(body: UserMeUpdateBody): Promise<SanitizedUser> {
  return fetchJSON<SanitizedUser>(
    usersMeUrl(),
    {
      method: "PUT",
      body: JSON.stringify(body),
    },
    true,
  );
}

/** Admin UI language must live on the user record so booking push/email ignore the visitor locale. */
export async function persistAdminInterfaceLocale(locale: string): Promise<void> {
  const next = locale.trim();
  if (!next) return;
  await updateCurrentUser({ locale: next });
}
