import type { LucideIcon } from "lucide-react";
import {
  Brain,
  Brush,
  Camera,
  Clapperboard,
  Eye,
  GraduationCap,
  HandHeart,
  HeartPulse,
  Music,
  Palette,
  PenTool,
  PersonStanding,
  Salad,
  Scale,
  Scissors,
  ScissorsLineDashed,
  Sparkles,
  Target,
  WandSparkles,
} from "lucide-react";
import type { AppLocale } from "./locales";

type ProfessionLocale = "en" | "uk" | "ru" | "cs" | "de" | "fr";

export type PlatformProfession = {
  id: string;
  icon: LucideIcon;
  labels: Record<ProfessionLocale, string>;
};

export const PLATFORM_PROFESSIONS: readonly PlatformProfession[] = [
  {
    id: "nail-artist",
    icon: Sparkles,
    labels: {
      en: "Nail artist",
      uk: "Манікюрист",
      ru: "Мастер маникюра",
      cs: "Manikérka",
      de: "Nagelstylist",
      fr: "Manucureuse",
    },
  },
  {
    id: "pedicurist",
    icon: Brush,
    labels: {
      en: "Pedicurist",
      uk: "Педикюрист",
      ru: "Мастер педикюра",
      cs: "Pedikérka",
      de: "Pediküristin",
      fr: "Pédicure",
    },
  },
  {
    id: "brow-artist",
    icon: Eye,
    labels: {
      en: "Brow artist",
      uk: "Бровист",
      ru: "Бровист",
      cs: "Stylistka obočí",
      de: "Brauenstylist",
      fr: "Styliste sourcils",
    },
  },
  {
    id: "lash-artist",
    icon: WandSparkles,
    labels: {
      en: "Lash artist",
      uk: "Лашмейкер",
      ru: "Лашмейкер",
      cs: "Lash specialistka",
      de: "Wimpernstylist",
      fr: "Technicienne cils",
    },
  },
  {
    id: "makeup-artist",
    icon: Palette,
    labels: {
      en: "Makeup artist",
      uk: "Візажист",
      ru: "Визажист",
      cs: "Vizážistka",
      de: "Make-up-Artist",
      fr: "Maquilleur",
    },
  },
  {
    id: "hairdresser",
    icon: Scissors,
    labels: {
      en: "Hairdresser",
      uk: "Перукар",
      ru: "Парикмахер",
      cs: "Kadeřník",
      de: "Friseur",
      fr: "Coiffeur",
    },
  },
  {
    id: "massage-therapist",
    icon: HandHeart,
    labels: {
      en: "Massage therapist",
      uk: "Масажист",
      ru: "Массажист",
      cs: "Masér",
      de: "Masseur",
      fr: "Masseur",
    },
  },
  {
    id: "physiotherapist",
    icon: HeartPulse,
    labels: {
      en: "Physiotherapist",
      uk: "Фізіотерапевт",
      ru: "Физиотерапевт",
      cs: "Fyzioterapeut",
      de: "Physiotherapeut",
      fr: "Kinésithérapeute",
    },
  },
  {
    id: "tattoo-artist",
    icon: PenTool,
    labels: {
      en: "Tattoo artist",
      uk: "Тату-майстер",
      ru: "Тату-мастер",
      cs: "Tetovač",
      de: "Tätowierer",
      fr: "Tatoueur",
    },
  },
  {
    id: "photographer",
    icon: Camera,
    labels: {
      en: "Photographer",
      uk: "Фотограф",
      ru: "Фотограф",
      cs: "Fotograf",
      de: "Fotograf",
      fr: "Photographe",
    },
  },
  {
    id: "videographer",
    icon: Clapperboard,
    labels: {
      en: "Videographer",
      uk: "Відеограф",
      ru: "Видеограф",
      cs: "Kameraman",
      de: "Videograf",
      fr: "Vidéaste",
    },
  },
  {
    id: "barber",
    icon: ScissorsLineDashed,
    labels: {
      en: "Barber",
      uk: "Барбер",
      ru: "Барбер",
      cs: "Barber",
      de: "Barbier",
      fr: "Barbier",
    },
  },
  {
    id: "tutor",
    icon: GraduationCap,
    labels: {
      en: "Tutor",
      uk: "Репетитор",
      ru: "Репетитор",
      cs: "Doučovatel",
      de: "Nachhilfelehrer",
      fr: "Tuteur",
    },
  },
  {
    id: "coach",
    icon: Target,
    labels: {
      en: "Coach",
      uk: "Коуч",
      ru: "Коуч",
      cs: "Kouč",
      de: "Coach",
      fr: "Coach",
    },
  },
  {
    id: "yoga-instructor",
    icon: PersonStanding,
    labels: {
      en: "Yoga instructor",
      uk: "Йога-інструктор",
      ru: "Йога-инструктор",
      cs: "Instruktor jógy",
      de: "Yogalehrer",
      fr: "Prof de yoga",
    },
  },
  {
    id: "psychologist",
    icon: Brain,
    labels: {
      en: "Psychologist",
      uk: "Психолог",
      ru: "Психолог",
      cs: "Psycholog",
      de: "Psychologe",
      fr: "Psychologue",
    },
  },
  {
    id: "nutritionist",
    icon: Salad,
    labels: {
      en: "Nutritionist",
      uk: "Нутриціолог",
      ru: "Нутрициолог",
      cs: "Výživový poradce",
      de: "Ernährungsberater",
      fr: "Nutritionniste",
    },
  },
  {
    id: "music-teacher",
    icon: Music,
    labels: {
      en: "Music teacher",
      uk: "Викладач музики",
      ru: "Преподаватель музыки",
      cs: "Učitel hudby",
      de: "Musiklehrer",
      fr: "Prof de musique",
    },
  },
  {
    id: "lawyer",
    icon: Scale,
    labels: {
      en: "Lawyer",
      uk: "Юрист",
      ru: "Юрист",
      cs: "Právník",
      de: "Anwalt",
      fr: "Avocat",
    },
  },
] as const;

function professionLocale(locale: AppLocale): ProfessionLocale {
  if (locale === "uk" || locale === "pl") return "uk";
  if (locale === "ru") return "ru";
  if (locale === "cs") return "cs";
  if (locale === "de") return "de";
  if (locale === "fr") return "fr";
  return "en";
}

export function professionLabels(locale: AppLocale): string[] {
  const lang = professionLocale(locale);
  return PLATFORM_PROFESSIONS.map((profession) => profession.labels[lang]);
}
