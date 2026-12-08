import type { Metadata } from "next"

import { re27Assets } from "@/content/locales/assets"
import { localizedPath, locales, type Locale } from "@/lib/locale"

export const siteUrl = "https://iiode.com"
export const indexablePaths = ["/", "/about", "/collaborations", "/downloads", "/preorder"] as const
type IndexablePath = (typeof indexablePaths)[number]
type SearchCopy = { title: string; description: string }

const searchCopy: Record<Locale, Record<IndexablePath, SearchCopy>> = {
  en: {
    "/": {
      title: "Re27 — Lighting made conscious",
      description: "Discover iiode Re27, a serviceable light bulb combining natural light quality, gentle smart control and recycled materials.",
    },
    "/about": {
      title: "About iiode",
      description: "Meet iiode, the team behind Re27. Discover our approach to conscious lighting and find our contact details in Lausanne, Switzerland.",
    },
    "/collaborations": {
      title: "Lighting collaborations",
      description: "Explore iiode's lighting collaborations: shared projects bringing together design, materials and new ways to work with light.",
    },
    "/downloads": {
      title: "Press downloads",
      description: "Access iiode's press preview, images and information about our lighting projects. Find materials for your publication and contact our team.",
    },
    "/preorder": {
      title: "Pre-order Re27",
      description: "Pre-order your iiode Re27 lighting system. Explore the available options, choose your configuration and review pricing before checkout.",
    },
  },
  fr: {
    "/": {
      title: "Re27 — Un éclairage conscient",
      description: "Découvrez iiode Re27, une ampoule réparable associant une lumière naturelle de qualité, un contrôle connecté intuitif et des matériaux recyclés.",
    },
    "/about": {
      title: "À propos d’iiode",
      description: "Rencontrez iiode, l’équipe à l’origine de Re27. Découvrez notre approche de l’éclairage et nos coordonnées à Lausanne, en Suisse.",
    },
    "/collaborations": {
      title: "Collaborations autour de la lumière",
      description: "Explorez les collaborations d’iiode : des projets communs qui réunissent design, matériaux et nouvelles façons de travailler la lumière.",
    },
    "/downloads": {
      title: "Téléchargements presse",
      description: "Accédez à l’aperçu presse d’iiode, aux images et aux informations sur nos projets d’éclairage. Retrouvez les coordonnées de notre équipe.",
    },
    "/preorder": {
      title: "Précommander Re27",
      description: "Précommandez votre système d’éclairage iiode Re27. Découvrez les options, choisissez votre configuration et consultez les prix avant de commander.",
    },
  },
  de: {
    "/": {
      title: "Re27 — Bewusstes Licht",
      description: "Entdecken Sie iiode Re27: ein reparierbares Leuchtmittel mit natürlicher Lichtqualität, intuitiver smarter Steuerung und recycelten Materialien.",
    },
    "/about": {
      title: "Über iiode",
      description: "Lernen Sie iiode kennen, das Team hinter Re27. Entdecken Sie unseren Ansatz für bewusstes Licht und unsere Kontaktdaten in Lausanne, Schweiz.",
    },
    "/collaborations": {
      title: "Licht und Zusammenarbeit",
      description: "Entdecken Sie die Lichtkooperationen von iiode: gemeinsame Projekte rund um Design, Materialien und neue Möglichkeiten, mit Licht zu arbeiten.",
    },
    "/downloads": {
      title: "Presse-Downloads",
      description: "Hier finden Sie die Pressevorschau von iiode, Bilder und Informationen zu unseren Lichtprojekten sowie die Kontaktdaten unseres Teams.",
    },
    "/preorder": {
      title: "Re27 vorbestellen",
      description: "Bestellen Sie Ihr iiode Re27 Lichtsystem vor. Entdecken Sie die Optionen, wählen Sie Ihre Konfiguration und prüfen Sie die Preise vor dem Kauf.",
    },
  },
}

export function languageAlternates(pathname: string): Record<string, string> {
  return {
    ...Object.fromEntries(locales.map((locale) => [locale, `${siteUrl}${localizedPath(pathname, locale)}`])),
    "x-default": `${siteUrl}${pathname}`,
  }
}

export function buildPageMetadata(pathname: string, locale: Locale): Metadata {
  const indexed = indexablePaths.includes(pathname as IndexablePath)
  const copy = indexed ? searchCopy[locale][pathname as IndexablePath] : pathname === "/termsconditions" ? {
    title: "General Terms and Conditions",
    description: "General terms and conditions for the iiode website.",
  } : {
    title: "Press preview download",
    description: "Download your iiode press preview.",
  }
  const title = `${copy.title} | iiode`
  const url = `${siteUrl}${localizedPath(pathname, locale)}`

  return {
    title: { absolute: title },
    description: copy.description,
    alternates: {
      canonical: url,
      ...(indexed ? { languages: languageAlternates(pathname) } : {}),
    },
    ...(!indexed ? { robots: { index: false, follow: true } } : {}),
    openGraph: {
      type: "website", siteName: "iiode", title, description: copy.description, url,
      locale: { en: "en_GB", fr: "fr_CH", de: "de_CH" }[locale],
      images: [{ url: re27Assets.heroImage, alt: "iiode Re27" }],
    },
    twitter: {
      card: "summary_large_image", title, description: copy.description,
      images: [re27Assets.heroImage],
    },
  }
}
