export const locales = ["en", "ar", "hi", "ur", "ru", "zh", "fr"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const rtlLocales: Locale[] = ["ar", "ur"];
export const isRtl = (l: Locale) => rtlLocales.includes(l);

/** hreflang / BCP-47 tags used in <html lang> and alternates */
export const htmlLang: Record<Locale, string> = {
  en: "en",
  ar: "ar",
  hi: "hi",
  ur: "ur",
  ru: "ru",
  zh: "zh-Hans",
  fr: "fr",
};

/** Intl locale for number/currency formatting */
export const intlLocale: Record<Locale, string> = {
  en: "en-AE",
  ar: "ar-AE",
  hi: "hi-IN",
  ur: "ur-PK",
  ru: "ru-RU",
  zh: "zh-CN",
  fr: "fr-FR",
};

export const localeNames: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
  hi: "हिन्दी",
  ur: "اردو",
  ru: "Русский",
  zh: "中文",
  fr: "Français",
};

export const ogLocale: Record<Locale, string> = {
  en: "en_US",
  ar: "ar_AE",
  hi: "hi_IN",
  ur: "ur_PK",
  ru: "ru_RU",
  zh: "zh_CN",
  fr: "fr_FR",
};

export const hasLocale = (l: string): l is Locale =>
  (locales as readonly string[]).includes(l);
