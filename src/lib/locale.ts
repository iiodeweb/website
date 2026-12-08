export const locales = ["en", "fr", "de"] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = "en"
export const localeSwitchEnabled = true

export function isLocale(value: string | null | undefined): value is Locale {
  return Boolean(value && locales.includes(value as Locale))
}

/** English keeps the original URLs; translated pages have a language prefix. */
export function stripLocale(pathname: string): string {
  const [prefix, ...segments] = pathname.slice(1).split("/")
  return isLocale(prefix) ? `/${segments.join("/")}` : pathname
}

export function localeFromPath(pathname: string): Locale {
  const prefix = pathname.split("/")[1]
  return isLocale(prefix) ? prefix : defaultLocale
}

export function localizedPath(pathname: string, locale: Locale): string {
  // Leave anchors, email addresses and external links unchanged.
  if (!pathname.startsWith("/") || pathname.startsWith("//")) return pathname
  const path = stripLocale(pathname)
  if (locale === defaultLocale) return path
  return `/${locale}${path === "/" ? "" : path}`
}
