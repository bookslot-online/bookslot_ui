import { afterEach, describe, expect, it, vi } from "vitest";
import {
  LOGIN_FORM_AUTOCOMPLETE,
  LOGIN_IDENTIFIER_FIELD,
  LOGIN_PASSWORD_FIELD,
  authPasswordInputType,
  offerStorePasswordCredential,
} from "./loginAutofill";

describe("login autofill contract", () => {
  it("asks the browser to save and fill a username + current password", () => {
    expect(LOGIN_FORM_AUTOCOMPLETE).toBe("on");
    expect(LOGIN_IDENTIFIER_FIELD).toEqual({
      name: "username",
      autoComplete: "username",
      autoCapitalize: "none",
      autoCorrect: "off",
      spellCheck: false,
    });
    expect(LOGIN_PASSWORD_FIELD).toEqual({
      name: "password",
      autoComplete: "current-password",
    });
  });

  it("uses a real password input so iOS Keychain / Face ID can fill it", () => {
    expect(authPasswordInputType(false)).toBe("password");
    expect(authPasswordInputType(true)).toBe("text");
  });
});

describe("offerStorePasswordCredential", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("stores a PasswordCredential when the browser supports it", async () => {
    const store = vi.fn().mockResolvedValue(undefined);
    class FakePasswordCredential {
      id: string;
      password: string;
      constructor(data: { id: string; password: string }) {
        this.id = data.id;
        this.password = data.password;
      }
    }
    vi.stubGlobal("PasswordCredential", FakePasswordCredential);
    vi.stubGlobal("navigator", { credentials: { store } });

    await offerStorePasswordCredential("  owner@studio.com ", "secret");

    expect(store).toHaveBeenCalledTimes(1);
    const cred = store.mock.calls[0]?.[0] as FakePasswordCredential;
    expect(cred).toBeInstanceOf(FakePasswordCredential);
    expect(cred.id).toBe("owner@studio.com");
    expect(cred.password).toBe("secret");
  });

  it("does nothing when credentials API is missing or the identifier is empty", async () => {
    vi.stubGlobal("navigator", {});
    await expect(offerStorePasswordCredential("owner@studio.com", "secret")).resolves.toBeUndefined();
    await expect(offerStorePasswordCredential("   ", "secret")).resolves.toBeUndefined();
  });
});
