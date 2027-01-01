import React, { useEffect, useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';

export function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    const standalone = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;
    setIsStandalone(Boolean(standalone));

    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
  }, []);

  if (isStandalone) return null;

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      alert('ബ്രൗസർ മെനുവിൽ (⋮) ക്ലിക്ക് ചെയ്ത് "Install App" അല്ലെങ്കിൽ "Add to Home Screen" തിരഞ്ഞെടുക്കുക.');
    }
  };

  if (!deferredPrompt && !isIOS) return null;

  return (
    <>
      <button
        onClick={handleInstallClick}
        className="fixed bottom-20 right-4 z-50 flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-emerald-700 active:scale-95 transition-all"
      >
        <Download className="h-4 w-4" />
        <span>Install App</span>
      </button>

      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="relative w-full max-w-sm rounded-2xl bg-white p-6 text-gray-800 shadow-xl">
            <button
              onClick={() => setShowIOSGuide(false)}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-gray-900 mb-2">iPhone-ൽ Thanal ഇൻസ്റ്റാൾ ചെയ്യാൻ</h3>
            <ol className="space-y-3 text-sm text-gray-600 mt-3">
              <li className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 font-bold">1</span>
                <span>താഴെ കാണുന്ന <Share className="inline h-4 w-4 text-blue-600" /> <strong>Share</strong> ബട്ടണിൽ ക്ലിക്ക് ചെയ്യുക.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 font-bold">2</span>
                <span>താഴേക്ക് സ്ക്രോൾ ചെയ്ത് <PlusSquare className="inline h-4 w-4 text-gray-700" /> <strong>Add to Home Screen</strong> തിരഞ്ഞെടുക്കുക.</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 font-bold">3</span>
                <span>മുകളിൽ വലതുവശത്തുള്ള <strong>Add</strong> അമർത്തുക.</span>
              </li>
            </ol>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-semibold text-white"
            >
              മനസ്സിലായി
            </button>
          </div>
        </div>
      )}
    </>
  );
}
