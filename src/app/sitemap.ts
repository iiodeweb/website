import type { MetadataRoute } from "next"

import { localizedPath, locales } from "@/lib/locale"
import { indexablePaths, languageAlternates, siteUrl } from "@/lib/seo"

export default function sitemap(): MetadataRoute.Sitemap {
  // Omit lastmod until real, per-page content modification dates are available.
  return indexablePaths.flatMap((pathname) => locales.map((locale) => ({
    url: `${siteUrl}${localizedPath(pathname, locale)}`,
    alternates: { languages: languageAlternates(pathname) },
  })))
}
