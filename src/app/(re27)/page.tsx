import { Gallery } from '@/components/sections/Gallery';
import { Hero } from '@/components/sections/Hero';
import { Story } from '@/components/sections/Story';
import { ThreeD } from '@/components/sections/ThreeD';
import { UseCases } from '@/components/sections/UseCases';
import { WorkWithUs } from '@/components/sections/WorkWithUs';
import { getRe27Copy } from '@/content/re27';
import { re27Assets } from '@/content/locales/assets';
import { getLocale } from '@/lib/locale-server';
import { localizedPath } from '@/lib/locale';
import { pageMetadata } from '@/lib/seo-server';

export function generateMetadata() {
  return pageMetadata('/');
}

export default async function Re27Page() {
  const locale = await getLocale();
  const copy = getRe27Copy(locale);

  return (
    <>
      <link rel='preload' as='image' href={re27Assets.heroMobilePoster} media='(max-width: 767px)' type='image/webp' fetchPriority='high' />
      <link rel='preload' as='image' href={re27Assets.heroMobileAnimation} media='(max-width: 767px)' type='image/webp' fetchPriority='high' />
      <Hero copy={copy.hero} preorderLabel={copy.workWithUs.rightTitle} preorderHref={localizedPath('/preorder', locale)} />
      <Story copy={copy.story} />
      <UseCases copy={copy.useCases} />
      <ThreeD copy={copy.threeD} />
      <Gallery copy={copy.gallery} />
      <WorkWithUs copy={copy.workWithUs} preorderHref={localizedPath('/preorder', locale)} />
    </>
  );
}
