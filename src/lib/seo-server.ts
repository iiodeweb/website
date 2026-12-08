import { getLocale } from "@/lib/locale-server"
import { buildPageMetadata } from "@/lib/seo"

export async function pageMetadata(pathname: string) {
  return buildPageMetadata(pathname, await getLocale())
}
