'use client';

import Image from 'next/image';

import { usePreorderSelection } from '@/components/commerce/PreorderSelectionProvider';
import { preorderPrices } from '@/content/pricing';
import type { Locale } from '@/lib/locale';

type PreorderImageProps = {
  locale: Locale;
};

export function PreorderImage({ locale }: PreorderImageProps) {
  const { selected } = usePreorderSelection();
  const preview = selected ?? preorderPrices[0];

  return <Image src={preview.image} alt={preview.label[locale]} fill loading='eager' sizes='(max-width: 767px) 100vw, 50vw' className='object-cover absolute inset-0 h-full w-full' />;
}
