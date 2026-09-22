'use client';

import { useCurrency } from '@/components/commerce/CurrencyProvider';
import { currencyOptions, currencyOrder, isCurrency } from '@/lib/currency';
import type { Locale } from '@/lib/locale';

type CurrencySelectProps = {
  locale: Locale;
  label: string;
  className?: string;
};

export function CurrencySelect({ locale, label, className }: CurrencySelectProps) {
  const { currency, hasSelectedCurrency, setCurrency } = useCurrency();

  const handleChange = (value: string) => {
    if (!isCurrency(value)) {
      return;
    }

    setCurrency(value);
  };

  return (
    <div className={`grid gap-2 ${className ?? ''}`}>
      <label htmlFor='iiode-currency-select' className='sr-only'>{label}</label>
      <div className='iiode-select'>
        <select id='iiode-currency-select' required value={hasSelectedCurrency ? currency : ''} onChange={(event) => handleChange(event.target.value)} className='iiode-button iiode-type-2'>
          <option value='' disabled>{label}</option>
          {currencyOrder.map((option) => (
            <option key={option} value={option} className='bg-background text-foreground'>
              {`${currencyOptions[option].regionLabel[locale]} \u2014 ${currencyOptions[option].currencyLabel}`}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
