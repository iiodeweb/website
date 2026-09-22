'use client';

import { useCurrency } from '@/components/commerce/CurrencyProvider';
import { CurrencySelect } from '@/components/commerce/CurrencySelect';
import { usePreorderSelection } from '@/components/commerce/PreorderSelectionProvider';
import { preorderPrices } from '@/content/pricing';
import { formatPrice } from '@/lib/currency';
import type { Locale } from '@/lib/locale';

type PreorderPriceListProps = {
  locale: Locale;
  chooseLabel: string;
  regionLabel: string;
  checkoutLabel: string;
  priceNote: string;
  selectionHint: string;
  className?: string;
};

export function PreorderPriceList({ locale, chooseLabel, regionLabel, checkoutLabel, priceNote, selectionHint, className }: PreorderPriceListProps) {
  const { currency, hasSelectedCurrency } = useCurrency();
  const { selected, selectedId, setSelectedId } = usePreorderSelection();
  const checkoutUrl = hasSelectedCurrency && selected ? selected.checkoutUrls[currency] : null;

  return (
    <div className={`grid gap-5 ${className ?? ''}`}>
      <CurrencySelect locale={locale} label={regionLabel} className='w-full max-w-[24rem]' />
      <div className='w-full max-w-[24rem]'>
        <label htmlFor='iiode-model-select' className='sr-only'>{chooseLabel}</label>
        <div className='iiode-select'>
          <select id='iiode-model-select' required value={selectedId} onChange={(event) => setSelectedId(event.target.value)} className='iiode-button iiode-type-2' aria-describedby={!checkoutUrl ? 'iiode-selection-hint' : undefined}>
            <option value='' disabled>{chooseLabel}</option>
            {preorderPrices.map((item) => (
              <option key={item.id} value={item.id} className='bg-background text-foreground'>
                {hasSelectedCurrency ? `${item.label[locale]} — ${formatPrice(item.amounts[currency], currency, locale)}` : item.label[locale]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p>{priceNote}</p>
      <div className='grid justify-items-start gap-3'>
        {checkoutUrl ? (
          <a href={checkoutUrl} className='iiode-button iiode-type-2' target='_blank' rel='noopener'>
            {checkoutLabel}
          </a>
        ) : (
          <button type='button' disabled className='iiode-button iiode-type-2' aria-describedby='iiode-selection-hint'>
            {checkoutLabel}
          </button>
        )}
        <p id='iiode-selection-hint' className='iiode-type-small text-foreground/70' aria-live='polite'>
          {!checkoutUrl ? selectionHint : null}
        </p>
      </div>
    </div>
  );
}
