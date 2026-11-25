"use client"

import { useEffect, useRef, useState } from "react"

import { re27Assets } from "@/content/locales/assets"
import { getMobileVariant } from "@/lib/responsive-asset"

type HeroVideoProps = {
  poster: string
  playLabel: string
  pauseLabel: string
}

type NetworkConnection = EventTarget & { saveData?: boolean; effectiveType?: string }

export function HeroVideo({ poster, playLabel, pauseLabel }: HeroVideoProps) {
  const imageRef = useRef<HTMLImageElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const userPaused = useRef(false)
  const [isReady, setIsReady] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasSource, setHasSource] = useState(false)
  const mobilePoster = getMobileVariant(poster)

  useEffect(() => {
    const video = videoRef.current
    const image = imageRef.current
    if (!video || !image) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const connection = (navigator as Navigator & { connection?: NetworkConnection }).connection
    let isVisible = false
    let posterLoaded = image.complete

    function updatePlayback() {
      if (!video) return
      const saveData = connection?.saveData || ["slow-2g", "2g"].includes(connection?.effectiveType ?? "")
      if (motion.matches || saveData) {
        video.pause()
        if (video.hasAttribute("src")) {
          video.removeAttribute("src")
          video.load()
        }
        setHasSource(false)
        setIsReady(false)
        return
      }
      if (!isVisible || document.hidden || userPaused.current) {
        video.pause()
        return
      }
      if (!posterLoaded) return

      if (!video.hasAttribute("src")) {
        // Select once per load so resizing does not restart or download both variants.
        const variant = window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop"
        video.src = re27Assets.heroVideo[variant]
        video.load()
        setHasSource(true)
      }
      // Autoplay may be blocked by browser policy; the poster and play button remain.
      void video.play().catch(() => {})
    }

    function onPosterLoaded() {
      posterLoaded = true
      updatePlayback()
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      updatePlayback()
    }, { threshold: 0 })
    observer.observe(video)
    image.addEventListener("load", onPosterLoaded)
    image.addEventListener("error", onPosterLoaded)
    document.addEventListener("visibilitychange", updatePlayback)
    motion.addEventListener("change", updatePlayback)
    connection?.addEventListener("change", updatePlayback)

    return () => {
      observer.disconnect()
      image.removeEventListener("load", onPosterLoaded)
      image.removeEventListener("error", onPosterLoaded)
      document.removeEventListener("visibilitychange", updatePlayback)
      motion.removeEventListener("change", updatePlayback)
      connection?.removeEventListener("change", updatePlayback)
      video.pause()
      video.removeAttribute("src")
      video.load()
    }
  }, [poster])

  function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) {
      userPaused.current = false
      void video.play().catch(() => {})
    } else {
      userPaused.current = true
      video.pause()
    }
  }

  return (
    <>
      <picture>
        {mobilePoster ? <source media="(max-width: 767px)" srcSet={mobilePoster} /> : null}
        <img
          ref={imageRef}
          src={poster}
          alt=""
          width={1920}
          height={1080}
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
      </picture>
      <video
        ref={videoRef}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${isReady ? "opacity-100" : "opacity-0"}`}
        onPlaying={() => { setIsReady(true); setIsPlaying(true) }}
        onPause={() => setIsPlaying(false)}
        onError={() => { setIsReady(false); setHasSource(false) }}
      />
      {hasSource ? (
        <button
          type="button"
          onClick={togglePlayback}
          aria-label={isPlaying ? pauseLabel : playLabel}
          className="iiode-hero-video-control absolute z-20 inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/60 text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            {isPlaying ? <path d="M6 4h4v16H6zm8 0h4v16h-4z" /> : <path d="m7 3 15 9-15 9z" />}
          </svg>
        </button>
      ) : null}
    </>
  )
}
