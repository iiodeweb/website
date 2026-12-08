import Link from 'next/link';

import { HubspotFormModalTrigger } from '@/components/forms/HubspotFormModalTrigger';
import { getHubspotForm } from '@/content/hubspot';
import { getFormCopy } from '@/content/forms';
import { getSiteCopy, siteConfig } from '@/content/site';
import { localizedPath, type Locale } from '@/lib/locale';

type FooterProps = {
  locale: Locale;
};

export function Footer({ locale }: FooterProps) {
  const copy = getSiteCopy(locale);
  const formCopy = getFormCopy(locale);
  const newsletter = getHubspotForm('newsletter', locale);

  return (
    <footer id='contact' className='bg-background text-foreground border-t border-foreground/20'>
      <div className='iiode-container py-8 md:py-10'>
        <div className='grid grid-cols-2 gap-y-5 xl:grid-cols-4 xl:gap-y-4'>
          <div className='iiode-hover-group grid content-start gap-y-1'>
            {siteConfig.footerLinks.left.map((link) => (
              <Link key={link.href} href={localizedPath(link.href, locale)} className='block iiode-type-2 leading-6' target={link.href.startsWith('http') ? '_blank' : undefined} rel={link.href.startsWith('http') ? 'noreferrer' : undefined}>
                {copy.links[link.key]}
              </Link>
            ))}
          </div>

          <div className='iiode-hover-group grid content-start gap-y-1'>
            {siteConfig.footerLinks.right.map((link) =>
              link.key === 'newsletter' ? (
                <HubspotFormModalTrigger key={link.key} locale={locale} triggerLabel={copy.links[link.key]} modalTitle={formCopy.newsletterTitle} portalId={newsletter.portalId} formId={newsletter.formId} region={newsletter.region} fallbackEmail={siteConfig.email} successMessage={formCopy.newsletterSuccess} className='block iiode-type-2 leading-6' />
              ) : (
                <Link key={link.href} href={localizedPath(link.href, locale)} className='block iiode-type-2 leading-6' target={link.href.startsWith('http') ? '_blank' : undefined} rel={link.href.startsWith('http') ? 'noreferrer' : undefined}>
                  {copy.links[link.key]}
                </Link>
              ),
            )}
          </div>
          <div className='iiode-type-small col-span-2 text-justify'>
            <p>{copy.footer.legal}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
