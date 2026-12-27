import { describe, expect, it } from "vitest";
import {
  facebookUrl,
  instagramUrl,
  normalizeSocialHandle,
  optionalInstagramHandle,
  salonSocialLinks,
  threadsUrl,
  tiktokUrl,
  whatsappUrl,
  youtubeUrl,
} from "./socialLinks";

describe("socialLinks", () => {
  it("strips @ and URLs", () => {
    expect(normalizeSocialHandle("@velvetnails")).toBe("velvetnails");
    expect(normalizeSocialHandle("https://www.instagram.com/velvetnails/")).toBe("velvetnails");
  });

  it("returns undefined for a blank optional Instagram handle", () => {
    expect(optionalInstagramHandle("")).toBeUndefined();
    expect(optionalInstagramHandle("  ")).toBeUndefined();
    expect(optionalInstagramHandle("@velvet.nails")).toBe("velvet.nails");
  });

  it("builds profile URLs", () => {
    expect(instagramUrl("@oksana")).toBe("https://www.instagram.com/oksana");
    expect(threadsUrl("oksana")).toBe("https://www.threads.net/@oksana");
    expect(threadsUrl("@oksana")).toBe("https://www.threads.net/@oksana");
    expect(threadsUrl("https://www.threads.net/@oksana")).toBe("https://www.threads.net/@oksana");
    expect(tiktokUrl("oksana")).toBe("https://www.tiktok.com/@oksana");
    expect(facebookUrl("https://facebook.com/oksana")).toBe("https://facebook.com/oksana");
    expect(facebookUrl("oksana")).toBe("https://www.facebook.com/oksana");
    expect(youtubeUrl("velvetnails")).toBe("https://www.youtube.com/@velvetnails");
    expect(whatsappUrl("+420 777 123 456")).toBe("https://wa.me/420777123456");
  });

  it("lists filled salon networks and WhatsApp only when that field is set", () => {
    expect(
      salonSocialLinks({
        instagram: "velvetnails",
      }).map((item) => item.id),
    ).toEqual(["instagram"]);

    const links = salonSocialLinks({
      instagram: "velvetnails",
      threads: "velvetnails",
      facebook: "velvetnails",
      tiktok: "velvetnails",
      youtube: "velvetnails",
      pinterest: "velvetnails",
      telegram: "velvetnails",
      x: "velvetnails",
      whatsapp: "+420777123456",
    });
    expect(links.map((item) => item.id)).toEqual([
      "instagram",
      "threads",
      "facebook",
      "tiktok",
      "youtube",
      "pinterest",
      "telegram",
      "x",
      "whatsapp",
    ]);
    expect(links.at(-1)?.href).toBe("https://wa.me/420777123456");
  });
});
