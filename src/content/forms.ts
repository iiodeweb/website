import type { Locale } from "@/lib/locale"

export type FormCopy = {
  pressTitle: string
  newsletterTitle: string
  close: string
  loading: string
  loadError: string
  contact: string
  downloadStarted: string
  downloadManually: string
  newsletterSuccess: string
  pressSubmit: string
  newsletterSubmit: string
  firstName: string
  lastName: string
  email: string
  required: string
}

const forms: Record<Locale, FormCopy> = {
  en: {
    pressTitle: "Press preview", newsletterTitle: "Newsletter", close: "Close",
    loading: "Loading the form…", loadError: "The form could not be loaded. Please try again later.",
    contact: "You can also contact", downloadStarted: "Your download should start automatically.",
    downloadManually: "Download manually", newsletterSuccess: "Thanks. You are now subscribed to the iiode newsletter.",
    pressSubmit: "Download", newsletterSubmit: "Subscribe", firstName: "First name", lastName: "Surname",
    email: "Email address", required: "Please complete this required field.",
  },
  fr: {
    pressTitle: "Aperçu presse", newsletterTitle: "Newsletter", close: "Fermer",
    loading: "Chargement du formulaire…", loadError: "Le formulaire n’a pas pu être chargé. Veuillez réessayer plus tard.",
    contact: "Vous pouvez aussi contacter", downloadStarted: "Votre téléchargement devrait démarrer automatiquement.",
    downloadManually: "Télécharger manuellement", newsletterSuccess: "Merci. Vous êtes maintenant abonné·e à la newsletter iiode.",
    pressSubmit: "Télécharger", newsletterSubmit: "S’abonner", firstName: "Prénom", lastName: "Nom",
    email: "Adresse e-mail", required: "Veuillez remplir ce champ obligatoire.",
  },
  de: {
    pressTitle: "Pressevorschau", newsletterTitle: "Newsletter", close: "Schließen",
    loading: "Das Formular wird geladen…", loadError: "Das Formular konnte nicht geladen werden. Bitte versuchen Sie es später erneut.",
    contact: "Sie erreichen uns auch unter", downloadStarted: "Ihr Download sollte automatisch starten.",
    downloadManually: "Manuell herunterladen", newsletterSuccess: "Vielen Dank. Sie haben den iiode Newsletter abonniert.",
    pressSubmit: "Herunterladen", newsletterSubmit: "Abonnieren", firstName: "Vorname", lastName: "Nachname",
    email: "E-Mail-Adresse", required: "Bitte füllen Sie dieses Pflichtfeld aus.",
  },
}

export function getFormCopy(locale: Locale): FormCopy {
  return forms[locale]
}
