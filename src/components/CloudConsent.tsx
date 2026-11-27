import React, { useEffect, useRef } from 'react';
import { useI18n } from '../i18n/LanguageContext';
import { WORKSPACE_TEXT } from '../i18n/workspace';
export function CloudConsent({onAccept, onDismiss}: {onAccept: () => void; onDismiss: () => void}) {
  const ref = useRef<HTMLDialogElement>(null);
  const {lang} = useI18n(); const w = WORKSPACE_TEXT[lang];
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} aria-labelledby="cloud-title" aria-describedby="cloud-description" onCancel={e => {e.preventDefault(); onDismiss();}} className="max-w-lg w-[calc(100%-2rem)] rounded-2xl p-6 shadow-xl backdrop:bg-black/40">
    <h2 id="cloud-title" className="text-xl font-bold mb-3">{w.cloudTitle}</h2>
    <p id="cloud-description" className="text-sm leading-relaxed text-slate-600">{w.cloudDescription}</p>
    <div className="flex flex-wrap gap-3 mt-5">
      <button autoFocus type="button" onClick={onDismiss} className="rounded-xl px-4 py-3 border text-sm font-bold">{w.cloudCancel}</button>
      <button type="button" onClick={onAccept} className="rounded-xl px-4 py-3 bg-teal-700 text-white text-sm font-bold">{w.cloudAccept}</button>
    </div>
  </dialog>;
}
