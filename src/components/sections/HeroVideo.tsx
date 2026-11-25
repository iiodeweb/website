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
  const videoRef = useRef<HTMLVideoElement>(null)
  const toggleRef = useRef<(() => void) | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isEnhanced, setIsEnhanced] = useState(false)
  const mobilePoster = getMobileVariant(poster)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const connection = (navigator as Navigator & { connection?: NetworkConnection }).connection
    let isVisible = false
    let userPaused = false
    let manualPlayback = false
    let needsGesture = false

    function preferStill() {
      return motion.matches || connection?.saveData || ["slow-2g", "2g"].includes(connection?.effectiveType ?? "")
    }

    function prepareSource() {
      if (!video) return
      // Set both the DOM property and attribute before loading for mobile Safari.
      video.muted = true
      video.defaultMuted = true
      video.setAttribute("muted", "")
      video.playsInline = true
      if (!video.hasAttribute("src")) {
        const variant = window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop"
        video.src = re27Assets.heroVideo[variant]
        video.load()
      } else if (video.error) {
        video.load()
      }
    }

    function play() {
      if (!video) return
      void video.play().catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "NotAllowedError") needsGesture = true
      })
    }

    function updatePlayback() {
      if (!video) return
      if (preferStill() && !manualPlayback) {
        video.autoplay = false
        video.pause()
        if (video.hasAttribute("src")) {
          video.removeAttribute("src")
          video.load()
        }
        setIsReady(false)
        return
      }
      if (!isVisible || document.hidden || userPaused) {
        video.autoplay = false
        video.pause()
        return
      }
      // The poster loads independently; it must not hold up the first frame.
      if (needsGesture) return
      video.autoplay = true
      prepareSource()
      play()
    }

    function onPreferenceChange() {
      manualPlayback = false
      updatePlayback()
    }

    toggleRef.current = () => {
      if (video.paused) {
        userPaused = false
        needsGesture = false
        manualPlayback = true
        video.autoplay = true
        prepareSource()
        // Keep play() inside the tap/click handler to preserve user activation.
        play()
      } else {
        userPaused = true
        video.autoplay = false
        video.pause()
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      setIsEnhanced(true)
      updatePlayback()
    }, { threshold: 0 })
    observer.observe(video)
    document.addEventListener("visibilitychange", updatePlayback)
    video.addEventListener("canplay", updatePlayback)
    motion.addEventListener("change", onPreferenceChange)
    connection?.addEventListener("change", onPreferenceChange)

    return () => {
      toggleRef.current = null
      observer.disconnect()
      document.removeEventListener("visibilitychange", updatePlayback)
      video.removeEventListener("canplay", updatePlayback)
      motion.removeEventListener("change", onPreferenceChange)
      connection?.removeEventListener("change", onPreferenceChange)
      video.pause()
      video.removeAttribute("src")
      video.load()
    }
  }, [poster])

  return (
    <>
      <video
        ref={videoRef}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        onPlaying={() => { setIsReady(true); setIsPlaying(true) }}
        onPause={() => setIsPlaying(false)}
        onError={() => { setIsReady(false); setIsPlaying(false) }}
      />
      {/* Cover the video with the poster, rather than hiding the video itself:
          Safari can defer autoplay while a video is hidden through CSS. */}
      <picture className={`pointer-events-none ${isReady ? "opacity-0" : ""}`}>
        {mobilePoster ? <source media="(max-width: 767px)" srcSet={mobilePoster} /> : null}
        <img
          src={poster}
          alt=""
          width={1280}
          height={720}
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
        />
      </picture>
      {isEnhanced ? (
        <button
          type="button"
          onClick={() => toggleRef.current?.()}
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
