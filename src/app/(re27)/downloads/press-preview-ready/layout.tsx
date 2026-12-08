import type { ReactNode } from "react"

import { pageMetadata } from "@/lib/seo-server"

export function generateMetadata() {
  return pageMetadata("/downloads/press-preview-ready")
}

export default function PressPreviewLayout({ children }: { children: ReactNode }) {
  return children
}
