"use client"

import Link from "next/link"
import { useEffect, useState, type CSSProperties } from "react"

import { HeroVideo } from "@/components/sections/HeroVideo"
import type { Re27Copy } from "@/content/re27"
import { re27Assets } from "@/content/locales/assets"

type HeroProps = {
  copy: Re27Copy["hero"]
  preorderLabel: string
}

export function Hero({ copy, preorderLabel }: HeroProps) {
  const productName = copy.title.replace(/^iiode\s*/i, "") || "Re27"
  const [isPreorderVisible, setIsPreorderVisible] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const timeoutId = window.setTimeout(reveal, 2000)

    function reveal() {
      setIsPreorderVisible(true)
      window.clearTimeout(timeoutId)
      controller.abort()
    }

    for (const event of ["scroll", "wheel", "pointermove", "pointerdown", "touchstart", "keydown"]) {
      window.addEventListener(event, reveal, { passive: true, signal: controller.signal })
    }

    return () => {
      window.clearTimeout(timeoutId)
      controller.abort()
    }
  }, [])

  return (
    <section
      className="iiode-hero relative isolate bg-background"
      style={{ "--hero-mobile-poster": `url("${re27Assets.heroMobilePoster}")` } as CSSProperties}
    >
      <HeroVideo poster={copy.image} />
      <div className="absolute inset-0 bg-black/25" />
      <div className="iiode-container relative z-10 h-full text-white">
        <h1 aria-label={copy.title} className="iiode-type-hero absolute inset-x-[var(--content-padding)] top-1/2 flex -translate-y-1/2 items-center justify-between">
          <span className="lowercase">iiode</span>
          <span>{productName}</span>
        </h1>
        <Link
          href="/preorder"
          prefetch={false}
          aria-hidden={!isPreorderVisible}
          tabIndex={isPreorderVisible ? undefined : -1}
          className={`iiode-button iiode-type-1 iiode-hero-preorder whitespace-nowrap ${isPreorderVisible ? "opacity-100" : "pointer-events-none opacity-0"}`}
        >
          {preorderLabel}
        </Link>
      </div>
    </section>
  )
}
