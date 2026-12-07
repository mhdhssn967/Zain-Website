import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { X, Download, Share } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import icon from '../assets/icon.webp';

export default function InstallPrompt() {
  const { pathname } = useLocation();
  const { canInstall, installApp } = usePWAInstall();
  const [dismissed, setDismissed] = useState(
    () => sessionStorage.getItem('zain-pwa-dismissed') === '1'
  );
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const ua = window.navigator.userAgent.toLowerCase();
    const ios = /iphone|ipad|ipod/.test(ua) && !window.MSStream;
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      window.navigator.standalone === true;
    setIsIOS(ios);
    setIsStandalone(standalone);
  }, []);

  if (isStandalone || dismissed) return null;
  if (!canInstall && !isIOS) return null;

  const isAdmin = pathname.startsWith('/admin');

  const handleDismiss = () => {
    sessionStorage.setItem('zain-pwa-dismissed', '1');
    setDismissed(true);
  };

  return (
    <div className="fixed bottom-4 inset-x-4 sm:left-auto sm:right-6 sm:max-w-sm z-50 animate-slide-up">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl p-4 flex items-start gap-3">
        <img
          src={icon}
          alt="Zain"
          className="w-11 h-11 rounded-xl object-contain bg-[#FAFAF8] border border-stone-100 p-1 shrink-0"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-extrabold text-stone-900">
              {isAdmin ? 'Install Zain Admin' : 'Install Zain App'}
            </h3>
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Dismiss install prompt"
              className="p-1 text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {canInstall ? (
            <>
              <p className="text-xs text-stone-600 mt-0.5 mb-2.5">
                Add to your home screen for fast, app-like access.
              </p>
              <button
                type="button"
                onClick={installApp}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#1E4D2B] text-white text-xs font-bold hover:bg-[#15381F] transition-colors"
              >
                <Download className="w-3.5 h-3.5 text-[#F2B705]" />
                Install Now
              </button>
            </>
          ) : (
            <p className="text-xs text-stone-600 mt-1 leading-relaxed">
              Tap{' '}
              <span className="inline-flex items-center gap-0.5 font-bold text-[#1E4D2B]">
                <Share className="w-3.5 h-3.5" /> Share
              </span>{' '}
              in Safari, then tap{' '}
              <span className="font-bold text-stone-900">
                Add to Home Screen
              </span>
              .
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
