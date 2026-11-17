import "./globals.css"
import type { Metadata, Viewport } from "next"
import { Manrope } from "next/font/google"
import { Providers } from "./providers"
import { Navbar } from "@/components/Navbar"
import { ConditionalShopFooter } from "@/components/sushiboss/ConditionalShopFooter"
import { Background } from "@/components/Background"
import { DynamicTitle } from "@/components/DynamicTitle"
import { headers } from "next/headers"
import { getLocaleFromCookies, getTranslations, type Locale } from "@/lib/i18n"

const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-manrope" })

async function detectLocaleFromHeaders(): Promise<Locale> {
    const headersList = await headers()
    const cookieHeader = headersList.get("cookie") || ""
    const acceptLanguage = headersList.get("accept-language") || ""
    
    // First try to get from cookies
    if (cookieHeader) {
        const cookieLocale = getLocaleFromCookies(cookieHeader)
        if (
            cookieLocale &&
            cookieLocale in { uk: true, ru: true, en: true, de: true, fr: true, es: true, "pt-BR": true, cs: true, pl: true }
        ) {
            return cookieLocale
        }
    }
    
    // Detect from Accept-Language header
    if (acceptLanguage) {
        const langParts = acceptLanguage.split(",")[0].split("-")
        const langCode = langParts[0].toLowerCase()
        const regionCode = langParts[1]?.toUpperCase()
        
        // Check for pt-BR specifically first
        if (langCode === "pt" && regionCode === "BR") {
            return "pt-BR"
        }
        
        // Map browser language to our locale
        const langMap: Record<string, Locale> = {
            uk: "uk",
            ru: "ru",
            en: "en",
            de: "de",
            fr: "fr",
            es: "es",
            pt: "pt-BR",
            cs: "cs",
            pl: "pl",
        }
        
        if (langCode in langMap) {
            return langMap[langCode]
        }
    }
    
    // Default to English
    return "en"
}

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#f4f4f0" },
        { media: "(prefers-color-scheme: dark)", color: "#0c1010" },
    ],
}

export async function generateMetadata(): Promise<Metadata> {
    const locale = await detectLocaleFromHeaders()
    const translations = getTranslations(locale)
    
    return {
        title: translations.common.appName,
        description: translations.home.metaDescription,
        icons: {
            icon: [{ url: "/images/brand/favicon.png", type: "image/png" }],
            apple: [{ url: "/images/brand/favicon.png", type: "image/png" }],
        },
    }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const locale = await detectLocaleFromHeaders()
    return (
        <html lang={locale} suppressHydrationWarning data-scroll-behavior="smooth">
        <head suppressHydrationWarning>
            <script
                suppressHydrationWarning
                dangerouslySetInnerHTML={{
                    __html: `
                        // Mark as hydrated immediately to prevent content hiding
                        // This runs before React hydrates, preventing black screen flash
                        (function() {
                            try {
                                var stored = localStorage.getItem('app_locale');
                                if (stored) {
                                    document.documentElement.lang = stored;
                                    if (!/(?:^|;\\s*)app_locale=/.test(document.cookie)) {
                                        document.cookie = 'app_locale=' + encodeURIComponent(stored) + '; Path=/; Max-Age=31536000; SameSite=Lax';
                                    }
                                }
                            } catch (e) {}
                            var EXT_ATTRS = ['bis_skin_checked', 'bis_register', 'data-ddg-inputtype'];
                            function isExtAttr(name) {
                                if (!name) return false;
                                if (EXT_ATTRS.indexOf(name) >= 0) return true;
                                return name.indexOf('data-ddg-') === 0;
                            }
                            function stripExtAttr(el) {
                                if (!el || el.nodeType !== 1) return;
                                if (el.getAttributeNames) {
                                    el.getAttributeNames().forEach(function(name) {
                                        if (isExtAttr(name)) el.removeAttribute(name);
                                    });
                                } else {
                                    for (var i = 0; i < EXT_ATTRS.length; i++) {
                                        var attrName = EXT_ATTRS[i];
                                        if (el.hasAttribute(attrName)) el.removeAttribute(attrName);
                                    }
                                }
                            }
                            function stripExtAttrs(root) {
                                stripExtAttr(root);
                                if (root.querySelectorAll) {
                                    root.querySelectorAll('*').forEach(stripExtAttr);
                                }
                            }
                            stripExtAttrs(document.documentElement);
                            try {
                                var extObserver = new MutationObserver(function(mutations) {
                                    for (var i = 0; i < mutations.length; i++) {
                                        var m = mutations[i];
                                        if (m.type === 'attributes' && isExtAttr(m.attributeName)) {
                                            m.target.removeAttribute(m.attributeName);
                                        }
                                        if (m.addedNodes) {
                                            m.addedNodes.forEach(function(node) {
                                                if (node.nodeType === 1) stripExtAttrs(node);
                                            });
                                        }
                                    }
                                });
                                extObserver.observe(document.documentElement, {
                                    subtree: true,
                                    attributes: true,
                                    childList: true
                                });
                                window.setTimeout(function() { extObserver.disconnect(); }, 2500);
                            } catch (e) {}
                            document.documentElement.classList.add('hydrated');
                        })();
                    `,
                }}
            />
        </head>
        <body
            className={`${manrope.variable} flex min-h-dvh flex-col overflow-x-clip font-sans antialiased`}
            suppressHydrationWarning
        >
        <Background />
        <div className="flex min-h-0 w-full flex-1 flex-col">
            <Providers initialLocale={locale}>
                <DynamicTitle />
                <Navbar />
                <main className="relative z-10 flex min-h-0 w-full flex-1 flex-col pt-[calc(var(--app-header-height)+env(safe-area-inset-top,0px))]">
                    {children}
                    <ConditionalShopFooter />
                </main>
            </Providers>
        </div>
        </body>
        </html>
    )
}