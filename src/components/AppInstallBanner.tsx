import React, { useState, useEffect } from 'react';
import { X, Smartphone, ArrowDownToLine } from 'lucide-react';

interface AppInstallBannerProps {
  deferredPrompt: any;
  onInstallClick: () => void;
}

export default function AppInstallBanner({ deferredPrompt, onInstallClick }: AppInstallBannerProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if dismissed in this session
    const dismissed = localStorage.getItem('pwa_banner_dismissed') === 'true';
    const alreadyInstalled = window.matchMedia('(display-mode: standalone)').matches;
    
    if (!dismissed && !alreadyInstalled) {
      setIsVisible(true);
    }
  }, []);

  const handleDismiss = () => {
    localStorage.setItem('pwa_banner_dismissed', 'true');
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <div 
      className="bg-white border border-emerald-500/15 rounded-2xl p-3.5 shadow-sm flex items-center justify-between gap-3 animate-fade-in"
      id="pwa-home-install-banner"
    >
      <div className="flex items-center gap-2.5">
        <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl shrink-0">
          <Smartphone className="w-4.5 h-4.5" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            📱 Jomi Analyzer BD App
          </h4>
          <p className="text-[10px] text-slate-500 font-semibold mt-0.5">
            "App হিসেবে ব্যবহার করতে Install করুন"
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={onInstallClick}
          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-[10px] font-black rounded-lg transition shadow-md shadow-emerald-600/5 flex items-center gap-1"
        >
          <ArrowDownToLine className="w-3.5 h-3.5" />
          <span>Install</span>
        </button>
        <button
          onClick={handleDismiss}
          className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition"
          aria-label="Dismiss banner"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
