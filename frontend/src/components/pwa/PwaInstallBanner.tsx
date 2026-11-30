import React, { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const PwaInstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;
    setIsStandalone(standalone);

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone || dismissed) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  return (
    <div className="bg-white border-b border-slate-200 px-4 py-2.5 text-sm flex flex-wrap items-center justify-between gap-2">
      <div className="text-slate-700">
        <strong className="text-studio-navy">Install Custom Shirt Studio:</strong>{' '}
        {deferredPrompt
          ? 'Add this studio to your home screen for quick access.'
          : 'On supported browsers, use your browser menu → Add to Home Screen (install prompt availability varies by device).'}
      </div>
      <div className="flex items-center gap-2">
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstall}
            className="bg-studio-navy text-white px-3 py-1 rounded text-xs font-semibold"
          >
            Install App
          </button>
        )}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="text-slate-500 hover:text-slate-800 text-xs px-2 py-1"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};
