import { describe, expect, it } from "vitest";
import { APP_LOCALES } from "./locales";
import { platformClaimStrings, whatsappPack } from "./platform-claim-strings";

describe("platformClaimStrings", () => {
  it("uk copy has the new-site button and two-link pack", () => {
    const uk = platformClaimStrings("uk");
    expect(uk.newCta).toMatch(/Новий сайт/);
    expect(uk.listTitle).toMatch(/Сайти для клієнтів/);
    const pack = whatsappPack(uk.whatsappPack, "https://marianails.bookslot.online", "https://bookslot.online/claim/abc");
    expect(pack).toContain("https://marianails.bookslot.online");
    expect(pack).toContain("https://bookslot.online/claim/abc");
    expect(pack).toMatch(/безкоштовно/);
  });

  it("queue empty and subtitle copy is a full sentence", () => {
    const en = platformClaimStrings("en");
    const uk = platformClaimStrings("uk");
    expect(en.emptyBody).toBe(
      "Create the first site, then send the client two links: one to view it, one to claim it.",
    );
    expect(uk.emptyBody).toBe(
      "Створіть перший сайт, потім надішліть клієнту дві ссилки: одну подивитись, другу забрати собі.",
    );
    expect(en.emptyBody).not.toMatch(/WhatsApp/i);
    expect(uk.emptyBody).not.toMatch(/WhatsApp/i);
    expect(en.copied).toBe("Copied");
    expect(uk.copied).toBe("Скопійовано");
    expect(en.listSubtitle).toBe("Build the site, send two links. The client claims it.");
    expect(uk.listSubtitle).toBe("Зберіть сайт, надішліть дві ссилки. Клієнт забирає його собі.");
    expect(en.actionFinish).toBe("Continue");
    expect(en.actionCopy).toBe("Copy message");
    expect(en.actionRenew).toBe("New link");
    expect(en.actionOpen).toBe("Open site");
    expect(en.backToList).toBe("All sites");
    expect(en.loadingList).toBe("Loading sites…");
    expect(en.closePack).toBe("Close");
    expect(uk.actionFinish).toBe("Продовжити");
    expect(uk.actionCopy).toBe("Скопіювати повідомлення");
    expect(uk.actionRenew).toBe("Новий лінк");
    expect(uk.actionOpen).toBe("Відкрити сайт");
    expect(uk.backToList).toBe("Усі сайти");
    expect(uk.loadingList).toBe("Завантаження сайтів…");
    expect(uk.closePack).toBe("Закрити");
    expect(en.supportBanner).toBe("You are building {host}.bookslot.online. The client has not claimed it.");
    expect(uk.supportBanner).toBe("Ви збираєте {host}.bookslot.online. Клієнт ще не забрав сайт.");
    expect(en.supportBack).toBe("Client sites");
    expect(uk.supportBack).toBe("Сайти для клієнтів");
    expect(uk.actionPublish).toBe("Опублікувати");
    expect(uk.actionDelete).toBe("Видалити");
    expect(en.actionDelete).toBe("Delete");
    expect(uk.deleteConfirmTitle).toBe("Видалити сайт?");
    expect(en.deleteConfirmTitle).toBe("Delete this site?");
    expect(uk.deleteConfirmBody).toMatch(/усе зникне/i);
    expect(en.deleteConfirmBody).toMatch(/everything will be removed/i);
    expect(en.claimConfirmCta).toBe("Take this site");
    expect(uk.claimConfirmCta).toBe("Забрати сайт");
    expect(uk.unpublishedBanner).toMatch(/опублікуйте сайт/i);
  });

  it("states taken and free host URLs without WhatsApp", () => {
    const en = platformClaimStrings("en");
    const uk = platformClaimStrings("uk");
    expect(en.hostTaken).toBe("{label}.bookslot.online is already taken. Pick another address.");
    expect(uk.hostTaken).toBe("{label}.bookslot.online вже зайнята. Оберіть іншу адресу.");
    expect(en.hostFree).toBe("{label}.bookslot.online is free.");
    expect(uk.hostFree).toBe("{label}.bookslot.online вільна.");
    expect(en.hostTaken).not.toMatch(/WhatsApp/i);
  });

  it("booking confirm blocked hint is localized for every storefront locale", () => {
    const expected: Record<(typeof APP_LOCALES)[number], string> = {
      uk: "Це лише демо — запис нікуди не потрапить, доки ви не активуєте сайт.",
      ru: "Это только демо — запись никуда не попадёт, пока вы не активируете сайт.",
      en: "Demo only — nothing is saved until you activate the site.",
      de: "Nur eine Demo — der Termin wird nicht gespeichert, bis Sie die Website aktivieren.",
      fr: "Démo uniquement — la réservation n'est enregistrée nulle part tant que vous n'activez pas le site.",
      es: "Solo es una demo: la reserva no se guarda hasta que actives el sitio.",
      "pt-BR": "É só uma demonstração — a reserva não é salva até você ativar o site.",
      cs: "Jen ukázka — rezervace se nikam neuloží, dokud web neaktivujete.",
      pl: "To tylko demo — wizyta nigdzie się nie zapisze, dopóki nie aktywujesz strony.",
    };
    for (const locale of APP_LOCALES) {
      expect(platformClaimStrings(locale).bookingConfirmBlockedHint).toBe(expected[locale]);
    }
  });
});

