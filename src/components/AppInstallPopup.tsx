import React, { useState, useEffect } from 'react';
import { X, Sparkles, Smartphone, Share, ArrowDownToLine, Check, Monitor } from 'lucide-react';

interface AppInstallPopupProps {
  deferredPrompt: any;
  onInstallSuccess: () => void;
  onClose: () => void;
}

export default function AppInstallPopup({ deferredPrompt, onInstallSuccess, onClose }: AppInstallPopupProps) {
  const [platform, setPlatform] = useState<'android' | 'ios' | 'desktop_supported' | 'desktop_unsupported' | 'unknown'>('unknown');
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    // Detect Platform
    const ua = navigator.userAgent.toLowerCase();
    const isAndroid = /android/.test(ua);
    const isIos = /iphone|ipad|ipod/.test(ua);
    const isMobile = isAndroid || isIos;

    if (isIos) {
      setPlatform('ios');
    } else if (isAndroid) {
      setPlatform('android');
    } else if (deferredPrompt) {
      setPlatform('desktop_supported');
    } else {
      // Check if general desktop
      if (!isMobile) {
        setPlatform('desktop_unsupported');
      } else {
        setPlatform('unknown');
      }
    }
  }, [deferredPrompt]);

  const handleInstallClick = async () => {
    if (platform === 'ios') {
      // iOS doesn't support beforeinstallprompt, instructions are shown
      return;
    }

    if (deferredPrompt) {
      // Show native install prompt
      deferredPrompt.prompt();
      // Wait for user choice
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to install prompt: ${outcome}`);
      if (outcome === 'accepted') {
        onInstallSuccess();
      }
      onClose();
    } else {
      // If native not available and not iOS
      if (platform === 'android') {
        alert("আপনার ব্রাউজারে ইনস্টল ফিচারটি সক্রিয় করুন বা ক্রোম ব্রাউজার ব্যবহার করুন।");
      } else if (platform === 'desktop_unsupported') {
        alert("আপনার browser-এ App Install সুবিধাটি বর্তমানে available নয়। Chrome বা Edge ব্রাউজার ব্যবহার করুন।");
      }
    }
  };

  const handleNotNowClick = () => {
    // Store dismissal state for 7 days
    const nextShowTime = Date.now() + 7 * 24 * 60 * 60 * 1000;
    localStorage.setItem('pwa_popup_dismissed_until', String(nextShowTime));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-100 overflow-hidden transform transition-all animate-slide-up"
        id="app-install-popup-card"
      >
        {/* Header decoration */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 px-6 py-5 text-white relative">
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full bg-white/15 hover:bg-white/25 transition text-white"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white/10 rounded-2xl backdrop-blur-md">
              <Smartphone className="w-6 h-6 text-emerald-100" />
            </div>
            <div>
              <span className="text-[10px] bg-emerald-500/30 text-emerald-100 border border-emerald-400/20 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
                Official PWA
              </span>
              <h3 className="text-base font-black text-white mt-1">Jomi Analyzer BD App</h3>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm font-bold text-slate-800 text-center leading-relaxed">
            "আরও দ্রুত ও সহজে ব্যবহার করতে App Install করুন।"
          </p>

          {/* Benefits Bullet list */}
          <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <div className="p-0.5 bg-emerald-100 text-emerald-700 rounded-full shrink-0 mt-0.5">
                <Check className="w-3.5 h-3.5 stroke-[3px]" />
              </div>
              <p className="text-xs font-bold text-slate-700">দ্রুত ওপেন হবে</p>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="p-0.5 bg-emerald-100 text-emerald-700 rounded-full shrink-0 mt-0.5">
                <Check className="w-3.5 h-3.5 stroke-[3px]" />
              </div>
              <p className="text-xs font-bold text-slate-700">App-এর মতো Full Screen Experience</p>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="p-0.5 bg-emerald-100 text-emerald-700 rounded-full shrink-0 mt-0.5">
                <Check className="w-3.5 h-3.5 stroke-[3px]" />
              </div>
              <p className="text-xs font-bold text-slate-700">সহজে দলিল বিশ্লেষণ করুন</p>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="p-0.5 bg-emerald-100 text-emerald-700 rounded-full shrink-0 mt-0.5">
                <Check className="w-3.5 h-3.5 stroke-[3px]" />
              </div>
              <p className="text-xs font-bold text-slate-700">দ্রুত Search করুন</p>
            </div>
            <div className="flex items-start gap-2.5">
              <div className="p-0.5 bg-emerald-100 text-emerald-700 rounded-full shrink-0 mt-0.5">
                <Check className="w-3.5 h-3.5 stroke-[3px]" />
              </div>
              <p className="text-xs font-bold text-slate-700">Home Screen থেকে সরাসরি ব্যবহার করুন</p>
            </div>
          </div>

          {/* iOS Special instructions if detected */}
          {platform === 'ios' && (
            <div className="bg-amber-50/70 border border-amber-200/60 p-4 rounded-2xl space-y-3">
              <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
                <Share className="w-4 h-4 text-amber-600" />
                iOS / iPhone-এ যেভাবে ইনস্টল করবেন:
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold text-amber-900/90">
                <div className="p-2 bg-white rounded-lg border border-amber-100">
                  <div className="text-amber-600 mb-1 font-black">১. শেয়ার চাপুন</div>
                  <p className="text-[9px] text-slate-500 font-medium">Safari থেকে Share বাটনে চাপুন</p>
                </div>
                <div className="p-2 bg-white rounded-lg border border-amber-100">
                  <div className="text-amber-600 mb-1 font-black">২. অ্যাড চাপুন</div>
                  <p className="text-[9px] text-slate-500 font-medium">"Add to Home Screen" খুঁজুন</p>
                </div>
                <div className="p-2 bg-white rounded-lg border border-amber-100">
                  <div className="text-amber-600 mb-1 font-black">৩. সম্পন্ন করুন</div>
                  <p className="text-[9px] text-slate-500 font-medium">ডানদিকের "Add" বাটনে চাপুন</p>
                </div>
              </div>
            </div>
          )}

          {/* Desktop Unsupported warning */}
          {platform === 'desktop_unsupported' && (
            <p className="text-[10px] text-red-500 font-bold bg-red-50/50 p-2 rounded-lg border border-red-100/50 text-center">
              আপনার browser-এ App Install সুবিধাটি বর্তমানে available নয়। Chrome বা Edge ব্যবহার করুন।
            </p>
          )}

          {/* CTA Buttons */}
          <div className="flex flex-col gap-2 pt-2">
            {platform !== 'ios' ? (
              <button
                onClick={handleInstallClick}
                disabled={platform === 'desktop_unsupported'}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white text-xs font-extrabold rounded-xl transition shadow-lg shadow-emerald-600/10 active:scale-98 flex items-center justify-center gap-2"
              >
                <ArrowDownToLine className="w-4 h-4" />
                <span>{deferredPrompt ? "Install Now" : "Download Now"}</span>
              </button>
            ) : (
              <button
                onClick={onClose}
                className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold rounded-xl transition shadow-lg shadow-amber-500/10 active:scale-98 flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                <span>বুঝতে পেরেছি</span>
              </button>
            )}

            <button
              onClick={handleNotNowClick}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold rounded-xl transition active:scale-98"
            >
              Not Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
