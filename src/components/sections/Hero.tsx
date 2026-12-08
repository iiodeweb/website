"use client"

import Link from "next/link"
import { useEffect, useRef, useState, type CSSProperties } from "react"

import { HeroVideo } from "@/components/sections/HeroVideo"
import type { Re27Copy } from "@/content/re27"
import { re27Assets } from "@/content/locales/assets"

type HeroProps = {
  copy: Re27Copy["hero"]
  preorderLabel: string
  preorderHref: string
}

export function Hero({ copy, preorderLabel, preorderHref }: HeroProps) {
  const productName = copy.title.replace(/^iiode\s*/i, "") || "Re27"
  const [isPreorderVisible, setIsPreorderVisible] = useState(false)
  const sectionRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    if (!section) return
    const mobile = window.matchMedia("(max-width: 767px)")
    const viewport = window.visualViewport
    let frame = 0

    function measure() {
      if (!section) return
      if (!mobile.matches) {
        section.style.removeProperty("--hero-visible-height")
        return
      }
      // Pinch zoom must not shrink the hero. Safari's browser bars do resize it.
      if (viewport && Math.abs(viewport.scale - 1) > 0.01) return
      const height = Math.ceil(viewport?.height ?? window.innerHeight)
      section.style.setProperty("--hero-visible-height", `${height}px`)
    }

    function scheduleMeasure() {
      window.cancelAnimationFrame(frame)
      frame = window.requestAnimationFrame(measure)
    }

    measure()
    window.addEventListener("resize", scheduleMeasure)
    window.addEventListener("orientationchange", scheduleMeasure)
    window.addEventListener("pageshow", scheduleMeasure)
    viewport?.addEventListener("resize", scheduleMeasure)
    mobile.addEventListener("change", scheduleMeasure)
    return () => {
      window.cancelAnimationFrame(frame)
      window.removeEventListener("resize", scheduleMeasure)
      window.removeEventListener("orientationchange", scheduleMeasure)
      window.removeEventListener("pageshow", scheduleMeasure)
      viewport?.removeEventListener("resize", scheduleMeasure)
      mobile.removeEventListener("change", scheduleMeasure)
    }
  }, [])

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
      ref={sectionRef}
      className="iiode-hero relative isolate bg-background"
      style={{ "--hero-mobile-poster": `url("${re27Assets.heroMobilePoster}")` } as CSSProperties}
    >
      <HeroVideo poster={copy.image} />
      <div className="absolute inset-0 bg-black/25" />
      <div className="iiode-hero-content iiode-container relative z-10 h-full text-white">
        <h1 aria-label={copy.title} className="iiode-type-hero absolute inset-x-[var(--content-padding)] top-1/2 flex -translate-y-1/2 items-center justify-between">
          <span className="lowercase">iiode</span>
          <span>{productName}</span>
        </h1>
        <Link
          href={preorderHref}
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
