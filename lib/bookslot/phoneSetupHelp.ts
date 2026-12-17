import type { PhoneSetupPlatform } from "./phoneSetup";

const QUERIES: Record<string, Record<PhoneSetupPlatform, string>> = {
  uk: {
    ios: "як встановити веб-додаток на початковий екран iPhone Safari",
    android: "як встановити веб-додаток на головний екран Android Chrome",
  },
  en: {
    ios: "how to add a web app to the Home Screen iPhone Safari",
    android: "how to install a web app on the home screen Android Chrome",
  },
  ru: {
    ios: "как установить веб-приложение на экран Домой iPhone Safari",
    android: "как установить веб-приложение на главный экран Android Chrome",
  },
  de: {
    ios: "Web-App auf den Home-Bildschirm legen iPhone Safari",
    android: "Web-App auf den Startbildschirm installieren Android Chrome",
  },
  fr: {
    ios: "ajouter une application web sur l'écran d'accueil iPhone Safari",
    android: "installer une application web sur l'écran d'accueil Android Chrome",
  },
  es: {
    ios: "añadir una web app a la pantalla de inicio iPhone Safari",
    android: "instalar una web app en la pantalla de inicio Android Chrome",
  },
  "pt-BR": {
    ios: "adicionar um web app à tela inicial iPhone Safari",
    android: "instalar um web app na tela inicial Android Chrome",
  },
  cs: {
    ios: "jak přidat webovou aplikaci na plochu iPhone Safari",
    android: "jak nainstalovat webovou aplikaci na plochu Android Chrome",
  },
  pl: {
    ios: "jak dodać aplikację webową do ekranu początkowego iPhone Safari",
    android: "jak zainstalować aplikację webową na ekranie głównym Android Chrome",
  },
};

export function phoneSetupHelpSearchUrl(input: { platform: PhoneSetupPlatform; locale: string }): string {
  const byLocale = QUERIES[input.locale] ?? QUERIES.en;
  const q = byLocale[input.platform];
  return `https://www.google.com/search?q=${encodeURIComponent(q)}`;
}
