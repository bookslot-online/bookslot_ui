/** Form-level hint: never "off" — Safari/iOS skip Keychain save when the form forbids it. */
export const LOGIN_FORM_AUTOCOMPLETE = "on";

/** Username-or-email-or-phone field. `username` is the token Face ID / Keychain fill. */
export const LOGIN_IDENTIFIER_FIELD = {
  name: "username",
  autoComplete: "username",
  autoCapitalize: "none",
  autoCorrect: "off",
  spellCheck: false,
} as const;

export const LOGIN_PASSWORD_FIELD = {
  name: "password",
  autoComplete: "current-password",
} as const;

export function authPasswordInputType(revealed: boolean): "password" | "text" {
  return revealed ? "text" : "password";
}

type PasswordCredentialCtor = new (data: { id: string; password: string }) => Credential;

/**
 * Chrome/Edge prompt to save a login after a fetch-based submit.
 * Safari/iOS ignore this and instead snapshot visible username + type=password fields
 * at navigation time — so those fields must stay filled until the page leaves.
 */
export async function offerStorePasswordCredential(id: string, password: string): Promise<void> {
  const identifier = id.trim();
  if (!identifier || !password) return;
  try {
    const ctor = (globalThis as { PasswordCredential?: PasswordCredentialCtor }).PasswordCredential;
    const store = typeof navigator === "undefined" ? undefined : navigator.credentials?.store?.bind(navigator.credentials);
    if (!ctor || !store) return;
    await store(new ctor({ id: identifier, password }));
  } catch {
    // Unsupported, or the user declined the save prompt.
  }
}
