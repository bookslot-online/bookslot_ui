import { afterEach, describe, expect, it } from "vitest";
import { applyTabIcons } from "./applyTabIcons";

type FakeLink = {
  rel: string;
  type: string;
  getAttribute: (name: string) => string | null;
  setAttribute: (name: string, value: string) => void;
  remove: () => void;
};

function installFakeDocument() {
  const links: FakeLink[] = [];
  const document = {
    querySelectorAll: (selector: string) => {
      const match = /^link\[rel='(.+)'\]$/.exec(selector);
      const rel = match?.[1];
      return links.filter((el) => el.rel === rel);
    },
    createElement: (tag: string) => {
      if (tag !== "link") throw new Error(`unexpected tag ${tag}`);
      const attrs: Record<string, string> = {};
      const el: FakeLink = {
        rel: "",
        type: "",
        getAttribute: (name) => attrs[name] ?? null,
        setAttribute: (name, value) => {
          attrs[name] = value;
        },
        remove: () => {
          const index = links.indexOf(el);
          if (index >= 0) links.splice(index, 1);
        },
      };
      return el;
    },
    head: {
      appendChild: (el: FakeLink) => {
        links.push(el);
        return el;
      },
    },
  };
  (globalThis as { document?: typeof document }).document = document;
  return () => {
    delete (globalThis as { document?: typeof document }).document;
  };
}

describe("applyTabIcons", () => {
  let restore: () => void;

  afterEach(() => {
    restore?.();
  });

  it("is idempotent and does not keep adding icon links", () => {
    restore = installFakeDocument();
    const existing = document.createElement("link") as FakeLink;
    existing.rel = "icon";
    existing.type = "image/png";
    existing.setAttribute("href", "/icon?v=png2");
    existing.setAttribute("type", "image/png");
    existing.setAttribute("sizes", "64x64");
    document.head.appendChild(existing);

    const links = {
      png: { href: "/icon?v=salon", type: "image/png", sizes: "64x64" },
      ico: { href: "/favicon.ico?v=salon", type: "image/x-icon", sizes: "32x32" },
      apple: { href: "/apple-icon?v=salon", type: "image/png", sizes: "180x180" },
    };

    applyTabIcons(links);
    applyTabIcons(links);

    expect(document.querySelectorAll("link[rel='icon']")).toHaveLength(1);
    expect(document.querySelectorAll("link[rel='icon']")[0].getAttribute("href")).toBe("/icon?v=salon");
    expect(document.querySelectorAll("link[rel='shortcut icon']")).toHaveLength(1);
    expect(document.querySelectorAll("link[rel='apple-touch-icon']")).toHaveLength(1);
  });
});
