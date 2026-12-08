import { headers } from "next/headers"

import { defaultLocale, isLocale, localeSwitchEnabled, type Locale } from "./locale"

export async function getLocale(): Promise<Locale> {
  if (!localeSwitchEnabled) {
    return defaultLocale
  }

  // Proxy derives this header from the URL and overwrites incoming values.
  // Cookies must not change the language of a crawlable URL.
  const requestHeaders = await headers()
  const locale = requestHeaders.get("x-iiode-locale")
  return isLocale(locale) ? locale : defaultLocale
}
