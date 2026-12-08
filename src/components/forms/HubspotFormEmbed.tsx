"use client"

import { useEffect, useId, useRef, useState } from "react"

import { hubspotConfig } from "@/content/hubspot"
import { getFormCopy } from "@/content/forms"
import type { Locale } from "@/lib/locale"

declare global {
  interface Window {
    hbspt?: {
      forms?: {
        create: (options: Record<string, unknown>) => void
      }
    }
  }
}

type HubspotFormEmbedProps = {
  region: string
  portalId: string
  formId: string
  fallbackEmail?: string
  onSubmitted?: () => void
  locale: Locale
  submitLabel: string
}

type HubspotSubmissionEventDetail = {
  formId?: string
}

type HubspotLegacyMessageData = {
  type?: string
  eventName?: string
  id?: string
  formId?: string
  formGuid?: string
}

let hubspotEmbedLoadPromise: Promise<void> | null = null
let hubspotEmbedRetry = 0

function loadHubspotEmbedScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("HubSpot forms can only load in the browser"))
  }

  if (window.hbspt?.forms?.create) {
    return Promise.resolve()
  }

  if (hubspotEmbedLoadPromise) {
    return hubspotEmbedLoadPromise
  }

  hubspotEmbedLoadPromise = new Promise<void>((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[data-hubspot-forms="true"], script[src="${hubspotConfig.embedScriptSrc}"]`,
    )

    const script = existingScript ?? document.createElement("script")
    const cleanup = () => {
      window.clearTimeout(timeout)
      window.clearInterval(poll)
      script.removeEventListener("load", checkReady)
      script.removeEventListener("error", fail)
    }
    const checkReady = () => {
      if (!window.hbspt?.forms?.create) return
      cleanup()
      resolve()
    }
    const fail = () => {
      cleanup()
      script.remove()
      reject(new Error("HubSpot forms failed to load"))
    }
    // Cover both the script request and API initialization, including an
    // existing script whose load event already fired.
    const timeout = window.setTimeout(fail, 10000)
    const poll = window.setInterval(checkReady, 100)
    script.addEventListener("load", checkReady)
    script.addEventListener("error", fail)

    if (!existingScript) {
      const scriptUrl = new URL(hubspotConfig.embedScriptSrc)
      if (hubspotEmbedRetry > 0) {
        // A removed script can still have a stalled request in the browser.
        // Give retries a fresh URL so they do not reuse that pending request.
        scriptUrl.searchParams.set("iiodeRetry", String(hubspotEmbedRetry))
      }
      script.src = scriptUrl.toString()
      script.async = true
      script.defer = true
      script.dataset.hubspotForms = "true"
      document.head.appendChild(script)
    }
    checkReady()
  }).catch((error) => {
    // Opening a form again should retry after a network failure or timeout.
    hubspotEmbedLoadPromise = null
    hubspotEmbedRetry += 1
    throw error
  })

  return hubspotEmbedLoadPromise
}

export function HubspotFormEmbed({
  region,
  portalId,
  formId,
  fallbackEmail,
  onSubmitted,
  locale,
  submitLabel,
}: HubspotFormEmbedProps) {
  const copy = getFormCopy(locale)
  const targetId = useId().replace(/:/g, "")
  const hostRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading")
  const submissionHandledRef = useRef(false)

  useEffect(() => {
    submissionHandledRef.current = false
  }, [formId, targetId])

  useEffect(() => {
    const handleSubmitted = () => {
      if (submissionHandledRef.current) {
        return
      }

      submissionHandledRef.current = true
      onSubmitted?.()
    }

    const handleSuccessEvent = (event: Event) => {
      const detail = (event as CustomEvent<HubspotSubmissionEventDetail>).detail
      if (!detail) {
        return
      }

      if (!detail.formId || detail.formId === formId) {
        handleSubmitted()
      }
    }

    const handleLegacyMessage = (event: MessageEvent<HubspotLegacyMessageData>) => {
      const data = event.data
      if (!data || typeof data !== "object") {
        return
      }

      if (data.type !== "hsFormCallback" || data.eventName !== "onFormSubmitted") {
        return
      }

      const messageFormId = data.id ?? data.formGuid ?? data.formId
      if (!messageFormId || messageFormId === formId) {
        handleSubmitted()
      }
    }

    window.addEventListener("hs-form-event:on-submission:success", handleSuccessEvent as EventListener)
    window.addEventListener("message", handleLegacyMessage)

    return () => {
      window.removeEventListener("hs-form-event:on-submission:success", handleSuccessEvent as EventListener)
      window.removeEventListener("message", handleLegacyMessage)
    }
  }, [formId, onSubmitted, targetId])

  useEffect(() => {
    let cancelled = false
    const host = hostRef.current
    if (!host) return
    const observer = new MutationObserver(() => {
      if (host.querySelector("iframe, form")) setStatus("ready")
    })
    observer.observe(host, { childList: true, subtree: true })

    async function mountForm() {
      try {
        await loadHubspotEmbedScript()
        if (cancelled) {
          return
        }

        window.hbspt?.forms?.create({
          region,
          portalId,
          formId,
          target: `#${targetId}`,
          formInstanceId: targetId,
          locale,
          translations: { [locale]: {
            fieldLabels: { firstname: copy.firstName, lastname: copy.lastName, email: copy.email },
            submitText: submitLabel,
            required: copy.required,
          } },
          onFormSubmitted: () => {
            if (submissionHandledRef.current) {
              return
            }

            submissionHandledRef.current = true
            onSubmitted?.()
          },
        })
      } catch {
        if (!cancelled) {
          setStatus("error")
        }
      }
    }

    void mountForm()

    return () => {
      cancelled = true
      observer.disconnect()
      host.replaceChildren()
    }
  }, [copy, formId, locale, onSubmitted, portalId, region, submitLabel, targetId])

  return (
    <div className="iiode-hubspot-form-body-host">
      {status === "loading" ? <p role="status" className="px-4 pb-4 iiode-type-small">{copy.loading}</p> : null}
      {status === "error" ? (
        <p role="alert" className="px-4 pb-4 iiode-type-small">
          {copy.loadError}{fallbackEmail ? <> {copy.contact} <a href={`mailto:${fallbackEmail}`} className="underline">{fallbackEmail}</a>.</> : null}
        </p>
      ) : null}
      <div ref={hostRef} id={targetId} className="iiode-hubspot-form-shell" />
    </div>
  )
}
