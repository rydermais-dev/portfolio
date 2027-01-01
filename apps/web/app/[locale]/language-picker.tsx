'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { languages, locales, type Locale } from '../../content';

export function LanguagePicker({ locale, label, onSelect }: {
  locale: Locale; label: string; onSelect: (locale: Locale) => void;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const options = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    options.current[locales.indexOf(locale)]?.focus();
    function outside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open, locale]);

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && open) {
      event.preventDefault(); setOpen(false); trigger.current?.focus(); return;
    }
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    if (!open) { event.preventDefault(); setOpen(true); return; }
    const index = options.current.findIndex(option => option === document.activeElement);
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? locales.length - 1
      : index < 0 ? locales.indexOf(locale)
      : (index + (event.key === 'ArrowDown' ? 1 : -1) + locales.length) % locales.length;
    event.preventDefault(); options.current[next]?.focus();
  }

  return <div className="language-picker" ref={root} onKeyDown={handleKeys}
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <button ref={trigger} type="button" className="ui-button ui-button--nav-icon language-trigger"
      aria-label={label + ' · ' + languages[locale][0]} title={label}
      aria-haspopup="menu" aria-expanded={open} aria-controls={open ? id : undefined}
      onClick={() => setOpen(value => !value)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={'/flags/Flag_' + languages[locale][1] + '.svg'} alt="" width="20" height="16" />
    </button>
    {open && <div id={id} className="language-popover" role="menu" aria-label={label}>
      <div className="language-popover-heading" aria-hidden="true">{label}</div>
      {locales.map((item, index) => <button key={item} ref={element => { options.current[index] = element; }}
        type="button" role="menuitemradio" tabIndex={-1} aria-checked={item === locale} lang={item}
        className="language-option" onClick={() => {
          setOpen(false); trigger.current?.focus(); if (item !== locale) onSelect(item);
        }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={'/flags/Flag_' + languages[item][1] + '.svg'} alt="" width="20" height="16" />
        <span className="language-option-name">{languages[item][0]}</span>
        <span className="language-option-code" aria-hidden="true">{item}</span>
        <span className="language-option-check" aria-hidden="true">{item === locale ? '✓' : ''}</span>
      </button>)}
    </div>}
  </div>;
}
