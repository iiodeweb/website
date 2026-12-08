'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

import { HubspotFormEmbed } from '@/components/forms/HubspotFormEmbed';
import { getFormCopy } from '@/content/forms';
import type { Locale } from '@/lib/locale';

type HubspotFormModalTriggerProps = {
  triggerLabel: string;
  modalTitle: string;
  portalId: string;
  formId: string;
  region: string;
  className?: string;
  fallbackEmail?: string;
  successMessage?: string;
  downloadHref?: string;
  locale: Locale;
};

type NoticeState = {
  text: string;
  actionHref?: string;
  actionLabel?: string;
};

export function HubspotFormModalTrigger({ triggerLabel, modalTitle, portalId, formId, region, className, fallbackEmail, successMessage, downloadHref, locale }: HubspotFormModalTriggerProps) {
  const copy = getFormCopy(locale);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const close = useCallback(() => setOpen(false), []);
  const focusEdge = useCallback((edge: 'first' | 'last') => {
    const elements = dialogRef.current?.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, iframe');
    const target = edge === 'last' ? elements?.[elements.length - 1] : elements?.[0];
    target?.focus();
  }, []);
  const startDownload = useCallback((href: string) => {
    const frame = document.createElement('iframe');
    frame.hidden = true;
    frame.src = href;
    document.body.appendChild(frame);
    window.setTimeout(() => {
      frame.remove();
    }, 60_000);

    setNotice({
      text: copy.downloadStarted,
      actionHref: href,
      actionLabel: copy.downloadManually,
    });
  }, [copy]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const dialog = dialogRef.current;
    if (!dialog) return;
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Native modal behavior makes the background inert, including when focus
    // moves into HubSpot's cross-origin iframe.
    dialog.showModal();
    focusEdge('first');

    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
      trigger?.focus({ preventScroll: true });
    };
  }, [focusEdge, open]);

  useEffect(() => {
    if (!notice) {
      return;
    }

    const timeout = window.setTimeout(() => setNotice(null), 8000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const handleSubmitted = useCallback(() => {
    setOpen(false);

    if (downloadHref) {
      void startDownload(downloadHref);
    }

    if (successMessage) {
      setNotice({ text: successMessage });
    }
  }, [downloadHref, startDownload, successMessage]);

  return (
    <>
      <button ref={triggerRef} type='button' aria-haspopup='dialog' className={`cursor-pointer appearance-none border-0 p-0 text-left font-inherit ${className ?? ''}`} onClick={() => setOpen(true)}>
        {triggerLabel}
      </button>
      {open
        ? createPortal(
            <dialog
              ref={dialogRef}
              className='iiode-form-dialog'
              aria-labelledby={titleId}
              aria-modal='true'
              onCancel={(event) => { event.preventDefault(); close(); }}
              onClose={() => { if (!dialogRef.current?.open) close(); }}
              onClick={(event) => {
                if (event.target !== event.currentTarget) return;
                const box = event.currentTarget.getBoundingClientRect();
                if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
              }}
            >
              {/* Focus guards cover browser tab cycling across iframe boundaries. */}
              <span tabIndex={0} aria-hidden='true' className='sr-only' onFocus={() => focusEdge('last')} />
              <div className='sticky top-0 z-10 flex items-center justify-between gap-4 bg-white px-4 py-3 text-black'>
                <h2 id={titleId} className='iiode-type-2'>{modalTitle}</h2>
                <button type='button' onClick={close} className='iiode-button iiode-type-small uppercase' aria-label={`${copy.close} — ${modalTitle}`}>
                  {copy.close}
                </button>
              </div>
              <HubspotFormEmbed region={region} portalId={portalId} formId={formId} fallbackEmail={fallbackEmail} onSubmitted={handleSubmitted} locale={locale} submitLabel={downloadHref ? copy.pressSubmit : copy.newsletterSubmit} />
              <span tabIndex={0} aria-hidden='true' className='sr-only' onFocus={() => focusEdge('first')} />
            </dialog>,
            document.body,
          )
        : null}
      {notice
        ? createPortal(
            <p role='status' className='fixed bottom-4 left-4 z-[121] max-w-sm border border-foreground/15 bg-background px-4 py-3 iiode-type-2 text-foreground shadow-xl'>
              {notice.text}
              {notice.actionHref && notice.actionLabel ? (
                <>
                  {' '}
                  <a href={notice.actionHref} className='iiode-button mt-2'>
                    {notice.actionLabel}
                  </a>
                </>
              ) : null}
            </p>,
            document.body,
          )
        : null}
    </>
  );
}
