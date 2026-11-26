declare global {
  interface Window {
    __bookslotDisconnectExtAttrStrip?: () => void;
    __bookslotExtAttrStripInstalled?: boolean;
  }
}

export function disconnectExtensionAttrStrip() {
  window.__bookslotDisconnectExtAttrStrip?.();
}
