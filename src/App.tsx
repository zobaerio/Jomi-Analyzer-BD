import React, { useState, useEffect } from 'react';
import { Document, Person, LandParcel } from './types';
import SearchPanel from './components/SearchPanel';
import DocumentViewer from './components/DocumentViewer';
import ShareCalculator from './components/ShareCalculator';
import ReportExport from './components/ReportExport';
import BottomNavigation from './components/BottomNavigation';
import CameraUploader from './components/CameraUploader';
import AppInstallPopup from './components/AppInstallPopup';
import AppInstallBanner from './components/AppInstallBanner';
import AppInstallPage from './components/AppInstallPage';
import OfflineBanner from './components/OfflineBanner';
import { 
  FileText, Upload, Sparkles, Users, MapPin, Download, Trash2, 
  RefreshCw, AlertCircle, HelpCircle, CheckCircle, Database, ChevronRight, 
  BookOpen, Globe, Settings, ShieldCheck, ShieldAlert, Key, Trash, Info, Smartphone, X
} from 'lucide-react';
import { englishToBanglaDigits } from './utils/conversion';

export default function App() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [loading, setLoading] = useState(false);
  const [isExplaining, setIsExplaining] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  
  // App-Like states
  const [language, setLanguage] = useState<'bn' | 'en'>('bn');
  const [currentTab, setCurrentTab] = useState<'home' | 'documents' | 'search' | 'analysis' | 'settings' | 'install'>('home');
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  // Splash Screen Simulation
  const [showSplash, setShowSplash] = useState(true);

  // PWA states
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPopup, setShowInstallPopup] = useState(false);
  const [installSuccessMessage, setInstallSuccessMessage] = useState<string | null>(null);
  const [showUpdateToast, setShowUpdateToast] = useState(false);
  const [swRegistration, setSwRegistration] = useState<ServiceWorkerRegistration | null>(null);
  const [showRestoreToast, setShowRestoreToast] = useState(false);

  // Helper to get stored draft
  const getStoredDraft = (doc: Document): Document | null => {
    const stored = localStorage.getItem(`autosave_doc_${doc.id}`);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed.id === doc.id) return parsed;
      } catch (e) {
        console.error("Failed to parse stored draft", e);
      }
    }
    return null;
  };

  // Helper to clear stored draft
  const clearStoredDraft = (docId: string) => {
    localStorage.removeItem(`autosave_doc_${docId}`);
  };

  // Handle Revert to Original
  const handleRevertDocument = async (docId: string) => {
    if (!window.confirm(language === 'bn' ? 'আপনি কি স্থানীয় ড্রাফট মুছে ফেলে মূল দলিলে ফিরে যেতে চান?' : 'Are you sure you want to discard local edits and revert to the original deed?')) return;
    
    try {
      setLoading(true);
      // Clear localStorage draft
      clearStoredDraft(docId);
      
      // Fetch the original document from the server to overwrite local state
      const res = await fetch(`/api/documents/${docId}`);
      if (!res.ok) throw new Error("Failed to fetch original document");
      
      const originalDoc = await res.json();
      
      // Update states
      setSelectedDocument(originalDoc);
      setDocuments(documents.map(d => d.id === docId ? originalDoc : d));
      
      setUploadError(null);
    } catch (err: any) {
      console.error("Error reverting document:", err);
      setUploadError(language === 'bn' ? "তথ্য পুনরুদ্ধার করতে ব্যর্থ হয়েছে।" : "Failed to revert document.");
    } finally {
      setLoading(false);
    }
  };

  // Sync selectedDocument to localStorage for auto-save
  useEffect(() => {
    if (selectedDocument) {
      localStorage.setItem(`autosave_doc_${selectedDocument.id}`, JSON.stringify(selectedDocument));
    }
  }, [selectedDocument]);

  // Fetch documents on load
  const fetchDocuments = async (retries = 3) => {
    try {
      setLoading(true);
      const res = await fetch('/api/documents');
      if (!res.ok) {
        throw new Error(`Server responded with ${res.status}: ${res.statusText}`);
      }
      const data = await res.json();
      
      // Check for drafts for all fetched documents to update the list state
      const documentsWithDrafts = data.map((doc: Document) => {
        const draft = getStoredDraft(doc);
        return draft || doc;
      });

      setDocuments(documentsWithDrafts);
      
      if (documentsWithDrafts.length > 0 && !selectedDocument) {
        setSelectedDocument(documentsWithDrafts[0]); // default deed select
      }
      setLoading(false);
    } catch (err: any) {
      console.error("Error fetching documents:", err);
      if (retries > 0) {
        console.log(`Retrying fetch... (${retries} attempts left)`);
        setTimeout(() => fetchDocuments(retries - 1), 2000);
      } else {
        setUploadError(language === 'bn' ? "তথ্য সংগ্রহ করতে ব্যর্থ হয়েছে। অনুগ্রহ করে ইন্টারনেট সংযোগ চেক করুন।" : "Failed to fetch documents. Please check your connection.");
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchDocuments();
    // Dismiss splash screen after 1.2s for snappier loading
    const timer = setTimeout(() => setShowSplash(false), 1200);
    return () => clearTimeout(timer);
  }, []);

  // Listen for PWA installation prompts
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    const handleAppInstalled = () => {
      localStorage.setItem('jomi_analyzer_installed', 'true');
      setInstallSuccessMessage(
        language === 'bn' 
          ? "✓ Jomi Analyzer BD App সফলভাবে Install হয়েছে। এখন Home Screen থেকে সরাসরি Appটি খুলতে পারবেন।"
          : "✓ Jomi Analyzer BD App has been successfully installed. You can now open it directly from your Home Screen."
      );
      setDeferredPrompt(null);
    };
    window.addEventListener('appinstalled', handleAppInstalled);

    // Initial install path router check
    if (window.location.pathname === '/install') {
      setCurrentTab('install');
    }

    // Register Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((reg) => {
          setSwRegistration(reg);
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                  setShowUpdateToast(true);
                }
              });
            }
          });
        })
        .catch((err) => console.log('SW Registration failed:', err));
    }

    // Delay prompt trigger (6 seconds)
    const dismissedUntil = localStorage.getItem('pwa_popup_dismissed_until');
    const isDismissed = dismissedUntil && Date.now() < parseInt(dismissedUntil);
    const alreadyInstalled = window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone;

    let popupTimer: NodeJS.Timeout;
    if (!isDismissed && !alreadyInstalled) {
      popupTimer = setTimeout(() => {
        setShowInstallPopup(true);
      }, 6000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (popupTimer) clearTimeout(popupTimer);
    };
  }, [language]);

  const handleTabChange = (tab: any) => {
    setCurrentTab(tab);
    if (tab === 'install') {
      window.history.pushState({}, '', '/install');
    } else {
      window.history.pushState({}, '', '/');
    }
  };

  const handleUpdateApp = () => {
    if (swRegistration && swRegistration.waiting) {
      swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
    }
    window.location.reload();
  };

  // Update localized document parameters
  const handleUpdateDocument = async (updatedDoc: Document) => {
    // Optimistically update selected document and localStorage
    setSelectedDocument(updatedDoc);
    setDocuments(prev => prev.map(d => d.id === updatedDoc.id ? updatedDoc : d));
    
    try {
      const res = await fetch(`/api/documents/${updatedDoc.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedDoc)
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${res.status}`);
      }
      
      const data = await res.json();
      // Update with server confirmed data (which might have some server-side calculated fields)
      setDocuments(documents.map(d => d.id === data.id ? data : d));
      setSelectedDocument(data);
      
      // We can keep it in localStorage as the latest state
    } catch (err: any) {
      console.error("Error updating document:", err);
      setUploadError(language === 'bn' ? `দলিল আপডেট করতে ব্যর্থ হয়েছে: ${err.message}` : `Failed to update document: ${err.message}`);
    }
  };


  // Trigger AI Explainer API
  const handleTriggerExplainer = async () => {
    if (!selectedDocument) return;
    setIsExplaining(true);
    setUploadError(null);
    try {
      const res = await fetch(`/api/documents/${selectedDocument.id}/explain`, {
        method: 'POST'
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with ${res.status}`);
      }
      
      const data = await res.json();
      const updatedDoc = { ...selectedDocument, aiExplanation: data.aiExplanation };
      setSelectedDocument(updatedDoc);
      setDocuments(documents.map(d => d.id === updatedDoc.id ? updatedDoc : d));
    } catch (err: any) {
      console.error("Error triggering explainer:", err);
      setUploadError(language === 'bn' ? `বিশ্লেষণ করতে ব্যর্থ হয়েছে: ${err.message}` : `Failed to analyze: ${err.message}`);
    } finally {
      setIsExplaining(false);
    }
  };

  // Handle Manual Share Update
  const handleUpdateShare = (personId: string, dagNumberOrId: string, fraction: string, percentage: number) => {
    if (!selectedDocument) return;

    const updatedShares = selectedDocument.shares?.map((s) => {
      // Handle both UUID and dagNumber for flexibility
      if (s.person_id === personId && (s.parcel_id === dagNumberOrId || s.id === dagNumberOrId)) {
        return {
          ...s,
          share_fraction: fraction,
          share_percentage: percentage
        };
      }
      return s;
    }) || [];

    const updatedDoc = {
      ...selectedDocument,
      shares: updatedShares
    };

    handleUpdateDocument(updatedDoc);
  };

  // Select Document from search query with focus section
  const handleSelectDocument = (docId: string, focusSection?: string, focusId?: string) => {
    const doc = documents.find(d => d.id === docId);
    if (doc) {
      // Check if there's a stored draft that might be different from the list state
      const draft = getStoredDraft(doc);
      setSelectedDocument(draft || doc);
      setCurrentTab('documents'); // Move to documents results tab
    }
  };

  // Callback when scanned Camera Analysis completes successfully
  const handleAnalyzeComplete = (newDoc: Document) => {
    setDocuments(prev => [...prev, newDoc]);
    setSelectedDocument(newDoc);
    setIsUploadOpen(false);
    setCurrentTab('documents'); // Instant focus on result tab
  };

  // Delete document record
  const handleDeleteDocument = async (docId: string) => {
    try {
      await fetch(`/api/documents/${docId}`, { method: 'DELETE' });
      // Remove from localStorage as well
      localStorage.removeItem(`autosave_doc_${docId}`);
      
      const filtered = documents.filter(d => d.id !== docId);
      setDocuments(filtered);
      if (selectedDocument?.id === docId) {
        setSelectedDocument(filtered[0] || null);
      }
    } catch (err) {
      console.error("Error deleting:", err);
    }
  };

  // Simulation support for clearing cache
  const handleClearAllDocuments = async () => {
    if (!window.confirm(language === 'bn' ? 'আপনি কি সমস্ত সংরক্ষিত দলিলের ক্যাশ মেমরি মুছে ফেলতে চান?' : 'Are you sure you want to clear all stored cached deeds?')) return;
    for (const doc of documents) {
      await fetch(`/api/documents/${doc.id}`, { method: 'DELETE' });
      localStorage.removeItem(`autosave_doc_${doc.id}`);
    }
    setDocuments([]);
    setSelectedDocument(null);
    alert(language === 'bn' ? 'সফলভাবে ক্যাশ পরিষ্কার করা হয়েছে!' : 'Local cache cleared successfully!');
  };

  if (showSplash) {
    return (
      <div className="fixed inset-0 bg-slate-900 text-white flex flex-col items-center justify-center p-6 z-50 transition-opacity">
        <div className="text-center">
          <div className="w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-xl shadow-emerald-600/25">
            <Database className="w-8 h-8 text-white animate-pulse" />
          </div>
          <h1 className="text-xl font-black tracking-tight text-white">
            Jomi Analyzer BD
          </h1>
          <p className="text-xs text-slate-400 mt-1 font-semibold">
            দলিল বুঝুন, জমির হিসাব সহজ করুন
          </p>
          <div className="mt-8 flex justify-center">
            <RefreshCw className="w-5 h-5 text-emerald-500 animate-spin" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-emerald-500/10 flex flex-col justify-between">
      
      {/* 1. TOP RESPONSIVE HEADER BAR & BRAND */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm" id="main-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-600 rounded-xl text-white shadow-md shadow-emerald-500/15">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-sm font-black text-slate-800 tracking-tight flex items-center gap-1.5">
                Jomi Analyzer BD
                <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-200/50 px-1.5 py-0.5 rounded-full font-bold">
                  v2.0 PWA
                </span>
              </h1>
              <p className="text-[10px] text-slate-400 font-medium">
                {language === 'bn' ? 'দলিল বিশ্লেষণ ও জমির অংশ হিসাব' : 'Deed Intelligent OCR & Land Share Hub'}
              </p>
            </div>
          </div>

          {/* Bilingual Selector */}
          <button
            onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg text-xs font-bold transition text-slate-700"
            aria-label="Change Language"
          >
            <Globe className="w-3.5 h-3.5 text-slate-500" />
            <span>{language === 'bn' ? 'English' : 'বাংলা'}</span>
          </button>
        </div>
      </header>

      {/* Connection State Offline Banner */}
      <OfflineBanner language={language} />

      {/* Install Success Toast Notification */}
      {installSuccessMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 animate-fade-in">
          <div className="bg-emerald-600 text-white p-4 rounded-2xl shadow-xl flex items-start gap-3 border border-emerald-500">
            <CheckCircle className="w-5 h-5 text-emerald-100 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-xs font-extrabold leading-normal">{installSuccessMessage}</p>
            </div>
            <button onClick={() => setInstallSuccessMessage(null)} className="text-emerald-100 hover:text-white p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* New Application Version Available Update Toast */}
      {showUpdateToast && (
        <div className="fixed bottom-24 right-4 z-50 max-w-sm w-full bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-slate-800 animate-slide-up">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-emerald-600 text-white rounded-xl shrink-0">
              <RefreshCw className="w-4 h-4 animate-spin" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-black text-white">নতুন version available</h4>
              <p className="text-[10px] text-slate-400 mt-0.5 font-bold">সবচেয়ে নতুন ফিচারগুলো সক্রিয় করতে এখনই অ্যাপ আপডেট করুন।</p>
              <div className="flex gap-2 mt-3">
                <button 
                  onClick={handleUpdateApp} 
                  className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black rounded-lg transition"
                >
                  Update Now
                </button>
                <button 
                  onClick={() => setShowUpdateToast(false)} 
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 text-[10px] font-bold rounded-lg transition"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* App Install Pop-Up Trigger */}
      {showInstallPopup && (
        <AppInstallPopup 
          deferredPrompt={deferredPrompt}
          onInstallSuccess={() => {
            setInstallSuccessMessage(
              language === 'bn' 
                ? "✓ Jomi Analyzer BD App সফলভাবে Install হয়েছে। এখন Home Screen থেকে সরাসরি Appটি খুলতে পারবেন।"
                : "✓ Jomi Analyzer BD App has been successfully installed. You can now open it directly from your Home Screen."
            );
            setShowInstallPopup(false);
          }}
          onClose={() => setShowInstallPopup(false)}
        />
      )}

      {/* 2. MAIN LAYOUT AND TAB CHANGER */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
        
        {currentTab === 'install' ? (
          <AppInstallPage 
            deferredPrompt={deferredPrompt}
            onInstallSuccess={() => {
              setInstallSuccessMessage(
                language === 'bn' 
                  ? "✓ Jomi Analyzer BD App সফলভাবে Install হয়েছে। এখন Home Screen থেকে সরাসরি Appটি খুলতে পারবেন।"
                  : "✓ Jomi Analyzer BD App has been successfully installed. You can now open it directly from your Home Screen."
              );
              setShowInstallPopup(false);
            }}
            onBackToHome={() => handleTabChange('home')}
            language={language}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* DESKTOP SIDEBAR CONVERSION (Hidden on mobile) */}
            <aside className="hidden lg:block lg:col-span-3 space-y-4">
              <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-1">
                <span className="text-[9px] text-slate-400 uppercase font-black block mb-2">{language === 'bn' ? 'অ্যাপ নেভিগেশন' : 'Navigation'}</span>
                
                <button
                  onClick={() => handleTabChange('home')}
                  className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-xl text-xs font-black transition ${
                    currentTab === 'home' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  {language === 'bn' ? 'হোম' : 'Home'}
                </button>

                <button
                  onClick={() => handleTabChange('documents')}
                  className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-xl text-xs font-black transition ${
                    currentTab === 'documents' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <BookOpen className="w-4 h-4" />
                  {language === 'bn' ? 'দলিল বিশ্লেষণ' : 'Documents'}
                </button>

                <button
                  onClick={() => handleTabChange('search')}
                  className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-xl text-xs font-black transition ${
                    currentTab === 'search' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                  {language === 'bn' ? 'খুঁজুন' : 'Search Finder'}
                </button>

                <button
                  onClick={() => handleTabChange('settings')}
                  className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-xl text-xs font-black transition ${
                    currentTab === 'settings' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Settings className="w-4 h-4" />
                  {language === 'bn' ? 'অ্যাপ সেটিংস' : 'Settings'}
                </button>

                <button
                  onClick={() => handleTabChange('install')}
                  className={`w-full flex items-center gap-3 py-2.5 px-3 rounded-xl text-xs font-black transition ${
                    (currentTab as string) === 'install' ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Smartphone className="w-4 h-4" />
                  {language === 'bn' ? 'অ্যাপ ইনস্টল / ডাউনলোড' : 'App Install / Download'}
                </button>
              </div>

            {/* Quick Upload Action on Desktop Sidebar */}
            <button
              onClick={() => setIsUploadOpen(true)}
              className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg transition"
            >
              <Upload className="w-4 h-4 text-emerald-400" />
              {language === 'bn' ? '+ দলিল বিশ্লেষণ করুন' : '+ New Deed Upload'}
            </button>

            {/* Desktop persistent responsible AI disclaimer card */}
            <div className="bg-emerald-50 border border-emerald-100 p-3.5 rounded-2xl">
              <h4 className="text-[10px] font-bold text-emerald-800 uppercase tracking-wide flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                {language === 'bn' ? 'দায়িত্বশীল আইনি তথ্যনীতি' : 'Responsible Legal Policy'}
              </h4>
              <p className="text-[9px] text-emerald-700/90 leading-relaxed font-medium">
                {language === 'bn' 
                  ? 'এই অ্যাপ দলিলের তথ্য বিশ্লেষণ ও হিসাব করতে সহায়তা করে। এটি সরকারি রেকর্ড বা আইনি মালিকানা যাচাইয়ের বিকল্প নয়। গুরুত্বপূর্ণ তথ্য মূল দলিল ও সংশ্লিষ্ট সরকারি নথির সাথে যাচাই করুন।'
                  : 'Calculated and extracted records are estimates only. This is not an alternative to authentic land registries.'}
              </p>
            </div>
          </aside>

          {/* MAIN CHANGER WINDOW STAGE */}
          <main className="col-span-1 lg:col-span-9 space-y-5">
            
            {/* TAB: HOME SCREEN */}
            {currentTab === 'home' && (
              <div className="space-y-4">
                {/* Non-intrusive Installation Banner */}
                <AppInstallBanner 
                  deferredPrompt={deferredPrompt}
                  onInstallClick={() => handleTabChange('install')}
                />

                {/* Visual Banner */}
                <div className="bg-gradient-to-br from-emerald-600 to-teal-800 text-white rounded-2xl p-5 shadow-lg relative overflow-hidden">
                  <div className="relative z-10 space-y-1">
                    <span className="text-[9px] uppercase tracking-widest font-black bg-white/20 text-emerald-100 px-2 py-0.5 rounded-full inline-block">
                      {language === 'bn' ? 'স্মার্ট ল্যান্ড ট্র্যাকার' : 'Smart Land Tracker'}
                    </span>
                    <h2 className="text-lg font-black">{language === 'bn' ? 'দলিল বুঝুন, জমির হিসাব সহজ করুন' : 'Understand deeds, simplify land share.'}</h2>
                    <p className="text-[11px] text-emerald-100/90 leading-relaxed max-w-md">
                      {language === 'bn' 
                        ? 'আপনার দলিলের জটিল অংশীদারিত্বের হিস্যা ও দাগের প্রাপ্য জমি বের করুন এআই প্রযুক্তির মাধ্যমে নিরাপদভাবে।'
                        : 'Translate complex mathematical fractional shares of land deeds effortlessly.'}
                    </p>
                  </div>
                  <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-white via-slate-900 to-slate-950 pointer-events-none"></div>
                </div>

                {/* Main CTA Block */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <h3 className="text-xs font-black text-slate-500 uppercase tracking-wider mb-2.5">
                    {language === 'bn' ? 'দলিল বিশ্লেষণ আরম্ভ করুন' : 'Begin Deed Analysis'}
                  </h3>
                  <button
                    onClick={() => setIsUploadOpen(true)}
                    className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2.5 shadow-md shadow-emerald-600/10 active:scale-98 transition"
                  >
                    <Upload className="w-5 h-5 text-white" />
                    <span>{language === 'bn' ? 'ছবি / PDF আপলোড করুন 📄' : 'Upload Image / PDF 📄'}</span>
                  </button>
                </div>

                {/* Quick Touch Friendly Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <button onClick={() => setCurrentTab('search')} className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-center flex flex-col items-center justify-center gap-1.5 transition">
                    <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-800">{language === 'bn' ? 'জমি খুঁজুন' : 'Search Land'}</span>
                  </button>

                  <button onClick={() => setCurrentTab('search')} className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-center flex flex-col items-center justify-center gap-1.5 transition">
                    <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
                      <Users className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-800">{language === 'bn' ? 'মালিক খুঁজুন' : 'Find Owner'}</span>
                  </button>

                  <button onClick={() => setCurrentTab('search')} className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-center flex flex-col items-center justify-center gap-1.5 transition">
                    <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
                      <FileText className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-800">{language === 'bn' ? 'দাগ খুঁজুন' : 'Find Dag'}</span>
                  </button>

                  <button onClick={() => setCurrentTab('documents')} className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-center flex flex-col items-center justify-center gap-1.5 transition">
                    <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-lg">
                      <Download className="w-4 h-4" />
                    </div>
                    <span className="text-[11px] font-bold text-slate-800">{language === 'bn' ? 'রিপোর্ট দেখুন' : 'Deed Report'}</span>
                  </button>
                </div>

                {/* Recent Documents list with app status */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm">
                  <h3 className="text-xs font-black text-slate-400 uppercase tracking-wider mb-2.5">
                    {language === 'bn' ? 'সাম্প্রতিক দলিলসমূহ' : 'Recent Scanned Deeds'}
                  </h3>

                  <div className="space-y-2.5 max-h-[220px] overflow-y-auto">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        onClick={() => {
                          setSelectedDocument(doc);
                          setCurrentTab('documents');
                        }}
                        className="p-3 rounded-xl border border-slate-200 hover:border-emerald-500/20 hover:bg-slate-50/30 transition flex justify-between items-center cursor-pointer"
                      >
                        <div className="flex gap-2.5 items-center">
                          <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                            <FileText className="w-4.5 h-4.5" />
                          </div>
                          <div>
                            <p className="text-xs font-bold text-slate-800">{doc.name}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">
                              {language === 'bn' 
                                ? `দাগ: ${doc.parcels?.[0]?.dag_number || 'N/A'} | মোট জমি: ${englishToBanglaDigits(doc.total_land_decimal)} শতক` 
                                : `Dag: ${doc.parcels?.[0]?.dag_number || 'N/A'} | Total: ${doc.total_land_decimal} Dec`}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-full font-bold">
                            {language === 'bn' ? 'বিশ্লেষণ সম্পন্ন' : 'Completed'}
                          </span>
                        </div>
                      </div>
                    ))}

                    {documents.length === 0 && (
                      <p className="text-xs text-slate-400 text-center py-4">{language === 'bn' ? 'কোনো সাম্প্রতিক দলিল নেই।' : 'No deeds analyzed yet.'}</p>
                    )}
                  </div>
                </div>

                {/* App Sticky Banner Warning for Mobile Accessibility */}
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl flex gap-2.5">
                  <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[9px] text-amber-800 leading-relaxed font-semibold">
                    {language === 'bn'
                      ? 'অ্যাপে প্রদত্ত সকল হিসাব ও তথ্য দলিলের নির্ভুলতার সাপেক্ষে হিসাবকৃত। এটি চূড়ান্ত আইনি মালিকানা নির্ধারণের ভিত্তি হিসেবে গণ্য হবে না।'
                      : 'All outputs generated by the calculations are estimated based on scanned data. This does not represent a final state survey certification.'}
                  </p>
                </div>
              </div>
            )}

            {/* TAB: DOCUMENTS / WORKSPACE RESULT VIEWER */}
            {currentTab === 'documents' && (
              <div className="space-y-5">
                {selectedDocument ? (
                  <>
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                          <FileText className="w-4.5 h-4.5" />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">{selectedDocument.name}</p>
                          <p className="text-[10px] text-slate-400 mt-0.5">
                            {language === 'bn' ? `দলিল নম্বর: ${selectedDocument.deed_number || selectedDocument.registration_number || 'N/A'}` : `Deed Number: ${selectedDocument.deed_number || selectedDocument.registration_number || 'N/A'}`}
                          </p>
                        </div>
                      </div>
                      
                      {/* Delete Current Document */}
                      <button
                        onClick={() => handleDeleteDocument(selectedDocument.id)}
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition"
                        title="Delete from cache"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Split viewer component with Zoom / Edit controls */}
                    <DocumentViewer 
                      document={selectedDocument}
                      onUpdateDocument={handleUpdateDocument}
                      onTriggerExplainer={handleTriggerExplainer}
                      onRevertDocument={handleRevertDocument}
                      isExplaining={isExplaining}
                      language={language}
                    />

                    {/* Math audit share calculation engine */}
                    <ShareCalculator 
                      document={selectedDocument}
                      onUpdateShare={handleUpdateShare}
                      language={language}
                    />

                    {/* Download Hub & Privacy Control Center */}
                    <ReportExport 
                      document={selectedDocument} 
                      onDeleteDocument={handleDeleteDocument}
                      language={language}
                    />
                  </>
                ) : (
                  <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl shadow-sm">
                    <FileText className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-bold">
                      {language === 'bn' ? 'কোনো দলিল নির্বাচিত নেই।' : 'No deed selected.'}
                    </p>
                    <button
                      onClick={() => setIsUploadOpen(true)}
                      className="mt-3 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition"
                    >
                      {language === 'bn' ? '+ নতুন দলিল যুক্ত করুন' : '+ Upload New Deed'}
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* TAB: SEARCH FINDER */}
            {currentTab === 'search' && (
              <div className="space-y-4">
                <SearchPanel 
                  documents={documents} 
                  onSelectDocument={handleSelectDocument}
                  language={language}
                />
              </div>
            )}

            {/* TAB: CALCULATION UTILITY SHORTCUT */}
            {currentTab === 'analysis' && (
              <div className="space-y-4">
                {selectedDocument ? (
                  <ShareCalculator 
                    document={selectedDocument}
                    onUpdateShare={handleUpdateShare}
                    language={language}
                  />
                ) : (
                  <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl shadow-sm">
                    <HelpCircle className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-bold">
                      {language === 'bn' ? 'হিসাব করতে প্রথমে একটি দলিল সিলেক্ট বা আপলোড করুন।' : 'Upload or select a deed first to view calculators.'}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB: SETTINGS & RESPONSIBLE AI STATS */}
            {currentTab === 'settings' && (
              <div className="space-y-4">
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
                  <h3 className="text-sm font-black text-slate-800 pb-2 border-b border-slate-100">
                    {language === 'bn' ? 'অ্যাপ্লিকেশন সেটিংস ও পলিসি' : 'App Settings & Policy'}
                  </h3>

                  {/* Language Selector in Setting screen */}
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <div>
                      <h4 className="text-xs font-bold text-slate-700">{language === 'bn' ? 'ভাষা নির্বাচন / Language' : 'Change Language'}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{language === 'bn' ? 'অ্যাপের প্রধান ভাষা পরিবর্তন করুন' : 'Change primary UI interface language'}</p>
                    </div>
                    <button
                      onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-xs font-bold rounded-lg border border-slate-200 transition"
                    >
                      {language === 'bn' ? 'English (EN)' : 'বাংলা (BN)'}
                    </button>
                  </div>

                  {/* Active Theme Simulation */}
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <div>
                      <h4 className="text-xs font-bold text-slate-700">{language === 'bn' ? 'ডার্ক মোড' : 'Theme View Mode'}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{language === 'bn' ? 'সিস্টেম বা কাস্টম ব্রাইটনেস' : 'Light Scheme preferred by default'}</p>
                    </div>
                    <span className="text-[9px] bg-slate-100 text-slate-500 font-bold px-2 py-1 rounded border border-slate-200 uppercase">
                      {language === 'bn' ? 'লাইট মোড (ডিফল্ট)' : 'Light Mode (Default)'}
                    </span>
                  </div>

                  {/* App Installation Settings Shortcut */}
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <div>
                      <h4 className="text-xs font-bold text-slate-700">{language === 'bn' ? 'অফিসিয়াল অ্যাপ ইনস্টলেশন' : 'Official App Installation'}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{language === 'bn' ? 'স্মার্টফোনে বা ডেক্সটপে অফলাইন ব্যবহারের জন্য ইনস্টল করুন' : 'Install Jomi Analyzer BD as an offline-friendly PWA'}</p>
                    </div>
                    <button
                      onClick={() => handleTabChange('install')}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold rounded-lg border border-emerald-200 transition"
                    >
                      {language === 'bn' ? 'ইনস্টল করুন' : 'Install Guide'}
                    </button>
                  </div>

                  {/* Cache and Storage clear */}
                  <div className="flex justify-between items-center py-1 border-b border-slate-100">
                    <div>
                      <h4 className="text-xs font-bold text-slate-700">{language === 'bn' ? 'সংরक्षित ক্যাশ মেমোরি পরিষ্কার' : 'Clear Deed Storage Cache'}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{language === 'bn' ? 'ব্রাউজার থেকে সমস্ত দলিলের রেকর্ড মুছে দিন' : 'Wipe out offline deed records'}</p>
                    </div>
                    <button
                      onClick={handleClearAllDocuments}
                      className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 text-xs font-bold rounded-lg border border-red-200 transition"
                    >
                      {language === 'bn' ? 'পরিষ্কার করুন' : 'Clear All'}
                    </button>
                  </div>
                </div>

                {/* Responsible AI Principles Accordion card */}
                <div className="bg-slate-900 text-white rounded-2xl p-4 shadow-sm space-y-3">
                  <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-xs font-black uppercase tracking-wider">{language === 'bn' ? 'আমাদের দায়িত্বশীল এআই নীতিমালা' : 'Responsible AI Checklist'}</h3>
                  </div>

                  <div className="space-y-2 text-[10px] text-slate-300">
                    <p>• <strong className="text-white">{language === 'bn' ? 'তথ্য শনাক্তকরণ:' : 'Data Extraction:'}</strong> {language === 'bn' ? 'AI কোনো কল্পিত দাগ বা খতিয়ান নাম্বার বানাবে না।' : 'The system extracts numbers strictly without guessing blurred data.'}</p>
                    <p>• <strong className="text-white">{language === 'bn' ? 'আইনি চূড়ান্ত সিদ্ধান্তহীনতা:' : 'No Legal Claims:'}</strong> {language === 'bn' ? 'দলিলের ছবি দেখে অ্যাপটি মালিকানার আইনি সত্যতা বা বৈধতা প্রমাণ করে না।' : 'No official registry confirmation or final authentic deed claim is made.'}</p>
                    <p>• <strong className="text-white">{language === 'bn' ? 'যাচাইকরণ লেবেল:' : 'Clear Labeling:'}</strong> {language === 'bn' ? 'প্রতিটি ফলাফল "দলিল থেকে শনাক্ত" এবং "সিস্টেম দ্বারা হিসাবকৃত" হিসেবে স্পষ্টভাবে চিহ্নিত।' : 'Calculated vs OCR extracted records are visibly labeled for clarity.'}</p>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>
        )}
      </div>

      {/* 3. MOBILE BOTTOM NAVIGATION (Hidden on larger desktop widths) */}
      <BottomNavigation 
        currentTab={currentTab} 
        onTabChange={(tab) => {
          setCurrentTab(tab);
          // Auto scroll to top of viewport
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenUpload={() => setIsUploadOpen(true)}
        language={language}
      />

      {/* 4. MODAL: CAMERA Scanner Simulation */}
      {isUploadOpen && (
        <CameraUploader 
          onAnalyzeComplete={handleAnalyzeComplete}
          onClose={() => setIsUploadOpen(false)}
          language={language}
        />
      )}

      {/* Persistent Disclaimer text at the bottom footer */}
      <footer className="bg-white border-t border-slate-200 py-3 text-center text-[9px] text-slate-400 px-4 mb-16 md:mb-0">
        <p className="max-w-xl mx-auto leading-normal">
          {language === 'bn'
            ? 'এই অ্যাপ দলিলের তথ্য বিশ্লেষণ ও হিসাব করতে সহায়তা করে। এটি সরকারি রেকর্ড বা আইনি মালিকানা যাচাইয়ের বিকল্প নয়। গুরুত্বপূর্ণ তথ্য মূল দলিল ও সংশ্লিষ্ট সরকারি নথির সাথে যাচাই করুন।'
            : 'Jomi Analyzer BD. For calculation support only. Not a legally binding document registry or court document proxy.'}
        </p>
      </footer>

    </div>
  );
}
