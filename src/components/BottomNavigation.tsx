import React from 'react';
import { Home, FileText, Search, Calculator, Settings, Plus } from 'lucide-react';

interface BottomNavigationProps {
  currentTab: 'home' | 'documents' | 'search' | 'analysis' | 'settings' | 'install';
  onTabChange: (tab: 'home' | 'documents' | 'search' | 'analysis' | 'settings' | 'install') => void;
  onOpenUpload: () => void;
  language: 'bn' | 'en';
}

export default function BottomNavigation({ currentTab, onTabChange, onOpenUpload, language }: BottomNavigationProps) {
  const tabs = [
    { id: 'home', label: language === 'bn' ? 'হোম' : 'Home', icon: Home },
    { id: 'documents', label: language === 'bn' ? 'দলিলসমূহ' : 'Deeds', icon: FileText },
    { id: 'placeholder', label: '', icon: null }, // space for floating action button
    { id: 'search', label: language === 'bn' ? 'অনুসন্ধান' : 'Search', icon: Search },
    { id: 'analysis', label: language === 'bn' ? 'হিসাবকারী' : 'Analysis', icon: Calculator },
    { id: 'settings', label: language === 'bn' ? 'সেটিংস' : 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Spacer for bottom nav on mobile */}
      <div className="h-20 md:hidden" />

      {/* Floating Center Button */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 md:hidden">
        <button
          onClick={onOpenUpload}
          className="w-14 h-14 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-600/30 active:scale-95 transition-transform border-4 border-slate-50"
          aria-label={language === 'bn' ? 'দলিল বিশ্লেষণ করুন' : 'Analyze Deed'}
        >
          <Plus className="w-7 h-7" />
        </button>
      </div>

      {/* Navigation Container */}
      <nav 
        className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-1.5 md:hidden flex justify-around items-center z-40 shadow-[0_-4px_24px_rgba(0,0,0,0.06)]"
        id="mobile-bottom-navigation"
      >
        {tabs.map((tab, idx) => {
          if (tab.id === 'placeholder') {
            return (
              <div key="placeholder" className="w-14 h-10 flex flex-col items-center justify-center">
                <span className="text-[10px] text-slate-400 font-bold mt-3">
                  {language === 'bn' ? 'যুক্ত করুন' : 'Add'}
                </span>
              </div>
            );
          }

          const Icon = tab.icon;
          const isActive = currentTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onTabChange(tab.id as any)}
              className={`flex-1 flex flex-col items-center justify-center py-1 min-h-[44px] transition ${
                isActive ? 'text-emerald-600 font-bold' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {Icon && <Icon className={`w-5 h-5 mb-0.5 ${isActive ? 'stroke-[2.5px]' : 'stroke-1.5'}`} />}
              <span className="text-[10px] tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
