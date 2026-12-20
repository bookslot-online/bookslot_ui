import { beforeEach, describe, expect, it, vi } from "vitest";

const { fetchJSON } = vi.hoisted(() => ({ fetchJSON: vi.fn() }));

vi.mock("@/lib/api", () => ({ fetchJSON }));

import {
  USERS_ME_PATH,
  fetchCurrentUser,
  isAccountSaveEnabled,
  persistAdminInterfaceLocale,
  updateCurrentUser,
} from "./meApi";

describe("meApi", () => {
  beforeEach(() => {
    fetchJSON.mockReset();
    fetchJSON.mockResolvedValue({ login: "maria" });
  });

  it("targets the current-user path", () => {
    expect(USERS_ME_PATH).toBe("/api/v1/users/me");
  });

  it("disables Save until the profile has loaded", () => {
    expect(isAccountSaveEnabled({ profileLoaded: false, saving: false, contactSaving: false })).toBe(false);
    expect(isAccountSaveEnabled({ profileLoaded: true, saving: false, contactSaving: false })).toBe(true);
    expect(isAccountSaveEnabled({ profileLoaded: true, saving: true, contactSaving: false })).toBe(false);
    expect(isAccountSaveEnabled({ profileLoaded: true, saving: false, contactSaving: true })).toBe(false);
  });

  it("skips 401 logout on GET and PUT /users/me", async () => {
    await fetchCurrentUser();
    await updateCurrentUser({ firstName: "Maria", lastName: "Nails" });

    expect(fetchJSON).toHaveBeenNthCalledWith(1, expect.stringMatching(/\/api\/v1\/users\/me$/), undefined, true);
    expect(fetchJSON).toHaveBeenNthCalledWith(
      2,
      expect.stringMatching(/\/api\/v1\/users\/me$/),
      {
        method: "PUT",
        body: JSON.stringify({ firstName: "Maria", lastName: "Nails" }),
      },
      true,
    );
  });

  it("serializes currentPassword or mfaCode on PUT /users/me", async () => {
    await updateCurrentUser({
      email: "new@studio.com",
      emailVerificationToken: "email-tok",
      currentPassword: "hunter2",
    });
    await updateCurrentUser({
      email: "new@studio.com",
      emailVerificationToken: "email-tok",
      mfaCode: "123456",
    });

    expect(JSON.parse(fetchJSON.mock.calls[0][1].body)).toEqual(
      expect.objectContaining({ currentPassword: "hunter2" }),
    );
    expect(JSON.parse(fetchJSON.mock.calls[1][1].body)).toEqual(
      expect.objectContaining({ mfaCode: "123456" }),
    );
  });

  it("saves the admin interface locale to the user profile", async () => {
    await persistAdminInterfaceLocale("en");
    expect(fetchJSON).toHaveBeenCalledWith(
      expect.stringMatching(/\/api\/v1\/users\/me$/),
      {
        method: "PUT",
        body: JSON.stringify({ locale: "en" }),
      },
      true,
    );
  });

  it("does not PUT a blank admin interface locale", async () => {
    await persistAdminInterfaceLocale("   ");
    expect(fetchJSON).not.toHaveBeenCalled();
  });
});
