import "server-only";
import type { Locale } from "./config";
import type { Dict } from "./dictionaries/en";

const loaders: Record<Locale, () => Promise<Dict>> = {
  en: () => import("./dictionaries/en").then((m) => m.default),
  ar: () => import("./dictionaries/ar").then((m) => m.default),
  hi: () => import("./dictionaries/hi").then((m) => m.default),
  ur: () => import("./dictionaries/ur").then((m) => m.default),
  ru: () => import("./dictionaries/ru").then((m) => m.default),
  zh: () => import("./dictionaries/zh").then((m) => m.default),
  fr: () => import("./dictionaries/fr").then((m) => m.default),
};

export const getDictionary = (l: Locale) => loaders[l]();
export type { Dict };
