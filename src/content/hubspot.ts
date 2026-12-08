import type { Locale } from '@/lib/locale';

export type HubspotFormConfig = {
  region: string;
  portalId: string;
  formId: string;
  modalTitle: string;
  localizedFormIds?: Partial<Record<Locale, string>>;
};

export const hubspotConfig = {
  portalId: '147603542',
  region: 'eu1',
  embedScriptSrc: 'https://js-eu1.hsforms.net/forms/embed/v2.js',
  forms: {
    newsletter: {
      region: 'eu1',
      portalId: '147603542',
      formId: '12e7d4cd-95de-42c3-80ec-f2c33b84dcde',
      modalTitle: 'Newsletter',
      localizedFormIds: {
        fr: process.env.NEXT_PUBLIC_HUBSPOT_NEWSLETTER_FORM_FR,
        de: process.env.NEXT_PUBLIC_HUBSPOT_NEWSLETTER_FORM_DE,
      },
    },
    pressPreview: {
      region: 'eu1',
      portalId: '147603542',
      formId: 'b0f1e703-ea76-446b-b6b7-0fb62198a343',
      modalTitle: 'Press Preview',
      localizedFormIds: {
        fr: process.env.NEXT_PUBLIC_HUBSPOT_PRESS_FORM_FR,
        de: process.env.NEXT_PUBLIC_HUBSPOT_PRESS_FORM_DE,
      },
    },
  },
} as const satisfies {
  portalId: string;
  region: string;
  embedScriptSrc: string;
  forms: Record<string, HubspotFormConfig>;
};
export function getHubspotForm(kind: keyof typeof hubspotConfig.forms, locale: Locale) {
  const form = hubspotConfig.forms[kind];
  const translatedId = locale === 'en' ? undefined : form.localizedFormIds[locale];
  return { ...form, formId: translatedId?.trim() || form.formId };
}
