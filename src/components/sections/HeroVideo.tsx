"use client"

import { useEffect, useRef, useState } from "react"

import { re27Assets } from "@/content/locales/assets"

type HeroVideoProps = {
  poster: string
}

type NetworkConnection = EventTarget & { saveData?: boolean; effectiveType?: string }

export function HeroVideo({ poster }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isReady, setIsReady] = useState(false)
  const mobilePoster = re27Assets.heroMobilePoster

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const connection = (navigator as Navigator & { connection?: NetworkConnection }).connection
    let isVisible = false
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
      video.setAttribute("webkit-playsinline", "")
      video.controls = false
      video.disablePictureInPicture = true
      video.disableRemotePlayback = true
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
      if (preferStill()) {
        video.autoplay = false
        video.pause()
        if (video.hasAttribute("src")) {
          video.removeAttribute("src")
          video.load()
        }
        setIsReady(false)
        return
      }
      if (!isVisible || document.hidden) {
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

    // Retry a policy-blocked start during ordinary page interaction, without
    // creating a player or requiring visitors to interact with the background.
    function retryAfterGesture() {
      if (!video) return
      if (needsGesture && isVisible && !document.hidden && !preferStill()) {
        needsGesture = false
        video.autoplay = true
        prepareSource()
        play()
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting
      updatePlayback()
    }, { threshold: 0 })
    observer.observe(video)
    document.addEventListener("visibilitychange", updatePlayback)
    video.addEventListener("canplay", updatePlayback)
    motion.addEventListener("change", updatePlayback)
    connection?.addEventListener("change", updatePlayback)
    for (const event of ["touchend", "pointerup", "keydown"]) {
      document.addEventListener(event, retryAfterGesture, { passive: true })
    }

    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", updatePlayback)
      video.removeEventListener("canplay", updatePlayback)
      motion.removeEventListener("change", updatePlayback)
      connection?.removeEventListener("change", updatePlayback)
      for (const event of ["touchend", "pointerup", "keydown"]) {
        document.removeEventListener(event, retryAfterGesture)
      }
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
        controls={false}
        controlsList="nodownload nofullscreen noremoteplayback"
        disablePictureInPicture
        disableRemotePlayback
        preload="none"
        aria-hidden="true"
        tabIndex={-1}
        className="iiode-hero-video pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
        onContextMenu={(event) => event.preventDefault()}
        onPlaying={() => setIsReady(true)}
        onError={() => setIsReady(false)}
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
    </>
  )
}
