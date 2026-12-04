import React, { useEffect, useState } from 'react';
import { CssCrown } from './CssIcons';

export default function PwaInstallBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [dismissed, setDismissed] = useState(false);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      window.navigator?.standalone === true;
    setIsStandalone(Boolean(standalone));

    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch {
      // ignore
    }
    setDeferredPrompt(null);
    setDismissed(true);
  };

  return (
    <>
      {isOffline && (
        <div className="fixed top-16 inset-x-0 z-50 flex justify-center px-4 pointer-events-none">
          <div className="pointer-events-auto rounded-full bg-[#111111] border border-[#C59B38]/60 text-white px-4 py-1.5 text-[11px] font-semibold shadow-lg">
            Offline Mode — Viewing cached Zovi Atelier
          </div>
        </div>
      )}

      {!isStandalone && !dismissed && deferredPrompt && (
        <div className="fixed left-3 bottom-[72px] sm:left-auto sm:right-4 sm:bottom-[76px] z-40">
          <div className="glass-dark rounded-full pl-2.5 pr-2 py-1.5 flex items-center gap-2 shadow-[0_12px_32px_rgba(17,17,17,0.28)]">
            <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-[#C59B38] text-[#111111] flex items-center justify-center shrink-0">
              <CssCrown />
            </span>
            <button
              type="button"
              onClick={handleInstall}
              className="text-[11px] sm:text-xs font-semibold text-[#C59B38] hover:text-white cursor-pointer whitespace-nowrap"
            >
              Install Zovi App
            </button>
            <button
              type="button"
              aria-label="Dismiss install prompt"
              onClick={() => setDismissed(true)}
              className="w-5 h-5 rounded-full text-[11px] text-white/60 hover:text-white cursor-pointer"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}
