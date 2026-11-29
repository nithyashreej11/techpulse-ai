import React, { useState, useEffect } from 'react';
import { Download, X, Smartphone, Sparkles } from 'lucide-react';

export const PWAInstallPrompt: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // Check if running in standalone display mode
    const isStandaloneMode =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;

    setIsStandalone(isStandaloneMode);

    // Detect iOS
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIosDevice = /iphone|ipad|ipod/.test(userAgent);
    setIsIOS(isIosDevice);

    // Listen for beforeinstallprompt
    const handler = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Don't show if already dismissed in this session
      const dismissed = sessionStorage.getItem('pwa_prompt_dismissed');
      if (!dismissed && !isStandaloneMode) {
        setShowPrompt(true);
      }
    };

    window.addEventListener('beforeinstallprompt', handler);

    // If on iOS and not standalone, show installation guide once
    if (isIosDevice && !isStandaloneMode && !sessionStorage.getItem('pwa_prompt_dismissed')) {
      setShowPrompt(true);
    }

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`[PWA] Install prompt outcome: ${outcome}`);
      setDeferredPrompt(null);
      setShowPrompt(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    sessionStorage.setItem('pwa_prompt_dismissed', 'true');
  };

  if (!showPrompt || isStandalone) return null;

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 left-4 md:left-auto md:w-96 z-50 animate-bounce-subtle">
      <div className="glass-panel bg-slate-900/95 border border-indigo-500/30 rounded-2xl p-4 shadow-2xl backdrop-blur-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-600/20 text-indigo-400 border border-indigo-500/30">
            <Smartphone size={24} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-1.5 font-semibold text-sm text-white">
              <span>Install TechPulse AI</span>
              <Sparkles size={14} className="text-amber-400" />
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {isIOS
                ? 'Tap Share (icon at bottom) and choose "Add to Home Screen" to use like a native app.'
                : 'Install on your home screen for quick daily intelligence access, standalone fullscreen, and offline cache.'}
            </p>
          </div>
          <button
            onClick={handleDismiss}
            className="text-slate-400 hover:text-white transition-colors p-1"
          >
            <X size={16} />
          </button>
        </div>

        {!isIOS && deferredPrompt && (
          <div className="mt-3.5 flex items-center gap-2">
            <button
              onClick={handleInstallClick}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-500 hover:to-indigo-600 text-white font-medium text-xs py-2 px-3.5 rounded-xl shadow-lg transition-all"
            >
              <Download size={14} />
              <span>Install App</span>
            </button>
            <button
              onClick={handleDismiss}
              className="text-xs text-slate-400 hover:text-slate-200 px-3 py-2 transition-colors"
            >
              Later
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
