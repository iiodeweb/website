"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"

import { re27Assets } from "@/content/locales/assets"

type HeroVideoProps = {
  poster: string
}

type NetworkConnection = EventTarget & { saveData?: boolean; effectiveType?: string }

const mobileQuery = "(max-width: 767px)"
const motionQuery = "(prefers-reduced-motion: reduce)"

function getMobileAnimation() {
  const connection = (navigator as Navigator & { connection?: NetworkConnection }).connection
  return window.matchMedia(mobileQuery).matches && !window.matchMedia(motionQuery).matches &&
    !connection?.saveData && !["slow-2g", "2g"].includes(connection?.effectiveType ?? "")
}

function subscribeMobileAnimation(callback: () => void) {
  const queries = [window.matchMedia(mobileQuery), window.matchMedia(motionQuery)]
  const connection = (navigator as Navigator & { connection?: NetworkConnection }).connection
  queries.forEach((query) => query.addEventListener("change", callback))
  connection?.addEventListener("change", callback)
  return () => {
    queries.forEach((query) => query.removeEventListener("change", callback))
    connection?.removeEventListener("change", callback)
  }
}

function getServerMobileAnimation() { return false }

export function HeroVideo({ poster }: HeroVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isReady, setIsReady] = useState(false)
  const [mobileImageFailed, setMobileImageFailed] = useState(false)
  const animateMobile = useSyncExternalStore(subscribeMobileAnimation, getMobileAnimation, getServerMobileAnimation)
  const mobilePoster = re27Assets.heroMobilePoster

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)")
    const connection = (navigator as Navigator & { connection?: NetworkConnection }).connection
    const mobile = window.matchMedia(mobileQuery)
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
        video.src = re27Assets.heroVideo.desktop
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
      if (mobile.matches || preferStill()) {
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
      if (needsGesture && !mobile.matches && isVisible && !document.hidden && !preferStill()) {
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
    mobile.addEventListener("change", updatePlayback)
    for (const event of ["touchend", "pointerup", "keydown"]) {
      document.addEventListener(event, retryAfterGesture, { passive: true })
    }

    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", updatePlayback)
      video.removeEventListener("canplay", updatePlayback)
      motion.removeEventListener("change", updatePlayback)
      connection?.removeEventListener("change", updatePlayback)
      mobile.removeEventListener("change", updatePlayback)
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
        className="iiode-hero-video pointer-events-none absolute inset-0 hidden h-full w-full select-none object-cover md:block"
        onContextMenu={(event) => event.preventDefault()}
        onPlaying={() => setIsReady(true)}
        onError={() => setIsReady(false)}
      />
      {/* Cover the video with the poster, rather than hiding the video itself:
          Safari can defer autoplay while a video is hidden through CSS. */}
      <picture className={`pointer-events-none ${isReady ? "md:opacity-0" : ""}`}>
        {/* Animated WebP is an image in every browser; it needs no video player
            or autoplay permission. Keep the still poster as an error fallback. */}
        {animateMobile && !mobileImageFailed ? (
          <source media={mobileQuery} type="image/webp" srcSet={re27Assets.heroMobileAnimation} />
        ) : null}
        {mobilePoster ? <source media="(max-width: 767px)" srcSet={mobilePoster} /> : null}
        <img
          src={poster}
          alt=""
          width={1280}
          height={720}
          className="absolute inset-0 h-full w-full object-cover"
          loading="eager"
          fetchPriority="high"
          onError={() => { if (animateMobile) setMobileImageFailed(true) }}
        />
      </picture>
    </>
  )
}
