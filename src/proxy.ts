import { NextResponse, type NextRequest } from "next/server"

import { defaultLocale, localeFromPath, stripLocale } from "@/lib/locale"

// Rewrite only website pages, never API endpoints or public files.
const pagePaths = new Set([
  "/", "/about", "/collaborations", "/downloads", "/preorder",
  "/termsconditions", "/downloads/press-preview-ready",
])

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const locale = localeFromPath(pathname)
  const pagePath = stripLocale(pathname)

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-iiode-locale", locale)

  if (locale !== defaultLocale && pagePaths.has(pagePath)) {
    const url = new URL(request.url)
    url.pathname = pagePath
    return NextResponse.rewrite(url, { request: { headers: requestHeaders } })
  }

  return NextResponse.next({ request: { headers: requestHeaders } })
}

export const config = {
  matcher: ["/((?!api(?:/|$)|_next(?:/|$)|assets(?:/|$)|.*\\.).*)"],
}
