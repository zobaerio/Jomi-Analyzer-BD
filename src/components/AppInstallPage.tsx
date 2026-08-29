import React, { useState, useEffect } from 'react';
import { 
  FileText, Search, MapPin, Calculator, Download, Check, Smartphone, 
  ArrowLeft, ArrowDownToLine, Share, Globe, Monitor, ShieldCheck 
} from 'lucide-react';

interface AppInstallPageProps {
  deferredPrompt: any;
  onInstallSuccess: () => void;
  onBackToHome: () => void;
  language: 'bn' | 'en';
}

export default function AppInstallPage({ deferredPrompt, onInstallSuccess, onBackToHome, language }: AppInstallPageProps) {
  const [platform, setPlatform] = useState<'android' | 'ios' | 'desktop' | 'unknown'>('unknown');

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    const isAndroid = /android/.test(ua);
    const isIos = /iphone|ipad|ipod/.test(ua);
    if (isIos) {
      setPlatform('ios');
    } else if (isAndroid) {
      setPlatform('android');
    } else {
      setPlatform('desktop');
    }
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        onInstallSuccess();
      }
    } else {
      if (platform === 'ios') {
        alert(language === 'bn' 
          ? "আইফোনে অটোমেটিক ইনস্টলেশন সম্ভব নয়। নিচে দেওয়া সাফারি ব্রাউজারের নির্দেশনাগুলো অনুসরণ করুন।" 
          : "Automatic installation is not supported on iOS. Please follow the Safari instructions below.");
      } else {
        alert(language === 'bn' 
          ? "আপনার ব্রাউজারটি সরাসরি ইনস্টল সমর্থন করে না। অনুগ্রহ করে গুগল ক্রোম ব্রাউজার ব্যবহার করুন।" 
          : "Your browser does not support direct installation. Please use Google Chrome.");
      }
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xl animate-fade-in" id="dedicated-install-page-container">
      {/* Top Navigation / Back */}
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <button 
          onClick={onBackToHome}
          className="flex items-center gap-2 px-3 py-1.5 hover:bg-slate-50 text-slate-600 rounded-xl text-xs font-black transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{language === 'bn' ? 'হোমে ফিরে যান' : 'Back to Home'}</span>
        </button>
        <span className="text-[10px] bg-emerald-50 text-emerald-700 font-extrabold border border-emerald-200 px-2.5 py-0.5 rounded-full">
          Secure Progressive Web App
        </span>
      </div>

      {/* Hero Visual Section */}
      <div className="bg-gradient-to-b from-slate-50 to-white px-6 py-10 text-center space-y-4">
        <div className="w-20 h-20 bg-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-600/25">
          <Smartphone className="w-10 h-10 text-white animate-pulse" />
        </div>
        
        <div className="space-y-1.5">
          <h1 className="text-2xl font-black text-slate-800">Jomi Analyzer BD</h1>
          <p className="text-sm font-bold text-slate-600">
            {language === 'bn' ? '"আপনার ফোনে App-এর মতো ব্যবহার করুন"' : '"Use like a real app on your smartphone"'}
          </p>
        </div>

        {/* Big Install Button */}
        <div className="max-w-xs mx-auto pt-3">
          <button
            onClick={handleInstallClick}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-black text-sm rounded-2xl transition shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2.5"
          >
            <ArrowDownToLine className="w-5 h-5" />
            <span>Install App</span>
          </button>
          <p className="text-[10px] text-slate-400 mt-2 font-medium">
            {language === 'bn' 
              ? 'কোনো অতিরিক্ত মেমোরি বা APK ডাউনলোড ছাড়াই মাত্র ১ সেকেন্ডে ইনস্টল করুন' 
              : 'Install in 1 second without any APK downloading or heavy storage requirements'}
          </p>
        </div>
      </div>

      {/* App Features List */}
      <div className="px-6 py-6 border-t border-slate-100 space-y-4">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest text-center">
          {language === 'bn' ? 'অ্যাপের মূল ফিচারসমূহ' : 'Core App Features'}
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div className="flex gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
            <div className="p-2.5 bg-white text-emerald-600 rounded-xl shrink-0 shadow-sm">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">{language === 'bn' ? '📄 দলিল বিশ্লেষণ (Document Analysis)' : '📄 Document Analysis'}</h4>
              <p className="text-[10px] text-slate-400 leading-normal mt-0.5">সহজে দলিলের ছবি বা পিডিএফ আপলোড করে এআই বিশ্লেষণ রিপোর্ট তৈরি করুন।</p>
            </div>
          </div>

          <div className="flex gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
            <div className="p-2.5 bg-white text-emerald-600 rounded-xl shrink-0 shadow-sm">
              <Search className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">{language === 'bn' ? '🔍 জমি অনুসন্ধান (Land Search)' : '🔍 Land Search'}</h4>
              <p className="text-[10px] text-slate-400 leading-normal mt-0.5">মালিকের নাম দিয়ে দলিলের ক্যাশ রেকর্ড দ্রুত খুঁজে বের করুন।</p>
            </div>
          </div>

          <div className="flex gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
            <div className="p-2.5 bg-white text-emerald-600 rounded-xl shrink-0 shadow-sm">
              <MapPin className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">{language === 'bn' ? '📍 দাগ অনুসন্ধান (Dag Search)' : '📍 Dag Search'}</h4>
              <p className="text-[10px] text-slate-400 leading-normal mt-0.5">নির্দিষ্ট দাগ নাম্বার এবং জমি দিয়ে দলিল বের করুন।</p>
            </div>
          </div>

          <div className="flex gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
            <div className="p-2.5 bg-white text-emerald-600 rounded-xl shrink-0 shadow-sm">
              <FileText className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">{language === 'bn' ? '📑 খতিয়ান অনুসন্ধান (Khatian Search)' : '📑 Khatian Search'}</h4>
              <p className="text-[10px] text-slate-400 leading-normal mt-0.5">খতিয়ান নাম্বারের খতিয়ান রেকর্ড তাৎক্ষণিকভাবে বিশ্লেষণ করুন।</p>
            </div>
          </div>

          <div className="flex gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
            <div className="p-2.5 bg-white text-emerald-600 rounded-xl shrink-0 shadow-sm">
              <Globe className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">{language === 'bn' ? '🗺️ মৌজা ম্যাপ (Mouza Map)' : '🗺️ Mouza Map'}</h4>
              <p className="text-[10px] text-slate-400 leading-normal mt-0.5">আপনার নির্বাচিত মৌজা ও জে এল নাম্বার ম্যাপের তথ্যের সংযোগ রাখুন।</p>
            </div>
          </div>

          <div className="flex gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100/50">
            <div className="p-2.5 bg-white text-emerald-600 rounded-xl shrink-0 shadow-sm">
              <Calculator className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">{language === 'bn' ? '🧮 জমি হিসাবকারী (Land Calculation)' : '🧮 Land Calculation'}</h4>
              <p className="text-[10px] text-slate-400 leading-normal mt-0.5">অংশীদারিত্বের গাণিতিক হিস্যা ও দাগের প্রাপ্য জমি বের করুন সহজে।</p>
            </div>
          </div>

          <div className="flex gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-100/50 sm:col-span-2">
            <div className="p-2.5 bg-white text-emerald-600 rounded-xl shrink-0 shadow-sm">
              <Download className="w-4.5 h-4.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-800">{language === 'bn' ? '📊 রিপোর্ট তৈরি ও এক্সপোর্ট (Reports)' : '📊 Reports'}</h4>
              <p className="text-[10px] text-slate-400 leading-normal mt-0.5">যেকোনো বিশ্লেষিত দলিলের সম্পূর্ণ ছক হিসেব পিডিএফ আকারে এক্সপোর্ট ও প্রিন্ট করুন নিরাপদে।</p>
            </div>
          </div>
        </div>
      </div>

      {/* How to Install Section */}
      <div className="px-6 py-6 bg-slate-50 border-t border-slate-100 space-y-4">
        <h3 className="text-xs font-black text-slate-600 uppercase tracking-widest text-center">
          {language === 'bn' ? 'কীভাবে ইনস্টল করবেন (How to Install)' : 'How to Install'}
        </h3>

        {/* Android Guide */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-800 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Android (Chrome)
          </h4>
          <ol className="text-[11px] text-slate-500 space-y-1.5 list-decimal pl-4 font-semibold">
            <li>ক্রোম ব্রাউজার থেকে এই পেজে থাকা <strong className="text-emerald-700">"Install App"</strong> বাটনে ক্লিক করুন।</li>
            <li>পপ-আপ স্ক্রিন আসলে <strong className="text-slate-800">"Install"</strong> বাটনে ট্যাপ করুন।</li>
            <li>কয়েক সেকেন্ডের মধ্যে অ্যাপটি আপনার মোবাইলের হোম স্ক্রিনে চলে আসবে।</li>
          </ol>
        </div>

        {/* iOS Guide */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-800 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
            iOS / iPhone (Safari)
          </h4>
          <ol className="text-[11px] text-slate-500 space-y-1.5 list-decimal pl-4 font-semibold">
            <li>সাফারি ব্রাউজারের নিচে থাকা <strong className="text-amber-600 flex items-center gap-0.5 inline-flex">শেয়ার <Share className="w-3 h-3" /></strong> বাটনে ট্যাপ করুন।</li>
            <li>নিচের মেনু স্ক্রোল করে <strong className="text-slate-800">"Add to Home Screen"</strong> অপশনটিতে ক্লিক করুন।</li>
            <li>ডানদিকের উপরে থাকা <strong className="text-emerald-700">"Add"</strong> বাটনে ট্যাপ করুন। অ্যাপটি হোম স্ক্রিনে ইনস্টল হবে।</li>
          </ol>
        </div>

        {/* Desktop Guide */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <h4 className="text-xs font-bold text-slate-800 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
            Desktop (Chrome / Edge)
          </h4>
          <ol className="text-[11px] text-slate-500 space-y-1.5 list-decimal pl-4 font-semibold">
            <li>ব্রাউজারের অ্যাড্রেস বারের ডান পাশে থাকা <strong className="text-blue-600 flex items-center gap-0.5 inline-flex">ইনস্টল আইকন <Monitor className="w-3.5 h-3.5" /></strong> এ ক্লিক করুন।</li>
            <li>অথবা এই পেজের উপরে থাকা <strong className="text-emerald-700">"Install App"</strong> বাটনে ক্লিক করুন।</li>
            <li>প্রম্পট আসলে <strong className="text-slate-800">"Install"</strong> বাটনে ক্লিক করে নিশ্চিত করুন।</li>
          </ol>
        </div>
      </div>

      {/* Security note */}
      <div className="p-4 bg-emerald-50 text-emerald-800 text-[10px] text-center font-bold flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>আমাদের অ্যাপটি সম্পূর্ণ সুরক্ষিত এবং আপনার কোনো ব্যক্তিগত তথ্য বা আপলোডকৃত দলিলাদি ক্যাশ মেমরিতে সংরক্ষণ করা হয় না।</span>
      </div>
    </div>
  );
}
