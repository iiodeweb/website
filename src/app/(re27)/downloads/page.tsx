import Link from 'next/link';

import { HubspotFormModalTrigger } from '@/components/forms/HubspotFormModalTrigger';
import { getDownloadsContent } from '@/content/downloads';
import { hubspotConfig } from '@/content/hubspot';
import { siteConfig } from '@/content/site';
import { getLocale } from '@/lib/locale-server';
import { pageMetadata } from '@/lib/seo-server';

export function generateMetadata() {
  return pageMetadata('/downloads');
}

export default async function DownloadsPage() {
  const locale = await getLocale();
  const content = getDownloadsContent(locale);

  return (
    <section className='bg-background text-foreground'>
      <div className='iiode-section-wrap'>
        <div className='iiode-section-panel iiode-split-grid grid grid-cols-1 md:grid-cols-2'>
          <div className='iiode-split-half iiode-media-half iiode-media-half-left iiode-text-half iiode-half-pad-2 flex items-start py-8'>
            <div className='iiode-type-2 iiode-copy-narrow grid gap-5 text-foreground md:ml-auto'>
              <h1 className='iiode-type-2'>{content.title}</h1>
              <p>{content.intro}</p>
              <p className='iiode-type-small'>{content.copyrightBody}</p>
            </div>
          </div>

          <div className='iiode-split-half iiode-media-half iiode-media-half-right iiode-text-half iiode-half-pad-2 flex items-start py-8'>
            <div className='iiode-copy-narrow grid w-full gap-5 md:mr-auto'>
              <HubspotFormModalTrigger triggerLabel={content.previewButtonLabel} modalTitle={hubspotConfig.forms.pressPreview.modalTitle} portalId={hubspotConfig.forms.pressPreview.portalId} formId={hubspotConfig.forms.pressPreview.formId} region={hubspotConfig.forms.pressPreview.region} fallbackEmail={siteConfig.email} downloadHref='/api/downloads/press-preview' className='iiode-button w-fit max-w-full iiode-type-2' />
              <div className='border-t border-foreground/20 pt-4'>
                <p>{content.pressContactLine}</p>
                <p className='pt-2'>
                  <Link href={`mailto:${siteConfig.email}`} className='underline underline-offset-4'>
                    {siteConfig.email}
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
