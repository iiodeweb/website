"use client"

import { usePathname } from "next/navigation"
import { useState } from "react"

import { localizedPath, locales, type Locale } from "@/lib/locale"

type LanguageToggleProps = {
  locale: Locale
  className?: string
  pushLayout?: boolean
}

export function LanguageToggle({
  locale,
  className,
  pushLayout = false,
}: LanguageToggleProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const availableLocales = locales.filter((option) => option !== locale)
  const containerClass = pushLayout
    ? isOpen
      ? "w-[108px]"
      : "w-7"
    : "w-auto"
  const showInactiveLocales = pushLayout || isOpen

  return (
    <div
      className={`overflow-hidden transition-[width] duration-200 ease-out ${containerClass} ${className ?? ""}`}
    >
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          className="w-7 cursor-pointer text-center iiode-type-2 uppercase text-current transition-colors"
          aria-expanded={isOpen}
        >
          {locale.toUpperCase()}
        </button>
        {availableLocales.map((option) => (
          <a
            key={option}
            href={localizedPath(pathname, option)}
            hrefLang={option}
            lang={option}
            aria-hidden={!isOpen}
            tabIndex={isOpen ? undefined : -1}
            onClick={(event) => {
              // A document navigation also updates the root layout's lang and consent copy.
              event.currentTarget.href = `${localizedPath(pathname, option)}${window.location.search}${window.location.hash}`
            }}
            className={`w-7 cursor-pointer text-center iiode-type-2 uppercase text-current transition-colors ${
              !showInactiveLocales ? "hidden" : pushLayout && !isOpen
                ? "pointer-events-none opacity-0"
                : "opacity-100"
            }`}
          >
            {option.toUpperCase()}
          </a>
        ))}
      </div>
    </div>
  )
}
