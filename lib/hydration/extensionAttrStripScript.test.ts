import { afterEach, describe, expect, it } from "vitest";
import { EXTENSION_ATTR_STRIP_SCRIPT } from "./extensionAttrStripScript";

declare global {
  interface Window {
    __bookslotDisconnectExtAttrStrip?: () => void;
  }
}

class FakeEl {
  nodeType = 1;
  private attrs = new Map<string, string>();
  getAttributeNames() {
    return [...this.attrs.keys()];
  }
  getAttribute(name: string) {
    return this.attrs.has(name) ? this.attrs.get(name)! : null;
  }
  hasAttribute(name: string) {
    return this.attrs.has(name);
  }
  setAttribute(name: string, value: string) {
    this.attrs.set(String(name), String(value));
  }
  removeAttribute(name: string) {
    this.attrs.delete(name);
  }
  setAttributeNS(_ns: string | null, name: string, value: string) {
    this.setAttribute(name, value);
  }
  setAttributeNode(attr: { name: string; value: string }) {
    this.setAttribute(attr.name, attr.value);
    return attr;
  }
  querySelectorAll() {
    return [] as FakeEl[];
  }
}

const original = {
  Element: globalThis.Element,
  document: globalThis.document,
  window: globalThis.window,
  MutationObserver: globalThis.MutationObserver,
};

function installFakeDom() {
  const html = new FakeEl();
  globalThis.Element = FakeEl as unknown as typeof Element;
  globalThis.MutationObserver = class {
    observe() {}
    disconnect() {}
  } as unknown as typeof MutationObserver;
  globalThis.document = {
    documentElement: html,
    nodeType: 9,
    querySelectorAll: () => [],
  } as unknown as Document;
  globalThis.window = globalThis as unknown as Window & typeof globalThis;
}

function installStrip() {
  new Function(EXTENSION_ATTR_STRIP_SCRIPT)();
}

describe("EXTENSION_ATTR_STRIP_SCRIPT", () => {
  afterEach(() => {
    globalThis.window?.__bookslotDisconnectExtAttrStrip?.();
    globalThis.Element = original.Element;
    globalThis.document = original.document;
    globalThis.window = original.window;
    globalThis.MutationObserver = original.MutationObserver;
  });

  it("drops extension attrs in the same turn as setAttribute", () => {
    installFakeDom();
    installStrip();
    const input = new FakeEl();
    input.setAttribute("data-ddg-inputtype", "identities.phone");
    input.setAttribute("fdprocessedid", "abc");
    input.setAttribute("name", "title");
    expect(input.hasAttribute("data-ddg-inputtype")).toBe(false);
    expect(input.hasAttribute("fdprocessedid")).toBe(false);
    expect(input.getAttribute("name")).toBe("title");
  });

  it("restores setAttribute after disconnect so autofill can run", () => {
    installFakeDom();
    installStrip();
    globalThis.window.__bookslotDisconnectExtAttrStrip?.();
    const input = new FakeEl();
    input.setAttribute("data-ddg-inputtype", "unknown");
    expect(input.getAttribute("data-ddg-inputtype")).toBe("unknown");
  });
});
