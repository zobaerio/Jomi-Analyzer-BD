import React, { useState, useEffect } from 'react';
import { WifiOff, ShieldCheck, AlertCircle } from 'lucide-react';

export default function OfflineBanner({ language }: { language: 'bn' | 'en' }) {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!isOffline) return null;

  return (
    <div className="bg-red-50 border-y border-red-200 text-red-800 p-4 z-50 sticky top-[60px] shadow-md animate-fade-in" id="offline-network-banner">
      <div className="max-w-3xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-100 text-red-700 rounded-xl shrink-0">
            <WifiOff className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-black text-red-950 flex items-center gap-1.5">
              {language === 'bn' ? 'ইন্টারনেট সংযোগ নেই' : 'No Internet Connection'}
            </h4>
            <p className="text-[10px] text-red-700 font-semibold mt-0.5">
              {language === 'bn' 
                ? 'দলিল বিশ্লেষণ (AI Analysis) এবং সরকারি অনলাইন অনুসন্ধান সাময়িকভাবে বন্ধ রয়েছে।' 
                : 'AI Analysis and Government Online Search are currently unavailable.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-800 border border-emerald-100 px-3 py-1.5 rounded-xl text-[9px] font-black shrink-0">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>
            {language === 'bn' 
              ? 'নিরাপদ স্থানীয় ক্যালকুলেটর চালু রয়েছে' 
              : 'Secure local offline calculator remains active'}
          </span>
        </div>
      </div>
    </div>
  );
}
