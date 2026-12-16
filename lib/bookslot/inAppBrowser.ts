/** Instagram / Facebook / Telegram in-app browsers and Android WebView. */
export function isInAppBrowser(ua: string | null | undefined): boolean {
  if (!ua) return false;
  const n = ua.toLowerCase();
  if (n.includes("instagram")) return true;
  if (n.includes("fban") || n.includes("fbav")) return true;
  if (n.includes("telegram")) return true;
  if (n.includes("android") && (n.includes("; wv") || n.includes(" wv)"))) return true;
  return false;
}
